<script module lang="ts">
export interface TimelineEvent {
	id: string;
	start: number;
	duration: number;
	label?: string;
}

export interface TimelineLayer {
	id: string;
	name: string;
	icon: string;
	color: string;
	code: string;
	muted: boolean;
	events: TimelineEvent[];
}
</script>

<script lang="ts">
import {
	Copy,
	GripVertical,
	MoreVertical,
	Plus,
	Trash,
	Trash2,
	Volume2,
	VolumeX,
	X
} from 'lucide-svelte';
import { tv } from 'tailwind-variants';

interface Props {
	/** Timeline layers */
	layers?: TimelineLayer[];
	/** Current playhead position (0-1) */
	playheadPosition?: number;
	/** Whether audio is playing */
	isPlaying?: boolean;
	/** Currently selected layer ID */
	selectedLayerId?: string | null;
	/** Number of bars */
	bars?: number;
	/** Beats per bar */
	beatsPerBar?: number;
	/** Add layer callback */
	onAddLayer?: () => void;
	/** Remove layer callback */
	onRemoveLayer?: (id: string) => void;
	/** Toggle mute callback */
	onToggleMute?: (id: string) => void;
	/** Select layer callback */
	onSelectLayer?: (id: string) => void;
	/** Layer drop callback */
	onLayerDrop?: (layerId: string, data: unknown) => void;
	/** Seek callback */
	onSeek?: (position: number) => void;
	/** Event update callback */
	onEventUpdate?: (layerId: string, eventId: string, start: number, duration: number) => void;
	/** Event delete callback */
	onEventDelete?: (layerId: string, eventId: string) => void;
	/** Add event callback */
	onEventAdd?: (layerId: string, start: number) => void;
	/** Clear all events callback */
	onClearAll?: () => void;
}

let {
	layers = [],
	playheadPosition = 0,
	isPlaying = false,
	selectedLayerId = null,
	bars = 4,
	beatsPerBar = 4,
	onAddLayer,
	onRemoveLayer,
	onToggleMute,
	onSelectLayer,
	onLayerDrop,
	onSeek,
	onEventUpdate,
	onEventDelete,
	onEventAdd,
	onClearAll
}: Props = $props();

let timelineRef: HTMLDivElement;
let dragOverLayerId = $state<string | null>(null);
let hoveredEventId = $state<string | null>(null);
let selectedEventId = $state<string | null>(null);
let showMenu = $state(false);

// Clipboard for copy/paste
let clipboard = $state<{ layerId: string; event: TimelineEvent } | null>(null);

// Drag state for events
let dragState = $state<{
	type: 'move' | 'resize-left' | 'resize-right' | null;
	layerId: string | null;
	eventId: string | null;
	startX: number;
	originalStart: number;
	originalDuration: number;
} | null>(null);

const totalBeats = $derived(bars * beatsPerBar);
const LAYER_LABEL_WIDTH = 160;

function getTimelinePosition(clientX: number): number {
	if (!timelineRef) return 0;
	const rect = timelineRef.getBoundingClientRect();
	const timelineWidth = rect.width - LAYER_LABEL_WIDTH;
	return Math.max(0, Math.min(1, (clientX - rect.left - LAYER_LABEL_WIDTH) / timelineWidth));
}

function snapToGrid(position: number): number {
	const gridSize = 1 / totalBeats;
	return Math.round(position / gridSize) * gridSize;
}

function handleTimelineClick(e: MouseEvent) {
	if (!timelineRef || dragState) return;

	const rect = timelineRef.getBoundingClientRect();
	if (e.clientX - rect.left < LAYER_LABEL_WIDTH) return;

	// Deselect event if clicking empty space
	selectedEventId = null;

	if (onSeek) {
		const position = getTimelinePosition(e.clientX);
		onSeek(position);
	}
}

function handleTrackDoubleClick(e: MouseEvent, layerId: string) {
	e.stopPropagation();
	const position = snapToGrid(getTimelinePosition(e.clientX));
	onEventAdd?.(layerId, position);
}

function handleLayerClick(e: MouseEvent, layerId: string) {
	e.stopPropagation();
	onSelectLayer?.(layerId);
}

function handleDragOver(e: DragEvent, layerId: string) {
	e.preventDefault();
	if (e.dataTransfer) {
		e.dataTransfer.dropEffect = 'copy';
	}
	dragOverLayerId = layerId;
}

function handleDragLeave() {
	dragOverLayerId = null;
}

function handleDrop(e: DragEvent, layerId: string) {
	e.preventDefault();
	dragOverLayerId = null;

	if (e.dataTransfer) {
		try {
			const data = JSON.parse(e.dataTransfer.getData('application/json'));
			onLayerDrop?.(layerId, data);
		} catch {
			// Invalid data
		}
	}
}

