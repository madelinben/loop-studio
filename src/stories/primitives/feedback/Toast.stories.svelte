<script module lang="ts">
import { defineMeta } from '@storybook/addon-svelte-csf';
import Toast from '$lib/components/primitives/feedback/Toast.svelte';

const { Story } = defineMeta({
	title: 'Primitives/Feedback/Toast',
	component: Toast,
	tags: ['autodocs'],
	argTypes: {
		type: {
			control: 'select',
			options: ['info', 'success', 'warning', 'error']
		},
		dismissible: { control: 'boolean' }
	}
});
</script>

<Story name="Info">
	<Toast type="info">Click anywhere to enable audio playback.</Toast>
</Story>

<Story name="Success">
	<Toast type="success">Pattern loaded successfully!</Toast>
</Story>

<Story name="Warning">
	<Toast type="warning">This pattern may cause performance issues on mobile devices.</Toast>
</Story>

<Story name="Error">
	<Toast type="error">
		<strong>Syntax Error:</strong> Unexpected token at line 3
	</Toast>
</Story>

<Story name="Not Dismissible">
	<Toast type="info" dismissible={false}>
		This message cannot be dismissed.
	</Toast>
</Story>

<Story name="All Types">
	<div class="flex flex-col gap-3 max-w-md">
		<Toast type="info">Information message</Toast>
		<Toast type="success">Success message</Toast>
		<Toast type="warning">Warning message</Toast>
		<Toast type="error">Error message</Toast>
	</div>
</Story>
