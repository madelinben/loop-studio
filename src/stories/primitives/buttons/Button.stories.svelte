<script module lang="ts">
import { defineMeta } from '@storybook/addon-svelte-csf';
import Button from '$lib/components/primitives/buttons/Button.svelte';

const { Story } = defineMeta({
	title: 'Primitives/Buttons/Button',
	component: Button,
	tags: ['autodocs'],
	argTypes: {
		variant: {
			control: 'select',
			options: ['primary', 'secondary', 'ghost', 'danger']
		},
		size: {
			control: 'select',
			options: ['sm', 'md', 'lg']
		},
		disabled: { control: 'boolean' },
		fullWidth: { control: 'boolean' }
	}
});
</script>

<Story name="Primary">
	<Button variant="primary">Primary Button</Button>
</Story>

<Story name="Secondary">
	<Button variant="secondary">Secondary Button</Button>
</Story>

<Story name="Ghost">
	<Button variant="ghost">Ghost Button</Button>
</Story>

<Story name="Danger">
	<Button variant="danger">Danger Button</Button>
</Story>

<Story name="Sizes">
	<div class="flex items-center gap-4">
		<Button size="sm">Small</Button>
		<Button size="md">Medium</Button>
		<Button size="lg">Large</Button>
	</div>
</Story>

<Story name="Disabled">
	<Button disabled>Disabled Button</Button>
</Story>

<Story name="Full Width">
	<div class="w-64">
		<Button fullWidth>Full Width Button</Button>
	</div>
</Story>