// Event selection and manipulation
function handleEventClick(e: MouseEvent, layerId: string, eventId: string) {
	e.stopPropagation();
	selectedEventId = eventId;
	onSelectLayer?.(layerId);
}

// Keyboard shortcuts
function handleKeyDown(e: KeyboardEvent) {
	// Capture current selection to avoid TypeScript narrowing issues
	const currentEventId = selectedEventId;
	const currentLayerId = selectedLayerId;

	if (!currentEventId || !currentLayerId) return;

	const layer = layers.find((l) => l.id === currentLayerId);
	if (!layer) return;

	const event = layer.events.find((ev) => ev.id === currentEventId);
	if (!event) return;

	// Delete selected event
	if (e.key === 'Delete' || e.key === 'Backspace') {
		e.preventDefault();
		onEventDelete?.(currentLayerId, currentEventId);
		selectedEventId = null;
	}

	// Copy event (Ctrl+C / Cmd+C)
	if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
		e.preventDefault();
		clipboard = { layerId: currentLayerId, event: { ...event } };
	}

	// Paste event (Ctrl+V / Cmd+V)
	if ((e.ctrlKey || e.metaKey) && e.key === 'v' && clipboard) {
		e.preventDefault();
		// Paste at playhead position
		onEventAdd?.(currentLayerId, playheadPosition);
	}

	// Duplicate event (Ctrl+D / Cmd+D)
	if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
		e.preventDefault();
		// Duplicate right after the current event
		const newStart = snapToGrid(event.start + event.duration);
		if (newStart < 1) {
			onEventAdd?.(currentLayerId, newStart);
		}
	}

	// Move left (Arrow Left)
	if (e.key === 'ArrowLeft' && !e.ctrlKey && !e.metaKey) {
		e.preventDefault();
		const gridSize = 1 / totalBeats;
		const newStart = Math.max(0, event.start - gridSize);
		onEventUpdate?.(currentLayerId, currentEventId, newStart, event.duration);
	}

	// Move right (Arrow Right)
	if (e.key === 'ArrowRight' && !e.ctrlKey && !e.metaKey) {
		e.preventDefault();
		const gridSize = 1 / totalBeats;
		const newStart = Math.min(1 - event.duration, event.start + gridSize);
		onEventUpdate?.(currentLayerId, currentEventId, newStart, event.duration);
	}
}

// Event drag handlers
function handleEventMouseDown(
	e: MouseEvent,
	layerId: string,
	event: TimelineEvent,
	type: 'move' | 'resize-left' | 'resize-right'
) {
	e.stopPropagation();
	e.preventDefault();

	// Select the event
	selectedEventId = event.id;
	onSelectLayer?.(layerId);

	dragState = {
		type,
		layerId,
		eventId: event.id,
		startX: e.clientX,
		originalStart: event.start,
		originalDuration: event.duration
	};

	window.addEventListener('mousemove', handleMouseMove);
	window.addEventListener('mouseup', handleMouseUp);
}

function handleMouseMove(e: MouseEvent) {
	if (!dragState || !timelineRef) return;

	const currentDrag = dragState;

	const rect = timelineRef.getBoundingClientRect();
	const timelineWidth = rect.width - LAYER_LABEL_WIDTH;
	const deltaX = e.clientX - currentDrag.startX;
	const deltaNormalized = deltaX / timelineWidth;

	const layer = layers.find((l) => l.id === currentDrag.layerId);
	if (!layer) return;

	const event = layer.events.find((ev) => ev.id === currentDrag.eventId);
	if (!event) return;

	let newStart = event.start;
	let newDuration = event.duration;

	switch (currentDrag.type) {
		case 'move':
			newStart = snapToGrid(
				Math.max(0, Math.min(1 - event.duration, currentDrag.originalStart + deltaNormalized))
			);
			break;
		case 'resize-left': {
			const newLeft = snapToGrid(currentDrag.originalStart + deltaNormalized);
			const maxLeft = currentDrag.originalStart + currentDrag.originalDuration - 0.0625;
			newStart = Math.max(0, Math.min(maxLeft, newLeft));
			newDuration = currentDrag.originalStart + currentDrag.originalDuration - newStart;
			break;
		}
		case 'resize-right': {
			const newRight = snapToGrid(
				currentDrag.originalStart + currentDrag.originalDuration + deltaNormalized
			);
			newDuration = Math.max(
				0.0625,
				Math.min(1 - currentDrag.originalStart, newRight - currentDrag.originalStart)
			);
			break;
		}
	}

	if (currentDrag.layerId && currentDrag.eventId) {
		onEventUpdate?.(currentDrag.layerId, currentDrag.eventId, newStart, newDuration);
	}
}

