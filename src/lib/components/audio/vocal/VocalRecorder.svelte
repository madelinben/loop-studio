<script lang="ts">
import { onDestroy, onMount } from 'svelte';
import { Mic, MicOff, Play, Square, Trash2, Wand2 } from 'lucide-svelte';
import { tv } from 'tailwind-variants';

interface VocalNote {
	time: number; // Time in seconds
	frequency: number; // Hz
	amplitude: number; // 0-1
	duration: number; // seconds
}

interface Props {
	/** Callback when a pattern is generated from vocal */
	onGenerate?: (code: string, notes: VocalNote[]) => void;
	/** Callback to preview generated pattern */
	onPreview?: (code: string) => void;
}

let { onGenerate, onPreview }: Props = $props();

// Recording state
let isRecording = $state(false);
let hasRecording = $state(false);
let recordingDuration = $state(0);
let isAnalyzing = $state(false);
let microphonePermission = $state<'granted' | 'denied' | 'prompt'>('prompt');
let currentLevel = $state(0); // Current audio level for display
let analysisError = $state<string | null>(null);

// Audio context and nodes
let audioContext: AudioContext | null = null;
let mediaStream: MediaStream | null = null;
let analyser: AnalyserNode | null = null;
let mediaRecorder: MediaRecorder | null = null;
let recordedChunks: Blob[] = [];
let recordingStartTime = 0;
let animationId: number | null = null;
let visualizationStarted = false;

// Analysis data
let frequencyData = $state<number[]>([]);
let waveformData = $state<number[]>([]);
let detectedNotes = $state<VocalNote[]>([]);
let generatedPattern = $state<string>('');

// Visualization canvas
let canvasRef = $state<HTMLCanvasElement | null>(null);

async function requestMicrophoneAccess() {
	try {
		const stream = await navigator.mediaDevices.getUserMedia({
			audio: {
				echoCancellation: false,
				noiseSuppression: false,
				autoGainControl: true
			}
		});
		mediaStream = stream;

		// Setup audio context and analyser
		audioContext = new AudioContext();
		analyser = audioContext.createAnalyser();
		analyser.fftSize = 2048;
		analyser.smoothingTimeConstant = 0.3;

		const source = audioContext.createMediaStreamSource(stream);
		source.connect(analyser);

		// Set permission after setup so canvas renders
		microphonePermission = 'granted';

		console.log('Microphone access granted, analyser ready');
	} catch (error) {
		console.error('Microphone access failed:', error);
		microphonePermission = 'denied';
	}
}

// Use effect to start visualization when both analyser and canvas are ready
$effect(() => {
	if (analyser && canvasRef && !visualizationStarted) {
		console.log('Starting visualization - analyser and canvas ready');
		visualizationStarted = true;
		startVisualization();
	}
});

function startVisualization() {
	if (!analyser || !canvasRef) {
		console.log('Cannot start visualization - missing analyser or canvas', { analyser: !!analyser, canvasRef: !!canvasRef });
		return;
	}

	const bufferLength = analyser.frequencyBinCount;
	const dataArray = new Uint8Array(bufferLength);
	const waveArray = new Uint8Array(bufferLength);

	console.log('Visualization started with buffer length:', bufferLength);

	function draw() {
		if (!analyser || !canvasRef) {
			console.log('Visualization stopped - missing analyser or canvas');
			return;
		}

		analyser.getByteFrequencyData(dataArray);
		analyser.getByteTimeDomainData(waveArray);

		// Calculate current audio level (RMS)
		let sum = 0;
		for (let i = 0; i < waveArray.length; i++) {
			const v = (waveArray[i] - 128) / 128;
			sum += v * v;
		}
		currentLevel = Math.sqrt(sum / waveArray.length);

		// Update state for display
		frequencyData = Array.from(dataArray.slice(0, 64));
		waveformData = Array.from(waveArray);

		// Draw waveform
		const ctx = canvasRef.getContext('2d');
		if (ctx) {
			const width = canvasRef.width;
			const height = canvasRef.height;

			ctx.fillStyle = '#18181b';
			ctx.fillRect(0, 0, width, height);

			// Draw frequency bars
			const barWidth = width / 64;
			ctx.fillStyle = isRecording ? '#ef4444' : '#8b5cf6';

			for (let i = 0; i < 64; i++) {
				const barHeight = (dataArray[i] / 255) * height * 0.8;
				ctx.fillRect(i * barWidth, height - barHeight, barWidth - 1, barHeight);
			}

			// Draw waveform overlay
			ctx.strokeStyle = isRecording ? '#fca5a5' : '#c4b5fd';
			ctx.lineWidth = 2;
			ctx.beginPath();

			const sliceWidth = width / bufferLength;
			let x = 0;

			for (let i = 0; i < bufferLength; i++) {
				const v = waveArray[i] / 128.0;
				const y = (v * height) / 2;

				if (i === 0) {
					ctx.moveTo(x, y);
				} else {
					ctx.lineTo(x, y);
				}
				x += sliceWidth;
			}

			ctx.stroke();

			// Draw level indicator
			ctx.fillStyle = isRecording ? '#ef4444' : '#8b5cf6';
			ctx.fillRect(0, 0, currentLevel * width * 5, 4);
		}

		animationId = requestAnimationFrame(draw);
	}

	draw();
}

