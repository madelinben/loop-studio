<script module lang="ts">
import { defineMeta } from '@storybook/addon-svelte-csf';
import Spinner from '$lib/components/primitives/feedback/Spinner.svelte';

const { Story } = defineMeta({
	title: 'Primitives/Feedback/Spinner',
	component: Spinner,
	tags: ['autodocs'],
	argTypes: {
		size: {
			control: 'select',
			options: ['sm', 'md', 'lg']
		},
		variant: {
			control: 'select',
			options: ['default', 'primary', 'light']
		}
	}
});
</script>

<Story name="Default">
	<Spinner />
</Story>

<Story name="Primary">
	<Spinner variant="primary" />
</Story>

<Story name="Light">
	<div class="bg-zinc-800 p-4 rounded">
		<Spinner variant="light" />
	</div>
</Story>

<Story name="Sizes">
	<div class="flex items-center gap-4">
		<Spinner size="sm" />
		<Spinner size="md" />
		<Spinner size="lg" />
	</div>
</Story>

<Story name="With Label">
	<div class="flex items-center gap-2">
		<Spinner size="sm" label="Loading audio samples..." />
		<span class="text-zinc-400 text-sm">Loading samples...</span>
	</div>
</Story>
