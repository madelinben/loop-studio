<script lang="ts">
import { browser } from '$app/environment';
import AssetExplorer from '$lib/components/audio/assets/AssetExplorer.svelte';
import DrumPads from '$lib/components/audio/controls/DrumPads.svelte';
import CodeEditor from '$lib/components/audio/editor/CodeEditor.svelte';
import LayeredTimeline, {
	type TimelineLayer
} from '$lib/components/audio/timeline/LayeredTimeline.svelte';
import HydraVisualizer from '$lib/components/audio/visualizer/HydraVisualizer.svelte';
import VocalRecorder from '$lib/components/audio/vocal/VocalRecorder.svelte';
import Panel from '$lib/components/layout/containers/Panel.svelte';
import Knob from '$lib/components/primitives/fields/Knob.svelte';
import Slider from '$lib/components/primitives/fields/Slider.svelte';
import StudioHeader from './StudioHeader.svelte';
import StudioNav, { type ViewMode } from './StudioNav.svelte';

interface Props {
	/** Whether audio is playing */
	isPlaying?: boolean;
	/** Whether audio system is ready */
	isAudioReady?: boolean;
	/** Current tempo in BPM */
	tempo?: number;
	/** Current pattern code */
	code?: string;
	/** Pattern error message */
	error?: string | null;
	/** Play/stop toggle handler */
	onPlayToggle?: () => void;
	/** Code change handler */
	onCodeChange?: (code: string) => void;
	/** Tempo change handler */
	onTempoChange?: (tempo: number) => void;
	/** Sound trigger handler (for pads/preview) */
	onTriggerSound?: (code: string) => void;
}

let {
	isPlaying = false,
	isAudioReady = false,
	tempo = 120,
	code = 's("bd sd cp sd")',
	error = null,
	onPlayToggle,
	onCodeChange,
	onTempoChange,
	onTriggerSound
}: Props = $props();

// UI state
let activeView = $state<ViewMode>('code');

// Base pattern (without effects) - tracks the core pattern
let basePattern = $state('s("bd sd cp sd")');

// Visual control values
let volume = $state(0.8);
let filter = $state(1.0);
let delay = $state(0.0);
let reverb = $state(0.0);

// Timeline state - events match pattern: 4 sounds evenly spaced in 1 cycle
let layers = $state<TimelineLayer[]>([
	{
		id: '1',
		name: 'Layer 1',
		icon: 'music',
		color: 'bg-violet-500',
		code: 's("bd sd cp sd")',
		muted: false,
		events: [
			{ id: crypto.randomUUID(), start: 0, duration: 0.2, label: 'bd' },
			{ id: crypto.randomUUID(), start: 0.25, duration: 0.2, label: 'sd' },
			{ id: crypto.randomUUID(), start: 0.5, duration: 0.2, label: 'cp' },
			{ id: crypto.randomUUID(), start: 0.75, duration: 0.2, label: 'sd' }
		]
	}
]);
let selectedLayerId = $state<string | null>('1');
let playheadPosition = $state(0);

// Drum pad assignments (pad id -> sound code)
let padAssignments = $state<Record<string, { id: string; code: string; label: string }>>({});

// Initialize base pattern from props
$effect(() => {
	// Only update basePattern from code if it doesn't match our generated pattern
	// This prevents loops when we generate code from controls
	const generatedCode = generateFullCode(basePattern);
	if (code !== generatedCode) {
		// Extract base pattern from incoming code (strip effects)
		basePattern = extractBasePattern(code);
		// Also try to parse effect values from code
		parseEffectsFromCode(code);
	}
});

// Extract base pattern by removing effect chains
function extractBasePattern(fullCode: string): string {
	// Remove common effects at the end: .gain(), .lpf(), .delay(), .room()
	let base = fullCode
		.replace(/\.gain\([^)]*\)/g, '')
		.replace(/\.lpf\([^)]*\)/g, '')
		.replace(/\.delay\([^)]*\)/g, '')
		.replace(/\.room\([^)]*\)/g, '')
		.replace(/\.hpf\([^)]*\)/g, '')
		.replace(/\.speed\([^)]*\)/g, '')
		.trim();

	return base || fullCode;
}