function startRecording() {
	console.log('startRecording called, mediaStream:', !!mediaStream);

	if (!mediaStream) {
		console.error('No media stream available');
		analysisError = 'No microphone stream available. Please enable microphone first.';
		return;
	}

	// Check if stream tracks are active
	const tracks = mediaStream.getAudioTracks();
	console.log('Audio tracks:', tracks.length, tracks.map(t => ({ enabled: t.enabled, readyState: t.readyState })));

	if (tracks.length === 0 || tracks[0].readyState !== 'live') {
		console.error('Media stream tracks are not active');
		analysisError = 'Microphone stream is not active. Please refresh and try again.';
		return;
	}

	recordedChunks = [];
	detectedNotes = [];
	analysisError = null;
	generatedPattern = '';
	hasRecording = false;

	// Check supported MIME types
	const mimeTypes = [
		'audio/webm;codecs=opus',
		'audio/webm',
		'audio/ogg;codecs=opus',
		'audio/mp4'
	];

	let selectedMimeType = '';
	for (const mimeType of mimeTypes) {
		if (MediaRecorder.isTypeSupported(mimeType)) {
			selectedMimeType = mimeType;
			break;
		}
	}

	console.log('Starting recording with MIME type:', selectedMimeType || 'default');

	try {
		const options: MediaRecorderOptions = selectedMimeType ? { mimeType: selectedMimeType } : {};
		mediaRecorder = new MediaRecorder(mediaStream, options);
		console.log('MediaRecorder created, state:', mediaRecorder.state);

		mediaRecorder.ondataavailable = (e) => {
			console.log('Data available:', e.data.size, 'bytes');
			if (e.data.size > 0) {
				recordedChunks.push(e.data);
			}
		};

		mediaRecorder.onstop = () => {
			console.log('Recording stopped, total chunks:', recordedChunks.length);
			hasRecording = true;

			// Ensure minimum recording duration
			if (recordingDuration < 0.5) {
				analysisError = 'Recording too short. Please record for at least 1 second.';
				detectedNotes = [];
				return;
			}

			analyzeRecording();
		};

		mediaRecorder.onerror = (e) => {
			console.error('MediaRecorder error:', e);
			analysisError = 'Recording error occurred';
			isRecording = false;
		};

		mediaRecorder.onstart = () => {
			console.log('MediaRecorder started');
		};

		recordingStartTime = Date.now();
		recordingDuration = 0;
		isRecording = true;
		mediaRecorder.start(100); // Collect data every 100ms
		console.log('MediaRecorder.start() called, state:', mediaRecorder.state);

		// Update duration display
		updateDuration();
	} catch (error) {
		console.error('Failed to create MediaRecorder:', error);
		analysisError = 'Failed to start recording: ' + (error instanceof Error ? error.message : 'Unknown error');
		isRecording = false;
	}
}

function updateDuration() {
	if (!isRecording) return;
	recordingDuration = (Date.now() - recordingStartTime) / 1000;
	setTimeout(updateDuration, 100);
}

function stopRecording() {
	if (mediaRecorder && isRecording) {
		isRecording = false;
		mediaRecorder.stop();
	}
}

