<script module lang="ts">
import { defineMeta } from '@storybook/addon-svelte-csf';
import Timeline from '$lib/components/audio/timeline/Timeline.svelte';

const { Story } = defineMeta({
	title: 'Audio/Timeline/Timeline',
	component: Timeline,
	tags: ['autodocs'],
	argTypes: {
		isPlaying: { control: 'boolean' },
		playheadPosition: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
		duration: { control: { type: 'number', min: 1, max: 60 } },
		beatsPerBar: { control: { type: 'number', min: 2, max: 8 } },
		bars: { control: { type: 'number', min: 1, max: 16 } }
	}
});
</script>

<script lang="ts">
// Demo events for timeline
const demoEvents = [
	{ start: 0, duration: 0.125, track: 0, label: 'C3' },
	{ start: 0.125, duration: 0.125, track: 1, label: 'E3' },
	{ start: 0.25, duration: 0.125, track: 0, label: 'G3' },
	{ start: 0.375, duration: 0.125, track: 2, label: 'C4' },
	{ start: 0.5, duration: 0.25, track: 0, label: 'bd' },
	{ start: 0.75, duration: 0.125, track: 1, label: 'sd' }
];

let position = $state(0.25);
</script>

<Story name="Default">
	{#snippet children()}
		<div class="p-4 bg-zinc-950">
			<Timeline playheadPosition={0.25} events={demoEvents} />
		</div>
	{/snippet}
</Story>

<Story name="Playing">
	{#snippet children()}
		<div class="p-4 bg-zinc-950">
			<Timeline isPlaying playheadPosition={0.5} events={demoEvents} />
		</div>
	{/snippet}
</Story>

<Story name="Empty">
	{#snippet children()}
		<div class="p-4 bg-zinc-950">
			<Timeline playheadPosition={0} events={[]} />
		</div>
	{/snippet}
</Story>

<Story name="Interactive">
	{#snippet children()}
		<div class="p-4 bg-zinc-950 space-y-4">
			<Timeline
				playheadPosition={position}
				events={demoEvents}
				onSeek={(pos) => (position = pos)}
			/>
			<p class="text-sm text-zinc-400">Click on the timeline to seek. Position: {position.toFixed(2)}</p>
		</div>
	{/snippet}
</Story>

<Story name="Many Events">
	{#snippet children()}
		<div class="p-4 bg-zinc-950">
			<Timeline
				playheadPosition={0.1}
				bars={8}
				events={[
					// Generate many events across 8 bars
					...Array.from({ length: 32 }, (_, i) => ({
						start: i / 32,
						duration: 0.03,
						track: i % 4,
						label: ['C', 'D', 'E', 'F', 'G', 'A', 'B'][i % 7] + '3'
					}))
				]}
			/>
		</div>
	{/snippet}
</Story>