// Parse effect values from code
function parseEffectsFromCode(fullCode: string) {
	// Extract gain value
	const gainMatch = fullCode.match(/\.gain\(([0-9.]+)\)/);
	if (gainMatch) {
		volume = parseFloat(gainMatch[1]);
	}

	// Extract filter value (convert frequency back to 0-1)
	const lpfMatch = fullCode.match(/\.lpf\(([0-9.]+)\)/);
	if (lpfMatch) {
		const freq = parseFloat(lpfMatch[1]);
		filter = Math.max(0, Math.min(1, (freq - 200) / 5000));
	}

	// Extract delay value
	const delayMatch = fullCode.match(/\.delay\(([0-9.]+)\)/);
	if (delayMatch) {
		delay = parseFloat(delayMatch[1]);
	}

	// Extract reverb value
	const roomMatch = fullCode.match(/\.room\(([0-9.]+)\)/);
	if (roomMatch) {
		reverb = parseFloat(roomMatch[1]);
	}
}

// Generate full code with effects applied
function generateFullCode(base: string): string {
	if (!base.trim()) {
		return '// Add sounds to start';
	}

	let fullCode = base;
	const effects: string[] = [];

	// Add effects based on control values (only if significantly different from defaults)
	if (Math.abs(volume - 0.8) > 0.01) {
		effects.push(`.gain(${volume.toFixed(2)})`);
	}
	if (filter < 0.99) {
		const filterFreq = Math.floor(filter * 5000 + 200);
		effects.push(`.lpf(${filterFreq})`);
	}
	if (delay > 0.01) {
		effects.push(`.delay(${delay.toFixed(2)})`);
	}
	if (reverb > 0.01) {
		effects.push(`.room(${reverb.toFixed(2)})`);
	}

	if (effects.length > 0) {
		fullCode += effects.join('');
	}

	return fullCode;
}

// Generate code from layers
function generateCodeFromLayers(): string {
	const layerCodes: string[] = [];

	for (const layer of layers) {
		if (!layer.muted && layer.code.trim()) {
			layerCodes.push(layer.code);
		}
	}

	if (layerCodes.length === 0) {
		return '';
	}

	return layerCodes.length === 1 ? layerCodes[0] : `stack(\n  ${layerCodes.join(',\n  ')}\n)`;
}

// Sync code to parent when visual controls change
function syncCodeToParent() {
	// Generate base from layers
	const layerCode = generateCodeFromLayers();
	if (layerCode) {
		basePattern = layerCode;
	}

	const fullCode = generateFullCode(basePattern);
	onCodeChange?.(fullCode);
}

// Handle visual control changes
function handleVolumeChange(v: number) {
	volume = v;
	syncCodeToParent();
}

function handleFilterChange(v: number) {
	filter = v;
	syncCodeToParent();
}

function handleDelayChange(v: number) {
	delay = v;
	syncCodeToParent();
}

function handleReverbChange(v: number) {
	reverb = v;
	syncCodeToParent();
}

function handleTempoChange(newTempo: number) {
	onTempoChange?.(newTempo);
}

// Handle code editor changes
function handleCodeEditorChange(newCode: string) {
	// When user edits code directly, update base pattern and parse effects
	basePattern = extractBasePattern(newCode);
	parseEffectsFromCode(newCode);

	// Update the first layer to match the base pattern
	if (layers.length > 0) {
		layers = layers.map((l, i) => {
			if (i === 0) {
				return { ...l, code: basePattern };
			}
			return l;
		});
	}

	onCodeChange?.(newCode);
}

// Timeline layer management
function addLayer() {
	const colors = [
		'bg-red-500',
		'bg-blue-500',
		'bg-green-500',
		'bg-purple-500',
		'bg-teal-500',
		'bg-amber-500'
	];
	const newLayer: TimelineLayer = {
		id: crypto.randomUUID(),
		name: `Layer ${layers.length + 1}`,
		icon: 'music',
		color: colors[layers.length % colors.length],
		code: '',
		muted: false,
		events: []
	};
	layers = [...layers, newLayer];
	selectedLayerId = newLayer.id;
}

function removeLayer(id: string) {
	layers = layers.filter((l) => l.id !== id);
	if (selectedLayerId === id) {
		selectedLayerId = layers[0]?.id || null;
	}
	syncCodeToParent();
}

function toggleMute(id: string) {
	layers = layers.map((l) => (l.id === id ? { ...l, muted: !l.muted } : l));
	syncCodeToParent();
}

function selectLayer(id: string) {
	selectedLayerId = id;
}