async function analyzeRecording() {
	if (recordedChunks.length === 0) {
		console.log('No recorded chunks to analyze');
		analysisError = 'No audio data recorded';
		return;
	}

	isAnalyzing = true;
	analysisError = null;

	try {
		// Determine MIME type
		const mimeType = mediaRecorder?.mimeType || 'audio/webm';
		console.log('Analyzing recording:', {
			chunks: recordedChunks.length,
			duration: recordingDuration,
			mimeType
		});

		const blob = new Blob(recordedChunks, { type: mimeType });
		console.log('Blob size:', blob.size, 'bytes');

		if (blob.size === 0) {
			throw new Error('Recording is empty');
		}

		const arrayBuffer = await blob.arrayBuffer();
		console.log('ArrayBuffer size:', arrayBuffer.byteLength);

		// Create audio context for decoding
		const tempContext = new AudioContext();

		try {
			const audioBuffer = await tempContext.decodeAudioData(arrayBuffer);
			console.log('Audio decoded:', {
				duration: audioBuffer.duration,
				sampleRate: audioBuffer.sampleRate,
				channels: audioBuffer.numberOfChannels
			});

			// Analyze the audio data
			const channelData = audioBuffer.getChannelData(0);

			// Calculate overall RMS to check if there's audio
			let totalRms = 0;
			for (let i = 0; i < channelData.length; i++) {
				totalRms += channelData[i] * channelData[i];
			}
			totalRms = Math.sqrt(totalRms / channelData.length);
			console.log('Overall RMS level:', totalRms);

			const notes = detectNotesFromAudio(channelData, audioBuffer.sampleRate);
			console.log('Detected notes:', notes.length);

			detectedNotes = notes;
			generatedPattern = generatePatternFromNotes(notes);
		} finally {
			await tempContext.close();
		}
	} catch (error) {
		console.error('Analysis failed:', error);
		analysisError = error instanceof Error ? error.message : 'Analysis failed';
	} finally {
		isAnalyzing = false;
	}
}

function detectNotesFromAudio(data: Float32Array, sampleRate: number): VocalNote[] {
	const notes: VocalNote[] = [];
	const windowSize = 2048;
	const hopSize = 512;

	// Calculate noise floor from first 100ms (assumed to be silence or low noise)
	const noiseFloorSamples = Math.min(Math.floor(sampleRate * 0.1), data.length);
	let noiseFloor = 0;
	for (let i = 0; i < noiseFloorSamples; i++) {
		noiseFloor += data[i] * data[i];
	}
	noiseFloor = Math.sqrt(noiseFloor / noiseFloorSamples);

	// Use a threshold slightly above noise floor, with a minimum
	const threshold = Math.max(noiseFloor * 1.5, 0.001);
	console.log('Detection threshold:', threshold, 'noise floor:', noiseFloor);

	// Simple pitch detection using autocorrelation
	for (let i = 0; i < data.length - windowSize; i += hopSize) {
		const window = data.slice(i, i + windowSize);

		// Calculate RMS amplitude
		let sum = 0;
		for (let j = 0; j < window.length; j++) {
			sum += window[j] * window[j];
		}
		const rms = Math.sqrt(sum / window.length);

		// Only detect notes above noise threshold
		if (rms > threshold) {
			const frequency = detectPitch(window, sampleRate);

			if (frequency > 60 && frequency < 2000) {
				const time = i / sampleRate;
				const duration = hopSize / sampleRate;

				// Merge with previous note if similar frequency
				const lastNote = notes[notes.length - 1];
				if (lastNote && Math.abs(lastNote.frequency - frequency) < 30) {
					lastNote.duration += duration;
					lastNote.amplitude = Math.max(lastNote.amplitude, rms);
				} else {
					notes.push({
						time,
						frequency,
						amplitude: rms,
						duration
					});
				}
			}
		}
	}

	return notes;
}

function detectPitch(data: Float32Array, sampleRate: number): number {
	// Autocorrelation-based pitch detection
	const minPeriod = Math.floor(sampleRate / 1000); // Max 1000 Hz
	const maxPeriod = Math.floor(sampleRate / 80); // Min 80 Hz

	let bestCorrelation = 0;
	let bestPeriod = 0;

	for (let period = minPeriod; period < maxPeriod; period++) {
		let correlation = 0;
		for (let i = 0; i < data.length - period; i++) {
			correlation += data[i] * data[i + period];
		}
		correlation /= data.length - period;

		if (correlation > bestCorrelation) {
			bestCorrelation = correlation;
			bestPeriod = period;
		}
	}

	return bestPeriod > 0 ? sampleRate / bestPeriod : 0;
}

function frequencyToNote(freq: number): string {
	// Map frequency to closest musical note
	const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
	const a4 = 440;
	const semitones = 12 * Math.log2(freq / a4);
	const noteIndex = Math.round(semitones) + 9; // A is index 9
	const octave = Math.floor((noteIndex + 3) / 12) + 4;
	const note = notes[((noteIndex % 12) + 12) % 12];
	return `${note}${octave}`;
}

