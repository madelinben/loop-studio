<script module lang="ts">
import { defineMeta } from '@storybook/addon-svelte-csf';
import AudioVisualizer from '$lib/components/audio/visualizer/AudioVisualizer.svelte';

const { Story } = defineMeta({
	title: 'Audio/Visualizer/AudioVisualizer',
	component: AudioVisualizer,
	tags: ['autodocs'],
	argTypes: {
		isPlaying: { control: 'boolean' },
		style: {
			control: 'select',
			options: ['bars', 'wave', 'circular', 'particles']
		},
		primaryColor: { control: 'color' },
		secondaryColor: { control: 'color' },
		sensitivity: { control: { type: 'range', min: 0, max: 1, step: 0.1 } }
	}
});
</script>

<Story name="Bars (Default)">
	{#snippet children()}
		<div class="p-4 bg-zinc-950">
			<AudioVisualizer isPlaying style="bars" />
		</div>
	{/snippet}
</Story>

<Story name="Bars (Idle)">
	{#snippet children()}
		<div class="p-4 bg-zinc-950">
			<AudioVisualizer isPlaying={false} style="bars" />
		</div>
	{/snippet}
</Story>

<Story name="Wave">
	{#snippet children()}
		<div class="p-4 bg-zinc-950">
			<AudioVisualizer isPlaying style="wave" />
		</div>
	{/snippet}
</Story>

<Story name="Circular">
	{#snippet children()}
		<div class="p-4 bg-zinc-950">
			<AudioVisualizer isPlaying style="circular" />
		</div>
	{/snippet}
</Story>

<Story name="Particles">
	{#snippet children()}
		<div class="p-4 bg-zinc-950">
			<AudioVisualizer isPlaying style="particles" />
		</div>
	{/snippet}
</Story>

<Story name="Custom Colors">
	{#snippet children()}
		<div class="p-4 bg-zinc-950">
			<AudioVisualizer
				isPlaying
				style="bars"
				primaryColor="#F97316"
				secondaryColor="#06B6D4"
			/>
		</div>
	{/snippet}
</Story>

<Story name="High Sensitivity">
	{#snippet children()}
		<div class="p-4 bg-zinc-950">
			<AudioVisualizer isPlaying style="bars" sensitivity={1} />
		</div>
	{/snippet}
</Story>