function handleLayerDrop(layerId: string, data: unknown) {
	const dropData = data as {
		asset: { id: string; name: string; code: string };
		category: { color: string; name: string };
	};

	layers = layers.map((l) => {
		if (l.id === layerId) {
			const soundMatch = dropData.asset.code.match(/s\("([^"]+)"\)/);
			const soundId = soundMatch ? soundMatch[1] : dropData.asset.id;

			return {
				...l,
				name: dropData.category.name,
				color: dropData.category.color,
				code: dropData.asset.code,
				events: [
					{ id: crypto.randomUUID(), start: 0, duration: 0.25, label: soundId },
					{ id: crypto.randomUUID(), start: 0.5, duration: 0.25, label: soundId }
				]
			};
		}
		return l;
	});
	syncCodeToParent();
}

// Handle drum pad trigger - adds sound at playhead position on selected layer
function handlePadTrigger(soundCode: string, soundId: string) {
	// Preview the sound
	onTriggerSound?.(soundCode);

	// Add to selected layer's pattern at the current playhead position
	if (selectedLayerId) {
		// Snap playhead position to grid
		const totalBeats = 16; // 4 bars * 4 beats
		const gridSize = 1 / totalBeats;
		const snappedPosition = Math.round(playheadPosition / gridSize) * gridSize;

		layers = layers.map((l) => {
			if (l.id === selectedLayerId) {
				const newEvent = {
					id: crypto.randomUUID(),
					start: snappedPosition,
					duration: 0.125,
					label: soundId
				};

				// Add event and sort by position
				const newEvents = [...l.events, newEvent].sort((a, b) => a.start - b.start);

				return {
					...l,
					events: newEvents
				};
			}
			return l;
		});

		// Update code from events
		updateLayerCodeFromEvents(selectedLayerId);
	}
}

// Timeline event handlers
function handleEventUpdate(layerId: string, eventId: string, start: number, duration: number) {
	layers = layers.map((l) => {
		if (l.id === layerId) {
			return {
				...l,
				events: l.events.map((ev) => (ev.id === eventId ? { ...ev, start, duration } : ev))
			};
		}
		return l;
	});
	// Update layer code based on events
	updateLayerCodeFromEvents(layerId);
}

function handleEventDelete(layerId: string, eventId: string) {
	layers = layers.map((l) => {
		if (l.id === layerId) {
			return {
				...l,
				events: l.events.filter((ev) => ev.id !== eventId)
			};
		}
		return l;
	});
	// Update layer code based on remaining events
	updateLayerCodeFromEvents(layerId);
}

function handleEventAdd(layerId: string, start: number) {
	layers = layers.map((l) => {
		if (l.id === layerId) {
			// Default to 'bd' sound if no existing events, otherwise use last sound
			const lastEvent = l.events[l.events.length - 1];
			const label = lastEvent?.label || 'bd';

			return {
				...l,
				events: [
					...l.events,
					{
						id: crypto.randomUUID(),
						start,
						duration: 0.125,
						label
					}
				]
			};
		}
		return l;
	});
	// Update layer code based on events
	updateLayerCodeFromEvents(layerId);
}

// Generate layer code from its events
function updateLayerCodeFromEvents(layerId: string) {
	layers = layers.map((l) => {
		if (l.id === layerId) {
			if (l.events.length === 0) {
				return { ...l, code: '' };
			}

			// Sort events by start time and generate pattern
			const sortedEvents = [...l.events].sort((a, b) => a.start - b.start);
			const sounds = sortedEvents.map((ev) => ev.label).join(' ');
			const newCode = `s("${sounds}")`;

			return { ...l, code: newCode };
		}
		return l;
	});
	syncCodeToParent();
}

// Clear all events from all layers
function handleClearAll() {
	layers = layers.map((l) => ({
		...l,
		events: [],
		code: ''
	}));
	basePattern = '';
	syncCodeToParent();
}

// Handle pad assignment from drag-drop
function handlePadAssignment(padId: string, data: unknown) {
	const dropData = data as {
		asset: { id: string; name: string; code: string };
	};
	padAssignments = {
		...padAssignments,
		[padId]: {
			id: dropData.asset.id,
			code: dropData.asset.code,
			label: dropData.asset.name
		}
	};
}

// Preview sound from asset explorer
function handlePreviewSound(soundCode: string) {
	onTriggerSound?.(soundCode);
}

