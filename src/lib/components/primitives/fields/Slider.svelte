<script lang="ts">
import { tv } from 'tailwind-variants';

interface Props {
	/** Current value */
	value?: number;
	/** Minimum value */
	min?: number;
	/** Maximum value */
	max?: number;
	/** Step increment */
	step?: number;
	/** Slider orientation */
	orientation?: 'horizontal' | 'vertical';
	/** Slider color */
	color?: 'violet' | 'teal' | 'amber' | 'zinc';
	/** Whether the slider is disabled */
	disabled?: boolean;
	/** Label for the slider */
	label?: string;
	/** Show value display */
	showValue?: boolean;
	/** Value format function */
	formatValue?: (value: number) => string;
	/** Change callback */
	onchange?: (value: number) => void;
}

let {
	value = 50,
	min = 0,
	max = 100,
	step = 1,
	orientation = 'horizontal',
	color = 'violet',
	disabled = false,
	label,
	showValue = true,
	formatValue = (v) => v.toFixed(0),
	onchange
}: Props = $props();

let trackRef: HTMLDivElement;
let isDragging = $state(false);

const percentage = $derived(((value - min) / (max - min)) * 100);

function updateValue(clientX: number, clientY: number) {
	if (!trackRef) return;
	const rect = trackRef.getBoundingClientRect();
	let ratio: number;

	if (orientation === 'horizontal') {
		ratio = (clientX - rect.left) / rect.width;
	} else {
		ratio = 1 - (clientY - rect.top) / rect.height;
	}

	ratio = Math.max(0, Math.min(1, ratio));
	let newValue = min + ratio * (max - min);
	newValue = Math.round(newValue / step) * step;
	newValue = Math.max(min, Math.min(max, newValue));

	if (newValue !== value && onchange) {
		onchange(newValue);
	}
}

function handleMouseDown(e: MouseEvent) {
	if (disabled) return;
	isDragging = true;
	updateValue(e.clientX, e.clientY);
	window.addEventListener('mousemove', handleMouseMove);
	window.addEventListener('mouseup', handleMouseUp);
}

function handleMouseMove(e: MouseEvent) {
	if (!isDragging) return;
	updateValue(e.clientX, e.clientY);
}

function handleMouseUp() {
	isDragging = false;
	window.removeEventListener('mousemove', handleMouseMove);
	window.removeEventListener('mouseup', handleMouseUp);
}

function handleTouchStart(e: TouchEvent) {
	if (disabled) return;
	isDragging = true;
	const touch = e.touches[0];
	updateValue(touch.clientX, touch.clientY);
}

function handleTouchMove(e: TouchEvent) {
	if (!isDragging) return;
	e.preventDefault();
	const touch = e.touches[0];
	updateValue(touch.clientX, touch.clientY);
}

function handleTouchEnd() {
	isDragging = false;
}

const container = tv({
	base: 'flex gap-3 select-none',
	variants: {
		orientation: {
			horizontal: 'flex-col w-full',
			vertical: 'flex-row items-center h-full'
		},
		disabled: {
			true: 'opacity-50 cursor-not-allowed',
			false: ''
		}
	}
});

const track = tv({
	base: 'relative bg-zinc-800 rounded-full cursor-pointer',
	variants: {
		orientation: {
			horizontal: 'w-full h-2',
			vertical: 'w-2 h-full min-h-[120px]'
		},
		disabled: {
			true: 'pointer-events-none',
			false: ''
		}
	}
});

const colors = {
	violet: 'bg-violet-500',
	teal: 'bg-teal-400',
	amber: 'bg-amber-500',
	zinc: 'bg-zinc-400'
};

const glowColors = {
	violet: 'shadow-violet-500/50',
	teal: 'shadow-teal-400/50',
	amber: 'shadow-amber-500/50',
	zinc: 'shadow-zinc-400/50'
};
</script>

<div class={container({ orientation, disabled })}>
	{#if label}
		<div class="flex justify-between items-center">
			<span class="text-xs text-zinc-400 font-medium uppercase tracking-wide">{label}</span>
			{#if showValue && orientation === 'horizontal'}
				<span class="text-sm font-mono text-zinc-200 tabular-nums">{formatValue(value)}</span>
			{/if}
		</div>
	{/if}

	<div
		bind:this={trackRef}
		class={track({ orientation, disabled })}
		onmousedown={handleMouseDown}
		ontouchstart={handleTouchStart}
		ontouchmove={handleTouchMove}
		ontouchend={handleTouchEnd}
		role="slider"
		aria-valuemin={min}
		aria-valuemax={max}
		aria-valuenow={value}
		aria-label={label}
		aria-orientation={orientation}
		tabindex={disabled ? -1 : 0}
	>
		<!-- Filled portion -->
		{#if orientation === 'horizontal'}
			<div
				class="absolute left-0 top-0 h-full rounded-full {colors[color]}"
				style="width: {percentage}%"
			></div>
		{:else}
			<div
				class="absolute left-0 bottom-0 w-full rounded-full {colors[color]}"
				style="height: {percentage}%"
			></div>
		{/if}

		<!-- Thumb -->
		<div
			class="absolute w-5 h-5 rounded-full bg-white border-2 border-zinc-700 -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-110 shadow-lg {glowColors[color]}"
			class:scale-110={isDragging}
			style={orientation === 'horizontal'
				? `left: ${percentage}%; top: 50%;`
				: `left: 50%; bottom: ${percentage}%; transform: translate(-50%, 50%);`}
		></div>
	</div>

	{#if showValue && orientation === 'vertical'}
		<span class="text-sm font-mono text-zinc-200 tabular-nums text-center min-w-[40px]">
			{formatValue(value)}
		</span>
	{/if}
</div>