function frequencyToStrudelSound(freq: number): string {
	// Map frequency ranges to different Strudel sounds
	if (freq < 150) return 'bass';
	if (freq < 300) return 'piano';
	if (freq < 500) return 'pluck';
	return 'bell';
}

function generatePatternFromNotes(notes: VocalNote[]): string {
	if (notes.length === 0) return 's("~")';

	// Group notes into beats
	const beatsPerBar = 4;
	const bars = 4;
	const totalBeats = beatsPerBar * bars;
	const beatDuration = recordingDuration / totalBeats;

	const beatSounds: string[] = [];

	for (let beat = 0; beat < totalBeats; beat++) {
		const beatStart = beat * beatDuration;
		const beatEnd = beatStart + beatDuration;

		// Find dominant note in this beat
		const notesInBeat = notes.filter(
			(n) => n.time >= beatStart && n.time < beatEnd
		);

		if (notesInBeat.length > 0) {
			// Use the loudest note
			const dominantNote = notesInBeat.reduce((a, b) =>
				a.amplitude > b.amplitude ? a : b
			);
			const sound = frequencyToStrudelSound(dominantNote.frequency);
			beatSounds.push(sound);
		} else {
			beatSounds.push('~');
		}
	}

	// Compress pattern by grouping consecutive same sounds
	const pattern = beatSounds.join(' ');
	return `s("${pattern}")`;
}

function handleGenerate() {
	if (generatedPattern && onGenerate) {
		onGenerate(generatedPattern, detectedNotes);
	}
}

function handlePreview() {
	if (generatedPattern && onPreview) {
		onPreview(generatedPattern);
	}
}

function clearRecording() {
	hasRecording = false;
	recordingDuration = 0;
	recordedChunks = [];
	detectedNotes = [];
	generatedPattern = '';
}

onMount(() => {
	// Check microphone permission on mount
	if (typeof navigator !== 'undefined' && navigator.permissions) {
		navigator.permissions.query({ name: 'microphone' as PermissionName }).then((result) => {
			microphonePermission = result.state as 'granted' | 'denied' | 'prompt';
		});
	}
});

onDestroy(() => {
	if (animationId) {
		cancelAnimationFrame(animationId);
	}
	if (mediaStream) {
		mediaStream.getTracks().forEach((track) => track.stop());
	}
	if (audioContext) {
		audioContext.close();
	}
});

const button = tv({
	base: 'flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all',
	variants: {
		variant: {
			primary: 'bg-violet-500 text-white hover:bg-violet-400',
			secondary: 'bg-zinc-700 text-zinc-200 hover:bg-zinc-600',
			danger: 'bg-red-500 text-white hover:bg-red-400',
			ghost: 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
		},
		size: {
			sm: 'text-sm px-3 py-2',
			md: 'text-sm px-4 py-2.5',
			lg: 'text-base px-6 py-3'
		}
	},
	defaultVariants: {
		variant: 'primary',
		size: 'md'
	}
});
</script>

