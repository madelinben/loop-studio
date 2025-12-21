<script module lang="ts">
import { defineMeta } from '@storybook/addon-svelte-csf';
import TransportBar from '$lib/components/audio/controls/TransportBar.svelte';

const { Story } = defineMeta({
	title: 'Audio/Controls/TransportBar',
	component: TransportBar,
	tags: ['autodocs'],
	argTypes: {
		isPlaying: { control: 'boolean' },
		isReady: { control: 'boolean' },
		tempo: { control: { type: 'range', min: 40, max: 200, step: 1 } }
	}
});
</script>

<Story name="Default (Ready)">
	<TransportBar isReady={true} />
</Story>

<Story name="Playing">
	<TransportBar isReady={true} isPlaying={true} />
</Story>

<Story name="Not Ready">
	<TransportBar isReady={false} />
</Story>

<Story name="Custom Tempo">
	<TransportBar isReady={true} tempo={140} />
</Story>

<Story name="Full Width">
	<div class="w-full max-w-2xl">
		<TransportBar isReady={true} tempo={120} />
	</div>
</Story>

<Story name="Mobile Width">
	<div class="w-80">
		<TransportBar isReady={true} isPlaying={true} tempo={128} />
	</div>
</Story>
