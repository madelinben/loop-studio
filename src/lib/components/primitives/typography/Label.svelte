<script lang="ts">
import type { Snippet } from 'svelte';
import { tv } from 'tailwind-variants';

interface Props {
	/** Label size */
	size?: 'xs' | 'sm' | 'md' | 'lg';
	/** Text color variant */
	variant?: 'default' | 'muted' | 'accent';
	/** HTML for attribute */
	for?: string;
	/** Whether the label is for a required field */
	required?: boolean;
	/** Label content */
	children: Snippet;
}

let {
	size = 'sm',
	variant = 'default',
	for: htmlFor,
	required = false,
	children
}: Props = $props();

const label = tv({
	base: 'font-medium',
	variants: {
		size: {
			xs: 'text-xs',
			sm: 'text-sm',
			md: 'text-base',
			lg: 'text-lg'
		},
		variant: {
			default: 'text-zinc-200',
			muted: 'text-zinc-400',
			accent: 'text-violet-400'
		}
	},
	defaultVariants: {
		size: 'sm',
		variant: 'default'
	}
});
</script>

<label for={htmlFor} class={label({ size, variant })}>
	{@render children()}
	{#if required}
		<span class="text-red-400 ml-0.5">*</span>
	{/if}
</label>
