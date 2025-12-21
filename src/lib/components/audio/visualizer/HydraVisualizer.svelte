<script lang="ts">
import { onDestroy, onMount } from 'svelte';
import { browser } from '$app/environment';

interface Props {
	/** Whether visualization is active */
	isPlaying?: boolean;
	/** Audio sensitivity (0-1) */
	sensitivity?: number;
}

let { isPlaying = false, sensitivity = 0.7 }: Props = $props();

let canvasRef: HTMLCanvasElement;
// biome-ignore lint/suspicious/noExplicitAny: Hydra has a dynamic chainable API
let hydra: any = null;

let currentPattern = $state(0);
const patternCount = 5;

async function initHydra() {
	if (!browser || !canvasRef) return;

	try {
		// Dynamic import to avoid SSR issues
		const HydraModule = await import('hydra-synth');
		const HydraClass = HydraModule.default || HydraModule;

		hydra = new HydraClass({
			canvas: canvasRef,
			detectAudio: false,
			enableStreamCapture: false,
			width: canvasRef.clientWidth,
			height: canvasRef.clientHeight,
			makeGlobal: false
		});

		// Start with first pattern
		applyPattern(currentPattern);
	} catch (error) {
		console.error('Failed to initialize Hydra:', error);
	}
}

function applyPattern(index: number) {
	if (!hydra) return;

	try {
		switch (index) {
			case 0:
				// Spiral rainbow
				hydra.osc(10, 0.1, 1.5).rotate(0.5, 0.1).kaleid(4).colorama(0.5).out();
				break;
			case 1:
				// Plasma waves
				hydra.osc(20, 0.03, 1).modulate(hydra.noise(3, 0.1), 0.5).scale(1.2).colorama(0.2).out();
				break;
			case 2:
				// Kaleidoscope
				hydra.osc(5, 0.1, 0.8).kaleid(6).rotate(0.1, 0.2).pixelate(60, 60).colorama(0.4).out();
				break;
			case 3:
				// Tunnel
				hydra
					.osc(8, 0.1, 1.2)
					.rotate(0.2, 0.5)
					.repeat(3, 3)
					.modulateRotate(hydra.osc(2, 0.1), 0.5)
					.colorama(0.3)
					.out();
				break;
			case 4:
				// Noise wave
				hydra
					.noise(10, 0.1)
					.modulateScale(hydra.voronoi(5, 0.1, 0.2), 0.5)
					.colorama(0.6)
					.out();
				break;
		}
	} catch (err) {
		console.error('Failed to apply pattern:', err);
	}
}

function cyclePattern() {
	currentPattern = (currentPattern + 1) % patternCount;
	applyPattern(currentPattern);
}

// Update animation speed based on playing state
$effect(() => {
	if (hydra && browser) {
		hydra.speed = isPlaying ? sensitivity * 2 : 0.3;
	}
});

onMount(() => {
	if (browser) {
		initHydra();
	}
});

onDestroy(() => {
	// Hydra cleanup is handled internally
});
</script>

<div class="relative w-full h-full min-h-[200px] bg-black rounded-lg overflow-hidden border border-zinc-800">
	<canvas bind:this={canvasRef} class="w-full h-full"></canvas>

	<!-- Pattern cycle button -->
	<button
		class="absolute bottom-2 right-2 px-3 py-1.5 bg-zinc-900/80 hover:bg-zinc-800 text-xs text-zinc-300 rounded-lg transition-colors backdrop-blur-sm"
		onclick={cyclePattern}
	>
		Pattern {currentPattern + 1}/{patternCount}
	</button>

	<!-- Playing indicator -->
	{#if isPlaying}
		<div
			class="absolute top-2 right-2 flex items-center gap-2 px-2 py-1 bg-zinc-900/80 rounded-lg backdrop-blur-sm"
		>
			<div class="w-2 h-2 rounded-full bg-violet-500 animate-pulse"></div>
			<span class="text-xs text-zinc-400">Live</span>
		</div>
	{/if}
</div>
