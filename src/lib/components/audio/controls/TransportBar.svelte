<script lang="ts">
import PlayButton from '$lib/components/primitives/buttons/PlayButton.svelte';
import Label from '$lib/components/primitives/typography/Label.svelte';

interface Props {
	/** Whether audio is currently playing */
	isPlaying?: boolean;
	/** Whether audio system is ready */
	isReady?: boolean;
	/** Current tempo in BPM */
	tempo?: number;
	/** Play/stop toggle handler */
	onPlayToggle?: () => void;
}

let { isPlaying = false, isReady = false, tempo = 120, onPlayToggle }: Props = $props();

function formatTime(seconds: number): string {
	const mins = Math.floor(seconds / 60);
	const secs = Math.floor(seconds % 60);
	return `${mins}:${secs.toString().padStart(2, '0')}`;
}
</script>

<div
	class="flex items-center gap-4 px-4 py-3 bg-zinc-900 border-b border-zinc-800
		   md:gap-6 md:px-6"
>
	<!-- Play/Stop Button -->
	<PlayButton {isPlaying} disabled={!isReady} onclick={onPlayToggle} size="md" />

	<!-- Tempo Display -->
	<div class="flex flex-col items-center min-w-[80px]">
		<Label size="xs" variant="muted">BPM</Label>
		<span class="text-xl font-mono font-bold text-zinc-100 tabular-nums">
			{tempo.toFixed(0)}
		</span>
	</div>

	<!-- Status Indicator -->
	<div class="flex items-center gap-2 ml-auto">
		<div
			class="w-2 h-2 rounded-full transition-colors duration-300"
			class:bg-green-500={isReady && !isPlaying}
			class:bg-violet-500={isPlaying}
			class:bg-zinc-600={!isReady}
			class:animate-pulse={isPlaying}
		></div>
		<span class="text-sm text-zinc-400 hidden sm:inline">
			{#if !isReady}
				Initializing...
			{:else if isPlaying}
				Playing
			{:else}
				Ready
			{/if}
		</span>
	</div>
</div>
