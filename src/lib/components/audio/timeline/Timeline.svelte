<script lang="ts">
import { tv } from 'tailwind-variants';
import { TRACK_COLORS } from '$lib/types/timeline';

interface TimelineEvent {
	/** Event start position (0-1) */
	start: number;
	/** Event duration (0-1) */
	duration: number;
	/** Track index */
	track: number;
	/** Event label (note name, sample name, etc.) */
	label?: string;
}

interface Props {
	/** Whether playback is active */
	isPlaying?: boolean;
	/** Current playhead position (0-1) */
	playheadPosition?: number;
	/** Total duration in seconds */
	duration?: number;
	/** Number of beats per bar */
	beatsPerBar?: number;
	/** Number of bars to display */
	bars?: number;
	/** Timeline events to render */
	events?: TimelineEvent[];
	/** Callback when timeline position is clicked */
	onSeek?: (position: number) => void;
}

let {
	isPlaying = false,
	playheadPosition = 0,
	duration = 4,
	beatsPerBar = 4,
	bars = 4,
	events = [],
	onSeek
}: Props = $props();

let containerRef: HTMLDivElement;

const totalBeats = $derived(beatsPerBar * bars);

function handleClick(e: MouseEvent) {
	if (!containerRef || !onSeek) return;
	const rect = containerRef.getBoundingClientRect();
	const x = e.clientX - rect.left;
	const position = Math.max(0, Math.min(1, x / rect.width));
	onSeek(position);
}

function handleKeydown(e: KeyboardEvent) {
	if (!onSeek) return;
	if (e.key === 'ArrowLeft') {
		e.preventDefault();
		onSeek(Math.max(0, playheadPosition - 0.05));
	} else if (e.key === 'ArrowRight') {
		e.preventDefault();
		onSeek(Math.min(1, playheadPosition + 0.05));
	}
}

const timeline = tv({
	base: 'relative w-full h-32 md:h-40 lg:h-48 bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800 cursor-pointer select-none'
});
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	bind:this={containerRef}
	class={timeline()}
	onclick={handleClick}
	onkeydown={handleKeydown}
	role="slider"
	aria-label="Timeline"
	aria-valuemin={0}
	aria-valuemax={1}
	aria-valuenow={playheadPosition}
	tabindex="0"
>
	<!-- Grid Lines (beats) -->
	<div class="absolute inset-0 flex">
		{#each Array(totalBeats) as _, i}
			<div
				class="flex-1 border-r border-zinc-800/50"
				class:border-zinc-700={i % beatsPerBar === beatsPerBar - 1}
			></div>
		{/each}
	</div>

	<!-- Bar Numbers -->
	<div class="absolute top-0 left-0 right-0 h-6 flex bg-zinc-950/50">
		{#each Array(bars) as _, i}
			<div
				class="flex-1 flex items-center justify-center text-xs text-zinc-500 font-mono border-r border-zinc-700"
			>
				{i + 1}
			</div>
		{/each}
	</div>

	<!-- Track Lanes -->
	<div class="absolute top-6 bottom-0 left-0 right-0">
		{#each events as event}
			{@const trackColor = TRACK_COLORS[event.track % TRACK_COLORS.length]}
			<div
				class="absolute h-6 rounded-sm flex items-center justify-center text-xs font-medium text-white/90 overflow-hidden"
				style="
					left: {event.start * 100}%;
					width: {event.duration * 100}%;
					top: {(event.track % 4) * 28 + 8}px;
					background-color: {trackColor};
				"
			>
				{#if event.label}
					<span class="truncate px-1">{event.label}</span>
				{/if}
			</div>
		{/each}
	</div>

	<!-- Playhead -->
	<div
		class="absolute top-0 bottom-0 w-0.5 bg-violet-400 z-10 transition-transform"
		class:animate-none={!isPlaying}
		style="left: {playheadPosition * 100}%;"
	>
		<!-- Playhead Indicator -->
		<div
			class="absolute -top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-violet-400 rotate-45"
		></div>
	</div>

	<!-- Time Display -->
	<div class="absolute bottom-2 right-2 text-xs font-mono text-zinc-500 bg-zinc-950/80 px-2 py-1 rounded">
		{(playheadPosition * duration).toFixed(2)}s / {duration.toFixed(2)}s
	</div>
</div>