// Handle vocal pattern generation
function handleVocalGenerate(code: string) {
	// Create a new layer for the vocal pattern
	const colors = [
		'bg-red-500',
		'bg-blue-500',
		'bg-green-500',
		'bg-purple-500',
		'bg-teal-500',
		'bg-amber-500'
	];

	const newLayer: TimelineLayer = {
		id: crypto.randomUUID(),
		name: 'Vocal',
		icon: 'mic',
		color: colors[layers.length % colors.length],
		code: code,
		muted: false,
		events: []
	};

	// Parse the pattern and create events
	const soundsMatch = code.match(/s\("([^"]+)"\)/);
	if (soundsMatch) {
		const sounds = soundsMatch[1].split(' ').filter((s) => s !== '~');
		const allSounds = soundsMatch[1].split(' ');
		const beatWidth = 1 / allSounds.length;

		newLayer.events = allSounds
			.map((sound, i) => {
				if (sound === '~') return null;
				return {
					id: crypto.randomUUID(),
					start: i * beatWidth,
					duration: beatWidth * 0.9,
					label: sound
				};
			})
			.filter(Boolean) as typeof newLayer.events;
	}

	layers = [...layers, newLayer];
	selectedLayerId = newLayer.id;
	syncCodeToParent();
}

// Playhead sync with Strudel audio
let animationId: number | null = null;
let audioStartTime: number | null = null; // AudioContext time when playback started

// Strudel's look-ahead latency in seconds
// Audio is scheduled ahead of time, so we SUBTRACT this to delay the visual playhead
const STRUDEL_LATENCY = 0.15; // ~150ms typical look-ahead + audio output latency

// Get Strudel's CPS from the window
function getStrudelCPS(): number {
	if (!browser) return 0.5;
	try {
		const getcps = (window as unknown as { getcps?: () => number }).getcps;
		if (getcps) {
			const cps = getcps();
			if (cps > 0) return cps;
		}
	} catch {
		// Fallback
	}
	// Default CPS at tempo: tempo / 60 / 4 (4 beats per cycle)
	return tempo / 60 / 4;
}

// Get Strudel's audio context for timing
function getStrudelAudioContext(): AudioContext | null {
	if (!browser) return null;
	try {
		const getAudioContext = (window as unknown as { getAudioContext?: () => AudioContext })
			.getAudioContext;
		if (getAudioContext) {
			return getAudioContext();
		}
	} catch {
		// Fallback
	}
	return null;
}

// Get the current audio time from Strudel
function getAudioTime(): number {
	const ctx = getStrudelAudioContext();
	if (ctx) {
		return ctx.currentTime;
	}
	return -1;
}

function updatePlayhead() {
	if (!isPlaying) {
		if (animationId) {
			cancelAnimationFrame(animationId);
			animationId = null;
		}
		return;
	}

	const currentAudioTime = getAudioTime();
	const cps = getStrudelCPS();

	if (currentAudioTime >= 0 && audioStartTime !== null) {
		// Calculate elapsed time in the audio context
		// SUBTRACT latency to delay the visual playhead to match when audio is actually heard
		const elapsedAudioTime = currentAudioTime - audioStartTime - STRUDEL_LATENCY;
		const cyclesElapsed = Math.max(0, elapsedAudioTime * cps); // Prevent negative at start
		// Position within current cycle (0-1)
		playheadPosition = cyclesElapsed % 1;
	} else {
		// No audio context available, use best-effort timing
		playheadPosition = 0;
	}

	animationId = requestAnimationFrame(updatePlayhead);
}

$effect(() => {
	if (isPlaying) {
		// Record the audio context time when playback started
		const audioTime = getAudioTime();
		if (audioTime >= 0) {
			audioStartTime = audioTime;
		} else {
			audioStartTime = null;
		}
		// Start animation loop
		updatePlayhead();
	} else {
		// Reset playhead to start when stopped
		playheadPosition = 0;
		audioStartTime = null;
		if (animationId) {
			cancelAnimationFrame(animationId);
			animationId = null;
		}
	}

	return () => {
		if (animationId) {
			cancelAnimationFrame(animationId);
		}
	};
});
</script>

