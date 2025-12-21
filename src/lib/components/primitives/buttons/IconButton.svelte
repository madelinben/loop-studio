<script lang="ts">
import type { Snippet } from 'svelte';
import { tv } from 'tailwind-variants';

interface Props {
	/** Button variant */
	variant?: 'primary' | 'secondary' | 'ghost';
	/** Button size */
	size?: 'sm' | 'md' | 'lg';
	/** Disabled state */
	disabled?: boolean;
	/** Accessible label */
	label: string;
	/** Click handler */
	onclick?: (e: MouseEvent) => void;
	/** Icon content */
	children: Snippet;
}

let {
	variant = 'ghost',
	size = 'md',
	disabled = false,
	label,
	onclick,
	children
}: Props = $props();

const iconButton = tv({
	base: 'inline-flex items-center justify-center rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed',
	variants: {
		variant: {
			primary:
				'bg-violet-600 text-white hover:bg-violet-700 focus:ring-violet-500 active:bg-violet-800',
			secondary:
				'bg-zinc-700 text-zinc-100 hover:bg-zinc-600 focus:ring-zinc-500 active:bg-zinc-800',
			ghost: 'bg-transparent text-zinc-300 hover:bg-zinc-800 focus:ring-zinc-600 active:bg-zinc-700'
		},
		size: {
			sm: 'w-8 h-8 min-w-[32px] min-h-[32px] [&>svg]:w-4 [&>svg]:h-4',
			md: 'w-11 h-11 min-w-[44px] min-h-[44px] [&>svg]:w-5 [&>svg]:h-5',
			lg: 'w-14 h-14 min-w-[56px] min-h-[56px] [&>svg]:w-6 [&>svg]:h-6'
		}
	},
	defaultVariants: {
		variant: 'ghost',
		size: 'md'
	}
});
</script>

<button
	type="button"
	{disabled}
	{onclick}
	aria-label={label}
	class={iconButton({ variant, size })}
>
	{@render children()}
</button>
