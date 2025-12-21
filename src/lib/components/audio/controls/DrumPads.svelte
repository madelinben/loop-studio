<script lang="ts">
import { tv } from 'tailwind-variants';

interface Pad {
	id: string;
	label: string;
	code: string;
	color: string;
	key?: string; // Keyboard shortcut
}

interface PadAssignment {
	id: string;
	code: string;
	label: string;
}

interface Props {
	/** Custom pad assignments from drag-drop */
	padAssignments?: Record<string, PadAssignment>;
	/** Callback when a pad is triggered (code, soundId) */
	onTrigger?: (code: string, soundId: string) => void;
	/** Callback when a sound is dropped on a pad */
	onPadAssignment?: (padId: string, data: unknown) => void;
}

let { padAssignments = {}, onTrigger, onPadAssignment }: Props = $props();

// Default pad configuration
const defaultPads: Pad[] = [
	{ id: 'pad-1', label: 'KICK', code: 's("bd")', color: 'bg-red-500', key: '1' },
	{ id: 'pad-2', label: 'SNARE', code: 's("sd")', color: 'bg-orange-500', key: '2' },
	{ id: 'pad-3', label: 'HI-HAT', code: 's("hh")', color: 'bg-amber-500', key: '3' },
	{ id: 'pad-4', label: 'OPEN', code: 's("oh")', color: 'bg-yellow-500', key: '4' },
	{ id: 'pad-5', label: 'CLAP', code: 's("cp")', color: 'bg-lime-500', key: 'Q' },
	{ id: 'pad-6', label: 'RIM', code: 's("rim")', color: 'bg-green-500', key: 'W' },
	{ id: 'pad-7', label: 'LOW TOM', code: 's("lt")', color: 'bg-teal-500', key: 'E' },
	{ id: 'pad-8', label: 'MID TOM', code: 's("mt")', color: 'bg-cyan-500', key: 'R' },
	{ id: 'pad-9', label: 'HI TOM', code: 's("ht")', color: 'bg-blue-500', key: 'A' },
	{ id: 'pad-10', label: 'TABLA', code: 's("tabla")', color: 'bg-indigo-500', key: 'S' },
	{ id: 'pad-11', label: 'SHAKER', code: 's("shaker")', color: 'bg-violet-500', key: 'D' },
	{ id: 'pad-12', label: 'NOISE', code: 's("noise")', color: 'bg-purple-500', key: 'F' },
	{ id: 'pad-13', label: 'BASS', code: 's("bass")', color: 'bg-fuchsia-500', key: 'Z' },
	{ id: 'pad-14', label: 'PIANO', code: 's("piano")', color: 'bg-pink-500', key: 'X' },
	{ id: 'pad-15', label: 'CLICK', code: 's("click")', color: 'bg-rose-500', key: 'C' },
	{ id: 'pad-16', label: 'BLIP', code: 's("blip")', color: 'bg-red-400', key: 'V' }
];

let activePads = $state<Set<string>>(new Set());
let dragOverPadId = $state<string | null>(null);

// Get effective pad config (custom assignment or default)
function getPadConfig(pad: Pad): {
	label: string;
	code: string;
	soundId: string;
	isCustom: boolean;
} {
	const assignment = padAssignments[pad.id];
	if (assignment) {
		return {
			label: assignment.label,
			code: assignment.code,
			soundId: assignment.id,
			isCustom: true
		};
	}
	// Extract soundId from default code, e.g., s("bd") -> "bd"
	const match = pad.code.match(/s\("([^"]+)"\)/);
	return {
		label: pad.label,
		code: pad.code,
		soundId: match ? match[1] : pad.id,
		isCustom: false
	};
}

function triggerPad(pad: Pad) {
	const config = getPadConfig(pad);
	onTrigger?.(config.code, config.soundId);

	activePads.add(pad.id);
	activePads = new Set(activePads);

	setTimeout(() => {
		activePads.delete(pad.id);
		activePads = new Set(activePads);
	}, 150);
}

function handleKeyDown(e: KeyboardEvent) {
	// Don't trigger if typing in an input
	if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

	const key = e.key.toUpperCase();
	const pad = defaultPads.find((p) => p.key === key);
	if (pad && !e.repeat) {
		triggerPad(pad);
	}
}

function handleKeyUp(e: KeyboardEvent) {
	const key = e.key.toUpperCase();
	const pad = defaultPads.find((p) => p.key === key);
	if (pad) {
		activePads.delete(pad.id);
		activePads = new Set(activePads);
	}
}

// Drag and drop handlers for pad assignment
function handleDragOver(e: DragEvent, padId: string) {
	e.preventDefault();
	if (e.dataTransfer) {
		e.dataTransfer.dropEffect = 'copy';
	}
	dragOverPadId = padId;
}

function handleDragLeave() {
	dragOverPadId = null;
}

function handleDrop(e: DragEvent, padId: string) {
	e.preventDefault();
	dragOverPadId = null;

	if (e.dataTransfer) {
		try {
			const data = JSON.parse(e.dataTransfer.getData('application/json'));
			onPadAssignment?.(padId, data);
		} catch {
			// Invalid data
		}
	}
}

const padButton = tv({
	base: 'aspect-square rounded-xl flex flex-col items-center justify-center gap-1 font-bold text-white shadow-lg transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-white/30 select-none',
	variants: {
		active: {
			true: 'scale-95 brightness-125 shadow-xl',
			false: 'hover:brightness-110'
		},
		dragOver: {
			true: 'ring-2 ring-violet-400 scale-105',
			false: ''
		},
		isCustom: {
			true: 'border-2 border-white/30',
			false: ''
		}
	}
});
</script>

<svelte:window onkeydown={handleKeyDown} onkeyup={handleKeyUp} />

<div class="p-4 bg-zinc-900 rounded-lg">
	<div class="grid grid-cols-4 gap-3">
		{#each defaultPads as pad}
			{@const config = getPadConfig(pad)}
			<button
				class="{padButton({ active: activePads.has(pad.id), dragOver: dragOverPadId === pad.id, isCustom: config.isCustom })} {pad.color}"
				onmousedown={() => triggerPad(pad)}
				ontouchstart={(e) => { e.preventDefault(); triggerPad(pad); }}
				ondragover={(e) => handleDragOver(e, pad.id)}
				ondragleave={handleDragLeave}
				ondrop={(e) => handleDrop(e, pad.id)}
			>
				<span class="text-xs md:text-sm font-bold truncate max-w-full px-1">{config.label}</span>
				{#if pad.key}
					<span class="text-[10px] opacity-60 font-mono">{pad.key}</span>
				{/if}
			</button>
		{/each}
	</div>
	<p class="text-center text-xs text-zinc-500 mt-3">
		Use keyboard or tap pads • Drag sounds from asset explorer to assign
	</p>
</div>