<div class="flex flex-col h-full bg-zinc-950">
	<!-- Header -->
	<StudioHeader
		{isPlaying}
		isReady={isAudioReady}
		bpm={tempo}
		{onPlayToggle}
		onBpmChange={handleTempoChange}
	/>

	<!-- Main Content -->
	<div class="flex-1 flex overflow-hidden">
		<!-- Asset Explorer (Left Panel) -->
		<AssetExplorer onPreview={handlePreviewSound} />

		<!-- Main Area -->
		<div class="flex-1 flex flex-col overflow-hidden">
			<!-- Timeline (Top) -->
			<div class="h-48 md:h-56 lg:h-64 flex-shrink-0 p-4 border-b border-zinc-800">
				<LayeredTimeline
					{layers}
					{playheadPosition}
					{isPlaying}
					{selectedLayerId}
					onAddLayer={addLayer}
					onRemoveLayer={removeLayer}
					onToggleMute={toggleMute}
					onSelectLayer={selectLayer}
					onLayerDrop={handleLayerDrop}
					onSeek={(pos) => (playheadPosition = pos)}
					onEventUpdate={handleEventUpdate}
					onEventDelete={handleEventDelete}
					onEventAdd={handleEventAdd}
					onClearAll={handleClearAll}
				/>
			</div>

			<!-- Navigation Tabs (Between Timeline and IDE) -->
			<StudioNav {activeView} onViewChange={(v) => (activeView = v)} />

			<!-- Editor/Controls Area (Bottom) -->
			<div class="flex-1 p-4 overflow-auto">
				{#if activeView === 'code'}
					<!-- Code Editor -->
					<Panel variant="bordered" padding="none" fullHeight>
						<div class="flex flex-col h-full">
							<div class="flex items-center justify-between px-4 py-2 border-b border-zinc-800">
								<h2 class="text-sm font-medium text-zinc-300">Pattern Editor</h2>
								<span class="text-xs text-zinc-500">Strudel</span>
							</div>
							<div class="flex-1 overflow-hidden">
								<CodeEditor value={code} {error} onchange={handleCodeEditorChange} />
							</div>
						</div>
					</Panel>
				{:else if activeView === 'visual'}
					<!-- Visual Controls -->
					<Panel variant="bordered" padding="md" fullHeight>
						<div class="space-y-6">
							<div class="flex items-center justify-between">
								<h2 class="text-sm font-medium text-zinc-300">Audio Controls</h2>
								<span class="text-xs text-zinc-500 font-mono bg-zinc-800 px-2 py-1 rounded">
									{basePattern.length > 30 ? basePattern.slice(0, 30) + '...' : basePattern}
								</span>
							</div>

							<!-- Tempo -->
							<Slider
								value={tempo}
								min={60}
								max={200}
								step={1}
								label="Tempo"
								color="violet"
								formatValue={(v) => `${v.toFixed(0)} BPM`}
								onchange={handleTempoChange}
							/>

							<!-- Knobs Grid -->
							<div class="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-4">
								<Knob
									value={volume}
									label="Volume"
									color="violet"
									onchange={handleVolumeChange}
								/>
								<Knob
									value={filter}
									label="Filter"
									color="teal"
									onchange={handleFilterChange}
								/>
								<Knob
									value={delay}
									label="Delay"
									color="amber"
									onchange={handleDelayChange}
								/>
								<Knob
									value={reverb}
									label="Reverb"
									color="zinc"
									onchange={handleReverbChange}
								/>
							</div>

							<!-- Effect Sliders -->
							<div class="space-y-4 pt-4 border-t border-zinc-800">
								<h3 class="text-xs font-medium text-zinc-400 uppercase tracking-wide">Effects</h3>
								<Slider
									value={delay * 100}
									label="Delay Mix"
									color="amber"
									onchange={(v) => handleDelayChange(v / 100)}
								/>
								<Slider
									value={reverb * 100}
									label="Reverb Size"
									color="zinc"
									onchange={(v) => handleReverbChange(v / 100)}
								/>
							</div>
						</div>
					</Panel>
				{:else if activeView === 'visualizer'}
					<!-- Hydra Visualizer -->
					<div class="h-full">
						<HydraVisualizer {isPlaying} />
					</div>
			{:else if activeView === 'pads'}
				<!-- Drum Pads -->
				<div class="space-y-4">
					{#if selectedLayerId}
						<div class="text-sm text-zinc-400">
							Tapping pads adds sounds to: <span class="text-violet-400 font-medium">{layers.find(l => l.id === selectedLayerId)?.name || 'Selected Layer'}</span>
						</div>
					{:else}
						<div class="text-sm text-amber-400">
							Select a layer in the timeline to add sounds
						</div>
					{/if}
					<DrumPads
						{padAssignments}
						onTrigger={handlePadTrigger}
						onPadAssignment={handlePadAssignment}
					/>
				</div>
			{:else if activeView === 'vocal'}
				<!-- Vocal Recorder -->
				<Panel variant="bordered" padding="md" fullHeight>
					<div class="flex flex-col h-full">
						<div class="flex items-center justify-between mb-4">
							<h2 class="text-sm font-medium text-zinc-300">Vocal Recorder</h2>
							<span class="text-xs text-zinc-500">Record → Analyze → Generate</span>
						</div>
						<VocalRecorder
							onGenerate={handleVocalGenerate}
							onPreview={(code) => onTriggerSound?.(code)}
						/>
					</div>
				</Panel>
			{/if}
			</div>
		</div>
	</div>
</div>
