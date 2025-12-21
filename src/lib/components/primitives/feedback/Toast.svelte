<script lang="ts">
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-svelte';
import type { Snippet } from 'svelte';
import { tv } from 'tailwind-variants';

interface Props {
	/** Toast type */
	type?: 'info' | 'success' | 'warning' | 'error';
	/** Whether the toast can be dismissed */
	dismissible?: boolean;
	/** Callback when dismissed */
	ondismiss?: () => void;
	/** Toast content */
	children: Snippet;
}

let { type = 'info', dismissible = true, ondismiss, children }: Props = $props();

const toast = tv({
	base: 'flex items-start gap-3 px-4 py-3 rounded-lg border backdrop-blur-sm',
	variants: {
		type: {
			info: 'bg-blue-900/80 border-blue-700 text-blue-100',
			success: 'bg-green-900/80 border-green-700 text-green-100',
			warning: 'bg-amber-900/80 border-amber-700 text-amber-100',
			error: 'bg-red-900/80 border-red-700 text-red-100'
		}
	},
	defaultVariants: {
		type: 'info'
	}
});

const icons = {
	info: Info,
	success: CheckCircle2,
	warning: AlertTriangle,
	error: AlertCircle
};

const Icon = $derived(icons[type]);
</script>

<div role="alert" class={toast({ type })}>
	<Icon size={20} class="flex-shrink-0 mt-0.5" />

	<div class="flex-1 text-sm">
		{@render children()}
	</div>

	{#if dismissible}
		<button
			type="button"
			onclick={ondismiss}
			class="flex-shrink-0 opacity-70 hover:opacity-100 transition-opacity"
			aria-label="Dismiss"
		>
			<X size={20} />
		</button>
	{/if}
</div>