function handleMouseUp() {
	dragState = null;
	window.removeEventListener('mousemove', handleMouseMove);
	window.removeEventListener('mouseup', handleMouseUp);
}

function handleDeleteEvent(e: MouseEvent, layerId: string, eventId: string) {
	e.stopPropagation();
	e.preventDefault();
	onEventDelete?.(layerId, eventId);
	if (selectedEventId === eventId) {
		selectedEventId = null;
	}
}

function handleClearAll() {
	showMenu = false;
	onClearAll?.();
}

const layerRow = tv({
	base: 'flex items-stretch border-b border-zinc-800 min-h-[48px] transition-colors cursor-pointer',
	variants: {
		selected: {
			true: 'bg-violet-500/10 border-l-2 border-l-violet-500',
			false: ''
		},
		dragOver: {
			true: 'bg-violet-500/20',
			false: ''
		},
		muted: {
			true: 'opacity-50',
			false: ''
		}
	}
});

const layerLabel = tv({
	base: 'w-40 flex-shrink-0 flex items-center gap-2 px-3 bg-zinc-900 border-r border-zinc-800 transition-colors',
	variants: {
		selected: {
			true: 'bg-violet-900/30',
			false: ''
		}
	}
});

const eventBlock = tv({
	base: 'absolute top-1 bottom-1 rounded flex items-center justify-center text-xs text-white/90 font-medium overflow-visible cursor-move group transition-shadow select-none',
	variants: {
		hovered: {
			true: 'shadow-lg ring-2 ring-white/30',
			false: ''
		},
		selected: {
			true: 'ring-2 ring-violet-400 shadow-lg',
			false: ''
		}
	}
});
</script>

<svelte:window onkeydown={handleKeyDown} />

