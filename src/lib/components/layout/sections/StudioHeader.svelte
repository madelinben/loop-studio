<script lang="ts">
import { Play, Settings, Square, User } from 'lucide-svelte';
import { tv } from 'tailwind-variants';

interface Props {
	/** Whether audio is playing */
	isPlaying?: boolean;
	/** Whether audio is ready */
	isReady?: boolean;
	/** Current BPM */
	bpm?: number;
	/** Play/stop toggle handler */
	onPlayToggle?: () => void;
	/** BPM change handler */
	onBpmChange?: (bpm: number) => void;
}

let { isPlaying = false, isReady = false, bpm = 120, onPlayToggle, onBpmChange }: Props = $props();

const playButton = tv({
	base: 'w-12 h-12 rounded-full flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-900',
	variants: {
		isPlaying: {
			true: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500',
			false: 'bg-violet-600 hover:bg-violet-700 text-white focus:ring-violet-500'
		},
		disabled: {
			true: 'opacity-50 cursor-not-allowed',
			false: ''
		}
	}
});

function handleBpmInput(e: Event) {
	const target = e.target as HTMLInputElement;
	const value = parseInt(target.value, 10);
	if (!Number.isNaN(value) && value >= 20 && value <= 300) {
		onBpmChange?.(value);
	}
}
</script>

<header class="h-16 bg-zinc-900 border-b border-zinc-800 flex items-center px-4 gap-4">
	<!-- Logo -->
	<div class="flex items-center gap-2">
		<div class="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-teal-400 flex items-center justify-center">
			<span class="text-white font-bold text-sm">L</span>
		</div>
		<span class="text-lg font-bold text-zinc-100 hidden sm:block">
			<span class="text-violet-400">Loop</span> Studio
		</span>
	</div>

	<!-- Divider -->
	<div class="w-px h-8 bg-zinc-700 hidden sm:block"></div>

	<!-- Transport -->
	<div class="flex items-center gap-3">
		<button
			class={playButton({ isPlaying, disabled: !isReady })}
			disabled={!isReady}
			onclick={onPlayToggle}
			aria-label={isPlaying ? 'Stop' : 'Play'}
		>
			{#if isPlaying}
				<Square size={20} fill="currentColor" />
			{:else}
				<Play size={20} fill="currentColor" class="translate-x-0.5" />
			{/if}
		</button>

		<!-- BPM -->
		<div class="flex items-center gap-2 bg-zinc-800 rounded-lg px-3 py-1.5">
			<span class="text-xs text-zinc-400 uppercase tracking-wide">BPM</span>
			<input
				type="number"
				min="20"
				max="300"
				value={bpm}
				oninput={handleBpmInput}
				class="w-12 bg-transparent text-zinc-100 font-mono text-lg font-bold text-center focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
			/>
		</div>

		<!-- Status -->
		<div class="flex items-center gap-2">
			<div
				class="w-2 h-2 rounded-full"
				class:bg-green-500={isReady && !isPlaying}
				class:bg-violet-500={isPlaying}
				class:bg-zinc-600={!isReady}
				class:animate-pulse={isPlaying}
			></div>
			<span class="text-sm text-zinc-400 hidden md:block">
				{#if !isReady}Initializing{:else if isPlaying}Playing{:else}Ready{/if}
			</span>
		</div>
	</div>

	<!-- Spacer -->
	<div class="flex-1"></div>

	<!-- Account -->
	<div class="flex items-center gap-2">
		<button class="p-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors">
			<Settings size={20} />
		</button>
		<button class="p-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors">
			<User size={20} />
		</button>
	</div>
</header>
