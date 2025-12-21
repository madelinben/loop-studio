<script module lang="ts">
import { defineMeta } from '@storybook/addon-svelte-csf';
import Label from '$lib/components/primitives/typography/Label.svelte';

const { Story } = defineMeta({
	title: 'Primitives/Typography/Label',
	component: Label,
	tags: ['autodocs'],
	argTypes: {
		size: {
			control: 'select',
			options: ['xs', 'sm', 'md', 'lg']
		},
		variant: {
			control: 'select',
			options: ['default', 'muted', 'accent']
		},
		required: { control: 'boolean' }
	}
});
</script>

<Story name="Default">
	<Label>Volume</Label>
</Story>

<Story name="Muted">
	<Label variant="muted">Optional setting</Label>
</Story>

<Story name="Accent">
	<Label variant="accent">Active control</Label>
</Story>

<Story name="Sizes">
	<div class="flex flex-col gap-2">
		<Label size="xs">Extra Small Label</Label>
		<Label size="sm">Small Label</Label>
		<Label size="md">Medium Label</Label>
		<Label size="lg">Large Label</Label>
	</div>
</Story>

<Story name="Required">
	<Label required>Pattern Name</Label>
</Story>

<Story name="With For Attribute">
	<div class="flex flex-col gap-1">
		<Label for="tempo-input">Tempo (BPM)</Label>
		<input id="tempo-input" type="number" value="120" class="bg-zinc-800 rounded px-3 py-2 text-white" />
	</div>
</Story>