<div class="space-y-6">
	<!-- Permission Request -->
	{#if microphonePermission === 'prompt'}
		<div class="flex flex-col items-center justify-center p-8 bg-zinc-900 rounded-lg border border-zinc-800">
			<Mic size={48} class="text-zinc-500 mb-4" />
			<h3 class="text-lg font-medium text-zinc-200 mb-2">Microphone Access Required</h3>
			<p class="text-sm text-zinc-400 mb-4 text-center">
				Allow microphone access to record vocals and generate patterns.
			</p>
			<button class={button({ variant: 'primary' })} onclick={requestMicrophoneAccess}>
				<Mic size={18} />
				Enable Microphone
			</button>
		</div>
	{:else if microphonePermission === 'denied'}
		<div class="flex flex-col items-center justify-center p-8 bg-zinc-900 rounded-lg border border-red-900/50">
			<MicOff size={48} class="text-red-400 mb-4" />
			<h3 class="text-lg font-medium text-zinc-200 mb-2">Microphone Access Denied</h3>
			<p class="text-sm text-zinc-400 text-center">
				Please enable microphone access in your browser settings to use vocal recording.
			</p>
		</div>
	{:else}
		<!-- Visualization Canvas -->
		<div class="bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800">
			<canvas
				bind:this={canvasRef}
				width={600}
				height={150}
				class="w-full h-[150px]"
			></canvas>
		</div>

		<!-- Level Meter -->
		<div class="flex items-center gap-3">
			<span class="text-xs text-zinc-400 w-12">Level:</span>
			<div class="flex-1 h-3 bg-zinc-800 rounded-full overflow-hidden">
				<div
					class="h-full transition-all duration-75 {currentLevel > 0.3 ? 'bg-red-500' : currentLevel > 0.1 ? 'bg-yellow-500' : 'bg-green-500'}"
					style="width: {Math.min(100, currentLevel * 500)}%"
				></div>
			</div>
			<span class="text-xs text-zinc-500 w-16 text-right font-mono">{(currentLevel * 100).toFixed(1)}%</span>
		</div>

		<!-- Recording Controls -->
		<div class="flex flex-col items-center gap-3">
			<div class="flex items-center justify-center gap-4">
				{#if !isRecording}
					<button
						class={button({ variant: 'danger', size: 'lg' })}
						onclick={startRecording}
					>
						<Mic size={20} />
						{hasRecording ? 'Record Again' : 'Start Recording'}
					</button>
				{:else}
					<button
						class={button({ variant: 'secondary', size: 'lg' })}
						onclick={stopRecording}
					>
						<Square size={20} />
						Stop Recording ({recordingDuration.toFixed(1)}s)
					</button>
				{/if}
			</div>
			{#if analysisError && !hasRecording}
				<p class="text-sm text-red-400">{analysisError}</p>
			{/if}
		</div>

		<!-- Analysis Results -->
		{#if hasRecording}
			<div class="bg-zinc-900 rounded-lg border border-zinc-800 p-4">
				<div class="flex items-center justify-between mb-4">
					<h3 class="text-sm font-medium text-zinc-200">Analysis Results</h3>
					<button class={button({ variant: 'ghost', size: 'sm' })} onclick={clearRecording}>
						<Trash2 size={16} />
						Clear
					</button>
				</div>

				{#if isAnalyzing}
					<div class="flex items-center justify-center py-8">
						<div class="animate-spin w-8 h-8 border-2 border-violet-400 border-t-transparent rounded-full"></div>
						<span class="ml-3 text-zinc-400">Analyzing vocal...</span>
					</div>
				{:else if detectedNotes.length > 0}
					<div class="space-y-4">
						<!-- Detected Notes Summary -->
						<div class="text-sm text-zinc-400">
							Detected <span class="text-violet-400 font-medium">{detectedNotes.length}</span> note segments
							over <span class="text-violet-400 font-medium">{recordingDuration.toFixed(1)}s</span>
						</div>

						<!-- Note Visualization -->
						<div class="h-16 bg-zinc-950 rounded-lg flex items-end gap-0.5 p-2">
							{#each detectedNotes.slice(0, 32) as note}
								<div
									class="flex-1 bg-violet-500 rounded-t"
									style="height: {Math.min(100, note.amplitude * 200)}%"
									title="{frequencyToNote(note.frequency)} - {note.frequency.toFixed(0)}Hz"
								></div>
							{/each}
						</div>

						<!-- Generated Pattern -->
						<div class="bg-zinc-950 rounded-lg p-3 font-mono text-sm text-green-400">
							{generatedPattern}
						</div>

						<!-- Actions -->
						<div class="flex items-center gap-3">
							<button class={button({ variant: 'secondary' })} onclick={handlePreview}>
								<Play size={18} />
								Preview Pattern
							</button>
							<button class={button({ variant: 'primary' })} onclick={handleGenerate}>
								<Wand2 size={18} />
								Add to Layer
							</button>
						</div>
					</div>
			{:else}
				<div class="text-center py-4 space-y-2">
					{#if analysisError}
						<p class="text-sm text-red-400">Error: {analysisError}</p>
					{/if}
					<p class="text-sm text-zinc-500">
						No distinct notes detected. Try recording again with clearer vocals.
					</p>
					<p class="text-xs text-zinc-600">
						Tips: Speak or sing louder, get closer to the microphone, and record for at least 2 seconds.
					</p>
				</div>
			{/if}
			</div>
		{/if}

		<!-- Tips -->
		<div class="text-xs text-zinc-500 space-y-1">
			<p>• Sing or hum clearly into your microphone</p>
			<p>• The analyzer maps pitch to different sounds (bass, piano, pluck, bell)</p>
			<p>• Generated patterns can be edited in the Code tab</p>
		</div>
	{/if}
</div>
