<script module lang="ts">
import { defineMeta } from '@storybook/addon-svelte-csf';
import Knob from '$lib/components/primitives/fields/Knob.svelte';

const { Story } = defineMeta({
	title: 'Primitives/Fields/Knob',
	component: Knob,
	tags: ['autodocs'],
	argTypes: {
		value: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
		min: { control: 'number' },
		max: { control: 'number' },
		step: { control: 'number' },
		size: { control: 'select', options: ['sm', 'md', 'lg'] },
		color: { control: 'select', options: ['violet', 'teal', 'amber', 'zinc'] },
		disabled: { control: 'boolean' },
		showValue: { control: 'boolean' }
	}
});
</script>

<script lang="ts">
let volume = $state(0.7);
let tempo = $state(120);
let filter = $state(0.5);
</script>

<Story name="Default">
	{#snippet children()}
		<div class="p-8 bg-zinc-950 flex justify-center">
			<Knob value={0.5} label="Volume" />
		</div>
	{/snippet}
</Story>

<Story name="All Sizes">
	{#snippet children()}
		<div class="p-8 bg-zinc-950 flex items-end gap-8 justify-center">
			<Knob value={0.3} size="sm" label="Small" />
			<Knob value={0.5} size="md" label="Medium" />
			<Knob value={0.7} size="lg" label="Large" />
		</div>
	{/snippet}
</Story>

<Story name="All Colors">
	{#snippet children()}
		<div class="p-8 bg-zinc-950 flex items-end gap-8 justify-center">
			<Knob value={0.6} color="violet" label="Violet" />
			<Knob value={0.6} color="teal" label="Teal" />
			<Knob value={0.6} color="amber" label="Amber" />
			<Knob value={0.6} color="zinc" label="Zinc" />
		</div>
	{/snippet}
</Story>

<Story name="Interactive">
	{#snippet children()}
		<div class="p-8 bg-zinc-950 flex items-end gap-8 justify-center">
			<Knob
				value={volume}
				label="Volume"
				color="violet"
				onchange={(v) => (volume = v)}
			/>
			<Knob
				value={tempo}
				min={60}
				max={200}
				step={1}
				label="BPM"
				color="teal"
				formatValue={(v) => v.toFixed(0)}
				onchange={(v) => (tempo = v)}
			/>
			<Knob
				value={filter}
				label="Filter"
				color="amber"
				onchange={(v) => (filter = v)}
			/>
		</div>
	{/snippet}
</Story>

<Story name="Disabled">
	{#snippet children()}
		<div class="p-8 bg-zinc-950 flex justify-center">
			<Knob value={0.5} label="Disabled" disabled />
		</div>
	{/snippet}
</Story>

<Story name="No Value Display">
	{#snippet children()}
		<div class="p-8 bg-zinc-950 flex justify-center">
			<Knob value={0.5} label="Pan" showValue={false} />
		</div>
	{/snippet}
</Story>

<Story name="Custom Range">
	{#snippet children()}
		<div class="p-8 bg-zinc-950 flex justify-center">
			<Knob
				value={440}
				min={20}
				max={2000}
				step={10}
				label="Frequency"
				formatValue={(v) => `${v}Hz`}
			/>
		</div>
	{/snippet}
</Story>
