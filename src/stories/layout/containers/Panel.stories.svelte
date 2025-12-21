<script module lang="ts">
import { defineMeta } from '@storybook/addon-svelte-csf';
import Panel from '$lib/components/layout/containers/Panel.svelte';

const { Story } = defineMeta({
	title: 'Layout/Containers/Panel',
	component: Panel,
	tags: ['autodocs'],
	argTypes: {
		variant: {
			control: 'select',
			options: ['default', 'elevated', 'bordered']
		},
		padding: {
			control: 'select',
			options: ['none', 'sm', 'md', 'lg']
		},
		fullHeight: { control: 'boolean' }
	}
});
</script>

<Story name="Default">
	<Panel>
		<p class="text-zinc-300">Default panel with medium padding</p>
	</Panel>
</Story>

<Story name="Elevated">
	<Panel variant="elevated">
		<p class="text-zinc-300">Elevated panel with shadow</p>
	</Panel>
</Story>

<Story name="Bordered">
	<Panel variant="bordered">
		<p class="text-zinc-300">Bordered panel</p>
	</Panel>
</Story>

<Story name="Padding Sizes">
	<div class="flex flex-col gap-4">
		<Panel padding="none">
			<div class="bg-violet-600/20 p-2">No padding</div>
		</Panel>
		<Panel padding="sm">
			<div class="bg-violet-600/20">Small padding</div>
		</Panel>
		<Panel padding="md">
			<div class="bg-violet-600/20">Medium padding</div>
		</Panel>
		<Panel padding="lg">
			<div class="bg-violet-600/20">Large padding</div>
		</Panel>
	</div>
</Story>

<Story name="Full Height">
	<div class="h-64">
		<Panel fullHeight variant="bordered">
			<p class="text-zinc-300">Full height panel</p>
		</Panel>
	</div>
</Story>

<Story name="Nested Panels">
	<Panel variant="bordered" padding="lg">
		<h3 class="text-lg font-semibold text-zinc-100 mb-4">Outer Panel</h3>
		<Panel variant="elevated">
			<p class="text-zinc-300">Nested elevated panel</p>
		</Panel>
	</Panel>
</Story>
