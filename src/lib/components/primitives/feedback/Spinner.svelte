<script lang="ts">
import { Loader2 } from 'lucide-svelte';
import { tv } from 'tailwind-variants';

interface Props {
	/** Spinner size */
	size?: 'sm' | 'md' | 'lg';
	/** Color variant */
	variant?: 'default' | 'primary' | 'light';
	/** Accessible label */
	label?: string;
}

let { size = 'md', variant = 'default', label = 'Loading...' }: Props = $props();

const spinner = tv({
	base: 'animate-spin',
	variants: {
		variant: {
			default: 'text-zinc-400',
			primary: 'text-violet-500',
			light: 'text-white'
		}
	},
	defaultVariants: {
		variant: 'default'
	}
});

const iconSize = {
	sm: 16,
	md: 24,
	lg: 32
};
</script>

<div role="status" aria-label={label} class="inline-flex">
	<Loader2 size={iconSize[size]} class={spinner({ variant })} />
	<span class="sr-only">{label}</span>
</div>
