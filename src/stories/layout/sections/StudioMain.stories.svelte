<script module lang="ts">
import { defineMeta } from '@storybook/addon-svelte-csf';
import StudioMain from '$lib/components/layout/sections/StudioMain.svelte';

const { Story } = defineMeta({
	title: 'Layout/Sections/StudioMain',
	component: StudioMain,
	tags: ['autodocs'],
	argTypes: {
		isPlaying: { control: 'boolean' },
		isAudioReady: { control: 'boolean' },
		tempo: { control: { type: 'range', min: 40, max: 200, step: 1 } }
	}
});
</script>

<Story name="Default (Ready)">
	<div class="h-[500px] bg-zinc-950">
		<StudioMain isAudioReady={true} />
	</div>
</Story>

<Story name="Playing">
	<div class="h-[500px] bg-zinc-950">
		<StudioMain isAudioReady={true} isPlaying={true} />
	</div>
</Story>

<Story name="Not Ready">
	<div class="h-[500px] bg-zinc-950">
		<StudioMain isAudioReady={false} />
	</div>
</Story>

<Story name="With Error">
	<div class="h-[500px] bg-zinc-950">
		<StudioMain
			isAudioReady={true}
			code="note(c3)"
			error="SyntaxError: Unexpected identifier 'c3'"
		/>
	</div>
</Story>

<Story name="Complex Pattern">
	<div class="h-[600px] bg-zinc-950">
		<StudioMain
			isAudioReady={true}
			tempo={140}
			code={`// Drum and bass pattern
stack(
  s("bd*2 ~ bd:2 ~"),
  s("~ hh*4").gain(0.5),
  s("~ ~ ~ sd").room(0.3)
)
.cpm(140/4)
.delay(0.2)`}
		/>
	</div>
</Story>

<Story name="Mobile View">
	<div class="h-[400px] w-80 bg-zinc-950">
		<StudioMain isAudioReady={true} />
	</div>
</Story>
