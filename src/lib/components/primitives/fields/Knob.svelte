<script lang="ts">
import { tv } from 'tailwind-variants';

interface Props {
	/** Current value (0-1) */
	value?: number;
	/** Minimum value */
	min?: number;
	/** Maximum value */
	max?: number;
	/** Step increment */
	step?: number;
	/** Knob size */
	size?: 'sm' | 'md' | 'lg';
	/** Knob color */
	color?: 'violet' | 'teal' | 'amber' | 'zinc';
	/** Whether the knob is disabled */
	disabled?: boolean;
	/** Label for the knob */
	label?: string;
	/** Show value display */
	showValue?: boolean;
	/** Value format function */
	formatValue?: (value: number) => string;
	/** Change callback */
	onchange?: (value: number) => void;
}

let {
	value = 0.5,
	min = 0,
	max = 1,
	step = 0.01,
	size = 'md',
	color = 'violet',
	disabled = false,
	label,
	showValue = true,
	formatValue = (v) => (v * 100).toFixed(0),
	onchange
}: Props = $props();

let isDragging = $state(false);
let startY = 0;
let startValue = 0;

// Convert value to angle (0-270 degrees, starting from 135)
const rotation = $derived(((value - min) / (max - min)) * 270);

function handleMouseDown(e: MouseEvent) {
	if (disabled) return;
	isDragging = true;
	startY = e.clientY;
	startValue = value;
	window.addEventListener('mousemove', handleMouseMove);
	window.addEventListener('mouseup', handleMouseUp);
}

function handleMouseMove(e: MouseEvent) {
	if (!isDragging) return;
	const deltaY = startY - e.clientY;
	const range = max - min;
	const sensitivity = range / 100; // 100px for full range
	let newValue = startValue + deltaY * sensitivity;
	newValue = Math.max(min, Math.min(max, newValue));
	newValue = Math.round(newValue / step) * step;
	if (newValue !== value && onchange) {
		onchange(newValue);
	}
}

function handleMouseUp() {
	isDragging = false;
	window.removeEventListener('mousemove', handleMouseMove);
	window.removeEventListener('mouseup', handleMouseUp);
}

function handleTouchStart(e: TouchEvent) {
	if (disabled) return;
	isDragging = true;
	startY = e.touches[0].clientY;
	startValue = value;
}

function handleTouchMove(e: TouchEvent) {
	if (!isDragging) return;
	e.preventDefault();
	const deltaY = startY - e.touches[0].clientY;
	const range = max - min;
	const sensitivity = range / 100;
	let newValue = startValue + deltaY * sensitivity;
	newValue = Math.max(min, Math.min(max, newValue));
	newValue = Math.round(newValue / step) * step;
	if (newValue !== value && onchange) {
		onchange(newValue);
	}
}

function handleTouchEnd() {
	isDragging = false;
}

function handleWheel(e: WheelEvent) {
	if (disabled) return;
	e.preventDefault();
	const delta = e.deltaY > 0 ? -step : step;
	let newValue = Math.max(min, Math.min(max, value + delta));
	if (onchange) {
		onchange(newValue);
	}
}

const knobContainer = tv({
	base: 'flex flex-col items-center gap-2 select-none',
	variants: {
		disabled: {
			true: 'opacity-50 cursor-not-allowed',
			false: 'cursor-grab active:cursor-grabbing'
		}
	}
});

const knobSizes = {
	sm: { outer: 48, inner: 36, stroke: 4 },
	md: { outer: 64, inner: 48, stroke: 5 },
	lg: { outer: 80, inner: 60, stroke: 6 }
};

const colors = {
	violet: { track: '#3F3F46', fill: '#8B5CF6', glow: '#8B5CF6' },
	teal: { track: '#3F3F46', fill: '#2DD4BF', glow: '#2DD4BF' },
	amber: { track: '#3F3F46', fill: '#F59E0B', glow: '#F59E0B' },
	zinc: { track: '#27272A', fill: '#A1A1AA', glow: '#A1A1AA' }
};

const sizeConfig = $derived(knobSizes[size]);
const colorConfig = $derived(colors[color]);
</script>

<div
	class={knobContainer({ disabled })}
	onmousedown={handleMouseDown}
	ontouchstart={handleTouchStart}
	ontouchmove={handleTouchMove}
	ontouchend={handleTouchEnd}
	onwheel={handleWheel}
	role="slider"
	aria-valuemin={min}
	aria-valuemax={max}
	aria-valuenow={value}
	aria-label={label}
	tabindex={disabled ? -1 : 0}
>
	{#if label}
		<span class="text-xs text-zinc-400 font-medium uppercase tracking-wide">{label}</span>
	{/if}

	<svg
		width={sizeConfig.outer}
		height={sizeConfig.outer}
		viewBox="0 0 100 100"
		class="transition-transform"
		class:scale-105={isDragging}
	>
		<!-- Background circle -->
		<circle
			cx="50"
			cy="50"
			r="40"
			fill="#18181B"
			stroke="#27272A"
			stroke-width="2"
		/>

		<!-- Track arc (background) -->
		<path
			d="M 20.7 79.3 A 40 40 0 1 1 79.3 79.3"
			fill="none"
			stroke={colorConfig.track}
			stroke-width={sizeConfig.stroke}
			stroke-linecap="round"
		/>

		<!-- Value arc -->
		<path
			d="M 20.7 79.3 A 40 40 0 1 1 79.3 79.3"
			fill="none"
			stroke={colorConfig.fill}
			stroke-width={sizeConfig.stroke}
			stroke-linecap="round"
			stroke-dasharray="251.2"
			stroke-dashoffset={251.2 - (rotation / 270) * 251.2}
			style="filter: drop-shadow(0 0 4px {colorConfig.glow}40);"
		/>

		<!-- Center knob -->
		<circle
			cx="50"
			cy="50"
			r={sizeConfig.inner / 2}
			fill="#27272A"
			stroke="#3F3F46"
			stroke-width="1"
		/>

		<!-- Indicator line -->
		<line
			x1="50"
			y1="50"
			x2="50"
			y2="28"
			stroke={colorConfig.fill}
			stroke-width="3"
			stroke-linecap="round"
			transform="rotate({135 + rotation} 50 50)"
			style="filter: drop-shadow(0 0 3px {colorConfig.glow});"
		/>

		<!-- Center dot -->
		<circle cx="50" cy="50" r="4" fill={colorConfig.fill} />
	</svg>

	{#if showValue}
		<span class="text-sm font-mono text-zinc-200 tabular-nums">
			{formatValue(value)}
		</span>
	{/if}
</div>
