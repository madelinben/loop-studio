<script lang="ts">
import { Play, Square } from 'lucide-svelte';
import { tv } from 'tailwind-variants';

interface Props {
	/** Current playback state */
	isPlaying?: boolean;
	/** Size variant */
	size?: 'sm' | 'md' | 'lg';
	/** Disabled state */
	disabled?: boolean;
	/** Click handler */
	onclick?: (e: MouseEvent) => void;
}

let { isPlaying = false, size = 'md', disabled = false, onclick }: Props = $props();

const playButton = tv({
	base: 'inline-flex items-center justify-center rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed',
	variants: {
		isPlaying: {
			true: 'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white',
			false: 'bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white'
		},
		size: {
			sm: 'w-10 h-10 min-w-[40px] min-h-[40px]',
			md: 'w-14 h-14 min-w-[56px] min-h-[56px]',
			lg: 'w-20 h-20 min-w-[80px] min-h-[80px]'
		}
	},
	defaultVariants: {
		isPlaying: false,
		size: 'md'
	}
});

const iconSize = {
	sm: 20,
	md: 28,
	lg: 40
};
</script>

<button
	type="button"
	{disabled}
	{onclick}
	aria-label={isPlaying ? 'Stop' : 'Play'}
	class={playButton({ isPlaying, size })}
>
	{#if isPlaying}
		<Square size={iconSize[size]} fill="currentColor" />
	{:else}
		<Play size={iconSize[size]} fill="currentColor" class="translate-x-0.5" />
	{/if}
</button>
