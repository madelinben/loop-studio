<script module lang="ts">
import { defineMeta } from '@storybook/addon-svelte-csf';
import PlayButton from '$lib/components/primitives/buttons/PlayButton.svelte';

const { Story } = defineMeta({
	title: 'Primitives/Buttons/PlayButton',
	component: PlayButton,
	tags: ['autodocs'],
	argTypes: {
		isPlaying: { control: 'boolean' },
		size: {
			control: 'select',
			options: ['sm', 'md', 'lg']
		},
		disabled: { control: 'boolean' }
	}
});
</script>

<Story name="Play State">
	<PlayButton isPlaying={false} />
</Story>

<Story name="Stop State">
	<PlayButton isPlaying={true} />
</Story>

<Story name="Sizes">
	<div class="flex items-center gap-4">
		<PlayButton size="sm" />
		<PlayButton size="md" />
		<PlayButton size="lg" />
	</div>
</Story>

<Story name="Sizes Playing">
	<div class="flex items-center gap-4">
		<PlayButton size="sm" isPlaying />
		<PlayButton size="md" isPlaying />
		<PlayButton size="lg" isPlaying />
	</div>
</Story>

<Story name="Disabled">
	<div class="flex items-center gap-4">
		<PlayButton disabled />
		<PlayButton disabled isPlaying />
	</div>
</Story>

<Story name="Interactive">
	<PlayButton
		isPlaying={false}
		onclick={() => {
			// Toggle would happen here
		}}
	/>
</Story>
