<script lang="ts">
import { Volume2 } from 'lucide-svelte';
import { browser } from '$app/environment';
import StudioMain from '$lib/components/layout/sections/StudioMain.svelte';
import Button from '$lib/components/primitives/buttons/Button.svelte';
import Spinner from '$lib/components/primitives/feedback/Spinner.svelte';
import Toast from '$lib/components/primitives/feedback/Toast.svelte';
import { audioStore, isAudioReady } from '$lib/stores/audio';
import { patternCode, patternError, patternStore } from '$lib/stores/pattern';
import { ensureAudioContext, isWebAudioSupported } from '$lib/utils/audio-context';
import {
	initStrudel,
	playPattern,
	stopAll,
	triggerOnce,
	validatePattern
} from '$lib/utils/strudel';

// Local state
let showAudioOverlay = $state(true);
let isInitializing = $state(false);
let initError = $state<string | null>(null);
let isPlaying = $state(false);
let currentTempo = $state(120);

// Derived from stores
let code = $derived($patternCode);
let error = $derived($patternError);
let audioReady = $derived($isAudioReady);

// Check Web Audio support
let webAudioSupported = $derived(browser ? isWebAudioSupported() : true);

async function handleInitializeAudio() {
	if (!browser) return;

	isInitializing = true;
	initError = null;

	try {
		await ensureAudioContext();
		await initStrudel();
		audioStore.initialize();
		showAudioOverlay = false;
	} catch (err) {
		const message = err instanceof Error ? err.message : 'Failed to initialize audio';
		initError = message;
		audioStore.setError(message);
	} finally {
		isInitializing = false;
	}
}

function handlePlayToggle() {
	if (!audioReady) return;

	if (isPlaying) {
		// Stop
		stopAll();
		audioStore.stop();
		isPlaying = false;
	} else {
		// Validate and play
		const validation = validatePattern(code);
		if (!validation.isValid) {
			patternStore.setValid(false, validation.error);
			return;
		}

		try {
			playPattern(code);
			patternStore.setValid(true);
			audioStore.play();
			isPlaying = true;
		} catch (err) {
			const message = err instanceof Error ? err.message : 'Playback error';
			patternStore.setValid(false, message);
			audioStore.setError(message);
		}
	}
}

function handleCodeChange(newCode: string) {
	patternStore.setCode(newCode);

	// If playing, update the pattern live
	if (isPlaying) {
		const validation = validatePattern(newCode);
		if (validation.isValid) {
			try {
				playPattern(newCode);
				patternStore.setValid(true);
			} catch (err) {
				const message = err instanceof Error ? err.message : 'Pattern error';
				patternStore.setValid(false, message);
			}
		} else {
			patternStore.setValid(false, validation.error);
		}
	} else {
		// Just validate without playing
		const validation = validatePattern(newCode);
		patternStore.setValid(validation.isValid, validation.error);
	}
}

function handleTempoChange(newTempo: number) {
	currentTempo = newTempo;
	// Update Strudel tempo via setcps
	if (browser && audioReady) {
		try {
			const cps = newTempo / 60 / 4; // BPM to cycles per second
			const setcps = (window as unknown as { setcps?: (cps: number) => void }).setcps;
			if (setcps) {
				setcps(cps);
			}
		} catch {
			// Ignore errors
		}
	}
}

function handleTriggerSound(soundCode: string) {
	if (!audioReady) return;

	// Use triggerOnce for preview sounds
	triggerOnce(soundCode);
}

// Cleanup on unmount
$effect(() => {
	return () => {
		if (isPlaying) {
			stopAll();
		}
	};
});
</script>

<svelte:head>
	<title>Loop Studio - Music Creation</title>
	<meta name="description" content="Create music with code using Strudel patterns" />
</svelte:head>

<!-- Audio Initialization Overlay -->
{#if showAudioOverlay}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/95 backdrop-blur-sm"
	>
		<div class="max-w-md w-full mx-4 text-center">
			<!-- Logo/Title -->
			<div class="mb-6">
				<div class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-500 to-teal-400 flex items-center justify-center mb-4">
					<span class="text-white font-bold text-2xl">L</span>
				</div>
				<h1 class="text-4xl font-bold text-zinc-100 mb-2">
					<span class="text-violet-400">Loop</span> Studio
				</h1>
				<p class="text-zinc-400">Create music with code</p>
			</div>

			{#if !webAudioSupported}
				<!-- Web Audio not supported -->
				<Toast type="error" dismissible={false}>
					Your browser doesn't support Web Audio. Please use a modern browser like Chrome, Firefox, or Safari.
				</Toast>
			{:else if initError}
				<!-- Initialization error -->
				<div class="mb-4">
					<Toast type="error" dismissible={false}>
						{initError}
					</Toast>
				</div>
				<Button onclick={handleInitializeAudio} disabled={isInitializing}>
					Try Again
				</Button>
			{:else if isInitializing}
				<!-- Loading state -->
				<div class="flex flex-col items-center gap-4">
					<Spinner size="lg" variant="primary" />
					<p class="text-zinc-400">Loading samples...</p>
					<p class="text-xs text-zinc-500">This may take a moment on first load</p>
				</div>
			{:else}
				<!-- Ready to initialize -->
				<div class="flex flex-col items-center gap-4">
					<Button size="lg" onclick={handleInitializeAudio}>
						<span class="flex items-center gap-2">
							<Volume2 size={20} />
							Start Creating
						</span>
					</Button>
					<p class="text-sm text-zinc-500">
						Click to enable audio and load samples
					</p>
				</div>
			{/if}
		</div>
	</div>
{/if}

<!-- Main Studio Interface -->
<main class="h-screen">
	<StudioMain
		{isPlaying}
		isAudioReady={audioReady}
		tempo={currentTempo}
		{code}
		{error}
		onPlayToggle={handlePlayToggle}
		onCodeChange={handleCodeChange}
		onTempoChange={handleTempoChange}
		onTriggerSound={handleTriggerSound}
	/>
</main>
