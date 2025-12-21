<script lang="ts">
import type { Snippet } from 'svelte';
import { tv } from 'tailwind-variants';

interface Props {
	/** Button variant */
	variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
	/** Button size */
	size?: 'sm' | 'md' | 'lg';
	/** Disabled state */
	disabled?: boolean;
	/** Full width button */
	fullWidth?: boolean;
	/** Button type */
	type?: 'button' | 'submit' | 'reset';
	/** Click handler */
	onclick?: (e: MouseEvent) => void;
	/** Button content */
	children: Snippet;
}

let {
	variant = 'primary',
	size = 'md',
	disabled = false,
	fullWidth = false,
	type = 'button',
	onclick,
	children
}: Props = $props();

const button = tv({
	base: 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed',
	variants: {
		variant: {
			primary:
				'bg-violet-600 text-white hover:bg-violet-700 focus:ring-violet-500 active:bg-violet-800',
			secondary:
				'bg-zinc-700 text-zinc-100 hover:bg-zinc-600 focus:ring-zinc-500 active:bg-zinc-800',
			ghost:
				'bg-transparent text-zinc-300 hover:bg-zinc-800 focus:ring-zinc-600 active:bg-zinc-700',
			danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 active:bg-red-800'
		},
		size: {
			sm: 'px-3 py-1.5 text-sm min-h-[32px]',
			md: 'px-4 py-2 text-base min-h-[44px]',
			lg: 'px-6 py-3 text-lg min-h-[52px]'
		},
		fullWidth: {
			true: 'w-full'
		}
	},
	defaultVariants: {
		variant: 'primary',
		size: 'md'
	}
});
</script>

<button {type} {disabled} {onclick} class={button({ variant, size, fullWidth })}>
	{@render children()}
</button>
