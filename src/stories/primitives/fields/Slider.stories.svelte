<script module lang="ts">
import { defineMeta } from '@storybook/addon-svelte-csf';
import Slider from '$lib/components/primitives/fields/Slider.svelte';

const { Story } = defineMeta({
	title: 'Primitives/Fields/Slider',
	component: Slider,
	tags: ['autodocs'],
	argTypes: {
		value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
		min: { control: 'number' },
		max: { control: 'number' },
		step: { control: 'number' },
		orientation: { control: 'select', options: ['horizontal', 'vertical'] },
		color: { control: 'select', options: ['violet', 'teal', 'amber', 'zinc'] },
		disabled: { control: 'boolean' },
		showValue: { control: 'boolean' }
	}
});
</script>

<script lang="ts">
let volume = $state(70);
let pan = $state(50);
let fader = $state(80);
</script>

<Story name="Default">
	{#snippet children()}
		<div class="p-8 bg-zinc-950">
			<div class="max-w-md">
				<Slider value={50} label="Volume" />
			</div>
		</div>
	{/snippet}
</Story>

<Story name="All Colors">
	{#snippet children()}
		<div class="p-8 bg-zinc-950 space-y-6">
			<div class="max-w-md">
				<Slider value={60} color="violet" label="Violet" />
			</div>
			<div class="max-w-md">
				<Slider value={60} color="teal" label="Teal" />
			</div>
			<div class="max-w-md">
				<Slider value={60} color="amber" label="Amber" />
			</div>
			<div class="max-w-md">
				<Slider value={60} color="zinc" label="Zinc" />
			</div>
		</div>
	{/snippet}
</Story>

<Story name="Interactive Horizontal">
	{#snippet children()}
		<div class="p-8 bg-zinc-950 space-y-6">
			<div class="max-w-md">
				<Slider
					value={volume}
					label="Master Volume"
					color="violet"
					onchange={(v) => (volume = v)}
				/>
			</div>
			<div class="max-w-md">
				<Slider
					value={pan}
					min={-50}
					max={50}
					label="Pan"
					color="teal"
					formatValue={(v) => (v > 0 ? `R${v}` : v < 0 ? `L${Math.abs(v)}` : 'C')}
					onchange={(v) => (pan = v)}
				/>
			</div>
		</div>
	{/snippet}
</Story>

<Story name="Vertical">
	{#snippet children()}
		<div class="p-8 bg-zinc-950 flex gap-8 justify-center h-64">
			<Slider
				value={fader}
				orientation="vertical"
				label="Ch 1"
				color="violet"
				onchange={(v) => (fader = v)}
			/>
			<Slider value={60} orientation="vertical" label="Ch 2" color="teal" />
			<Slider value={80} orientation="vertical" label="Ch 3" color="amber" />
			<Slider value={45} orientation="vertical" label="Ch 4" color="zinc" />
		</div>
	{/snippet}
</Story>

<Story name="Disabled">
	{#snippet children()}
		<div class="p-8 bg-zinc-950">
			<div class="max-w-md">
				<Slider value={50} label="Disabled" disabled />
			</div>
		</div>
	{/snippet}
</Story>

<Story name="Custom Range">
	{#snippet children()}
		<div class="p-8 bg-zinc-950">
			<div class="max-w-md">
				<Slider
					value={120}
					min={60}
					max={200}
					step={1}
					label="BPM"
					formatValue={(v) => `${v} BPM`}
				/>
			</div>
		</div>
	{/snippet}
</Story>

<Story name="No Label">
	{#snippet children()}
		<div class="p-8 bg-zinc-950">
			<div class="max-w-md">
				<Slider value={75} showValue={false} />
			</div>
		</div>
	{/snippet}
</Story>