<div class="flex flex-col h-full bg-zinc-950 rounded-lg overflow-hidden border border-zinc-800">
	<!-- Header -->
	<div class="flex items-center bg-zinc-900 border-b border-zinc-800">
		<!-- Layer label column header -->
		<div class="w-40 flex-shrink-0 px-3 py-2 border-r border-zinc-800 flex items-center justify-between">
			<span class="text-xs font-medium text-zinc-400 uppercase tracking-wide">Layers</span>
			<!-- Settings Menu -->
			<div class="relative">
				<button
					class="p-1 text-zinc-500 hover:text-zinc-200 transition-colors"
					onclick={() => (showMenu = !showMenu)}
					aria-label="Timeline settings"
				>
					<MoreVertical size={14} />
				</button>
				{#if showMenu}
					<div class="absolute top-full right-0 mt-1 w-40 bg-zinc-800 rounded-lg shadow-xl border border-zinc-700 py-1 z-50">
						<button
							class="w-full px-3 py-2 text-left text-sm text-zinc-300 hover:bg-zinc-700 flex items-center gap-2"
							onclick={handleClearAll}
						>
							<Trash size={14} />
							Clear All
						</button>
					</div>
				{/if}
			</div>
		</div>

		<!-- Timeline header with bar numbers -->
		<div class="flex-1 flex">
			{#each Array(bars) as _, i}
				<div
					class="flex-1 py-2 text-center text-xs font-mono text-zinc-500 border-r border-zinc-700"
				>
					{i + 1}
				</div>
			{/each}
		</div>
	</div>

	<!-- Layers -->
	<div
		bind:this={timelineRef}
		class="flex-1 overflow-y-auto relative"
		onclick={handleTimelineClick}
		role="slider"
		aria-label="Timeline"
		aria-valuemin={0}
		aria-valuemax={1}
		aria-valuenow={playheadPosition}
		tabindex="0"
	>
		{#each layers as layer}
			<div
				class={layerRow({ selected: selectedLayerId === layer.id, dragOver: dragOverLayerId === layer.id, muted: layer.muted })}
				onclick={(e) => handleLayerClick(e, layer.id)}
				ondragover={(e) => handleDragOver(e, layer.id)}
				ondragleave={handleDragLeave}
				ondrop={(e) => handleDrop(e, layer.id)}
				role="button"
				tabindex="0"
				onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelectLayer?.(layer.id); }}
			>
				<!-- Layer Label -->
				<div class={layerLabel({ selected: selectedLayerId === layer.id })}>
					<GripVertical size={14} class="text-zinc-600 cursor-grab" />
					<div class="w-6 h-6 rounded {layer.color} flex items-center justify-center text-white text-xs font-bold">
						{layer.name.charAt(0).toUpperCase()}
					</div>
					<span class="flex-1 text-sm text-zinc-200 truncate">{layer.name}</span>
					<button
						class="p-1 text-zinc-500 hover:text-zinc-200 transition-colors"
						onclick={(e) => { e.stopPropagation(); onToggleMute?.(layer.id); }}
						aria-label={layer.muted ? 'Unmute' : 'Mute'}
					>
						{#if layer.muted}
							<VolumeX size={14} />
						{:else}
							<Volume2 size={14} />
						{/if}
					</button>
					<button
						class="p-1 text-zinc-500 hover:text-red-400 transition-colors"
						onclick={(e) => { e.stopPropagation(); onRemoveLayer?.(layer.id); }}
						aria-label="Remove layer"
					>
						<Trash2 size={14} />
					</button>
				</div>

				<!-- Timeline Track -->
				<div
					class="flex-1 relative overflow-visible"
					ondblclick={(e) => handleTrackDoubleClick(e, layer.id)}
				>
					<!-- Beat grid -->
					<div class="absolute inset-0 flex pointer-events-none">
						{#each Array(totalBeats) as _, i}
							<div
								class="flex-1 border-r {i % beatsPerBar === beatsPerBar - 1 ? 'border-zinc-700' : 'border-zinc-800/50'}"
							></div>
						{/each}
					</div>

					<!-- Events -->
					{#each layer.events as event (event.id)}
						{@const isHovered = hoveredEventId === event.id}
						{@const isSelected = selectedEventId === event.id}
						<div
							class="{eventBlock({ hovered: isHovered, selected: isSelected })} {layer.color}"
							style="left: {event.start * 100}%; width: {Math.max(event.duration * 100, 3)}%;"
							onmouseenter={() => (hoveredEventId = event.id)}
							onmouseleave={() => (hoveredEventId = null)}
							onclick={(e) => handleEventClick(e, layer.id, event.id)}
							onmousedown={(e) => handleEventMouseDown(e, layer.id, event, 'move')}
							role="button"
							tabindex="0"
						>
							<!-- Left resize handle -->
							<div
								class="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize opacity-0 group-hover:opacity-100 bg-white/20 rounded-l"
								onmousedown={(e) => { e.stopPropagation(); handleEventMouseDown(e, layer.id, event, 'resize-left'); }}
							></div>

							<!-- Event label -->
							{#if event.label}
								<span class="truncate px-2 flex-1 text-center pointer-events-none">{event.label}</span>
							{/if}

							<!-- Delete button - positioned outside with high z-index -->
							<button
								class="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-400 hover:scale-110 shadow-lg"
								style="z-index: 99;"
								onclick={(e) => handleDeleteEvent(e, layer.id, event.id)}
								aria-label="Delete event"
							>
								<X size={12} class="text-white" />
							</button>

							<!-- Right resize handle -->
							<div
								class="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize opacity-0 group-hover:opacity-100 bg-white/20 rounded-r"
								onmousedown={(e) => { e.stopPropagation(); handleEventMouseDown(e, layer.id, event, 'resize-right'); }}
							></div>
						</div>
					{/each}

					<!-- Drop zone indicator -->
					{#if dragOverLayerId === layer.id}
						<div class="absolute inset-0 flex items-center justify-center bg-violet-500/10 border-2 border-dashed border-violet-500 rounded pointer-events-none">
							<span class="text-sm text-violet-400 font-medium">Drop here</span>
						</div>
					{/if}
				</div>
			</div>
		{/each}

		<!-- Add Layer Button -->
		<button
			class="w-full flex items-center justify-center gap-2 py-3 text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 transition-colors border-t border-zinc-800"
			onclick={onAddLayer}
		>
			<Plus size={16} />
			Add Layer
		</button>

		<!-- Playhead -->
		<div
			class="absolute top-0 bottom-0 w-0.5 bg-violet-400 z-20 pointer-events-none transition-transform duration-75"
			style="left: calc(160px + (100% - 160px) * {playheadPosition});"
		>
			<div class="absolute -top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-violet-400 rotate-45"></div>
		</div>
	</div>

	<!-- Footer hint -->
	<div class="px-4 py-2 bg-zinc-900 border-t border-zinc-800 text-xs text-zinc-500 flex justify-between">
		<span>Double-click to add • Drag to move • Drag edges to resize</span>
		<span class="text-zinc-600">Del: delete • Ctrl+C: copy • Ctrl+D: duplicate • ←→: move</span>
	</div>
</div>

<!-- Click outside to close menu -->
{#if showMenu}
	<div class="fixed inset-0 z-40" onclick={() => (showMenu = false)}></div>
{/if}
