<script lang="ts">
import {
	ChevronDown,
	ChevronRight,
	Drum,
	GripVertical,
	Guitar,
	Music,
	Piano,
	Volume2,
	Waves,
	Zap
} from 'lucide-svelte';
import { tv } from 'tailwind-variants';

interface SoundAsset {
	id: string;
	name: string;
	code: string;
}

interface AssetCategory {
	id: string;
	name: string;
	icon: typeof Drum;
	color: string;
	sounds: SoundAsset[];
}

interface Props {
	/** Callback when a sound is previewed (clicked) */
	onPreview?: (code: string) => void;
	/** Callback when drag starts */
	onDragStart?: (asset: SoundAsset, category: AssetCategory) => void;
}

let { onPreview, onDragStart }: Props = $props();

// Strudel sounds - samples from dirt-samples and built-in synths
// Synths use note() syntax, samples use s() syntax
const categories: AssetCategory[] = [
	{
		id: 'drums',
		name: 'Drums',
		icon: Drum,
		color: 'bg-red-500',
		sounds: [
			{ id: 'bd', name: 'Bass Drum', code: 's("bd")' },
			{ id: 'sd', name: 'Snare', code: 's("sd")' },
			{ id: 'hh', name: 'Hi-Hat', code: 's("hh")' },
			{ id: 'oh', name: 'Open Hat', code: 's("oh")' },
			{ id: 'cp', name: 'Clap', code: 's("cp")' },
			{ id: 'cr', name: 'Crash', code: 's("cr")' },
			{ id: 'lt', name: 'Low Tom', code: 's("lt")' },
			{ id: 'mt', name: 'Mid Tom', code: 's("mt")' },
			{ id: 'ht', name: 'High Tom', code: 's("ht")' }
		]
	},
	{
		id: 'bass',
		name: 'Bass',
		icon: Guitar,
		color: 'bg-orange-500',
		sounds: [
			{ id: 'bass', name: 'Bass', code: 's("bass")' },
			{ id: 'bass3', name: 'Bass 3', code: 's("bass3")' },
			{ id: 'wobble', name: 'Wobble', code: 's("wobble")' }
		]
	},
	{
		id: 'synth',
		name: 'Synth',
		icon: Waves,
		color: 'bg-violet-500',
		sounds: [
			// These are built-in WebAudio synths - need note() for pitch
			{ id: 'sawtooth', name: 'Saw', code: 'note("c3").sound("sawtooth")' },
			{ id: 'square', name: 'Square', code: 'note("c3").sound("square")' },
			{ id: 'triangle', name: 'Triangle', code: 'note("c3").sound("triangle")' },
			{ id: 'sine', name: 'Sine', code: 'note("c3").sound("sine")' }
		]
	},
	{
		id: 'keys',
		name: 'Keys',
		icon: Piano,
		color: 'bg-teal-500',
		sounds: [
			{ id: 'piano', name: 'Piano', code: 's("piano")' },
			{ id: 'gtr', name: 'Guitar', code: 's("gtr")' },
			{ id: 'pluck', name: 'Pluck', code: 's("pluck")' }
		]
	},
	{
		id: 'perc',
		name: 'Percussion',
		icon: Music,
		color: 'bg-amber-500',
		sounds: [
			{ id: 'tabla', name: 'Tabla', code: 's("tabla")' },
			{ id: 'hand', name: 'Hand Perc', code: 's("hand")' },
			{ id: 'shaker', name: 'Shaker', code: 's("shaker")' },
			{ id: 'cb', name: 'Cowbell', code: 's("cb")' }
		]
	},
	{
		id: 'fx',
		name: 'Effects',
		icon: Zap,
		color: 'bg-pink-500',
		sounds: [
			{ id: 'hc', name: 'Hi Conga', code: 's("hc")' },
			{ id: 'mc', name: 'Mid Conga', code: 's("mc")' },
			{ id: 'lc', name: 'Low Conga', code: 's("lc")' }
		]
	}
];

let expandedCategories = $state<Set<string>>(new Set(['drums']));

function toggleCategory(id: string) {
	if (expandedCategories.has(id)) {
		expandedCategories.delete(id);
	} else {
		expandedCategories.add(id);
	}
	expandedCategories = new Set(expandedCategories);
}

function handleDragStart(e: DragEvent, asset: SoundAsset, category: AssetCategory) {
	if (e.dataTransfer) {
		e.dataTransfer.setData('application/json', JSON.stringify({ asset, category }));
		e.dataTransfer.effectAllowed = 'copy';
	}
	onDragStart?.(asset, category);
}

const categoryButton = tv({
	base: 'w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-zinc-800/50 transition-colors'
});

const soundItem = tv({
	base: 'flex items-center gap-2 px-3 py-1.5 ml-6 text-sm text-zinc-300 hover:bg-zinc-800/50 rounded cursor-grab active:cursor-grabbing transition-colors group'
});
</script>

<aside class="w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col h-full overflow-hidden">
	<!-- Header -->
	<div class="px-4 py-3 border-b border-zinc-800">
		<h2 class="text-sm font-semibold text-zinc-200 uppercase tracking-wide">Sounds</h2>
		<p class="text-xs text-zinc-500 mt-0.5">Drag to timeline or pads</p>
	</div>

	<!-- Categories -->
	<div class="flex-1 overflow-y-auto">
		{#each categories as category}
			{@const Icon = category.icon}
			{@const isExpanded = expandedCategories.has(category.id)}

			<div class="border-b border-zinc-800/50">
				<!-- Category Header -->
				<button class={categoryButton()} onclick={() => toggleCategory(category.id)}>
					{#if isExpanded}
						<ChevronDown size={14} class="text-zinc-500" />
					{:else}
						<ChevronRight size={14} class="text-zinc-500" />
					{/if}
					<div class="w-5 h-5 rounded {category.color} flex items-center justify-center">
						<Icon size={12} class="text-white" />
					</div>
					<span class="text-sm font-medium text-zinc-200">{category.name}</span>
					<span class="ml-auto text-xs text-zinc-500">{category.sounds.length}</span>
				</button>

				<!-- Sounds -->
				{#if isExpanded}
					<div class="pb-2">
						{#each category.sounds as sound}
							<div
								class={soundItem()}
								draggable="true"
								ondragstart={(e) => handleDragStart(e, sound, category)}
								onclick={() => onPreview?.(sound.code)}
								role="button"
								tabindex="0"
							>
								<GripVertical size={12} class="text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity" />
								<Volume2 size={14} class="text-zinc-500" />
								<span class="flex-1 truncate">{sound.name}</span>
								<code class="text-xs text-zinc-500 font-mono hidden group-hover:block">{sound.id}</code>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/each}
	</div>
</aside>
