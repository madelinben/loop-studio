<script lang="ts">
import { Code2, Grid3x3, Mic, SlidersHorizontal, Waves } from 'lucide-svelte';
import { tv } from 'tailwind-variants';

export type ViewMode = 'code' | 'visual' | 'visualizer' | 'pads' | 'vocal';

interface Props {
	/** Current active view */
	activeView?: ViewMode;
	/** View change handler */
	onViewChange?: (view: ViewMode) => void;
}

let { activeView = 'code', onViewChange }: Props = $props();

const tabs = [
	{ id: 'code' as ViewMode, label: 'Code', icon: Code2 },
	{ id: 'visual' as ViewMode, label: 'Controls', icon: SlidersHorizontal },
	{ id: 'visualizer' as ViewMode, label: 'Visualizer', icon: Waves },
	{ id: 'pads' as ViewMode, label: 'Drum Pads', icon: Grid3x3 },
	{ id: 'vocal' as ViewMode, label: 'Vocal', icon: Mic }
];

const tab = tv({
	base: 'flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-all border-b-2 whitespace-nowrap',
	variants: {
		active: {
			true: 'text-violet-400 border-violet-400 bg-violet-400/10',
			false: 'text-zinc-400 border-transparent hover:text-zinc-200 hover:bg-zinc-800/50'
		}
	}
});
</script>

<nav class="bg-zinc-900 border-b border-zinc-800 flex overflow-x-auto scrollbar-hide">
	{#each tabs as { id, label, icon: Icon }}
		<button class={tab({ active: activeView === id })} onclick={() => onViewChange?.(id)}>
			<Icon size={16} />
			<span class="hidden sm:inline">{label}</span>
		</button>
	{/each}
</nav>
