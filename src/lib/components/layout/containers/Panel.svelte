<script lang="ts">
import type { Snippet } from 'svelte';

interface Props {
	/** Panel variant */
	variant?: 'default' | 'elevated' | 'bordered';
	/** Padding size */
	padding?: 'none' | 'sm' | 'md' | 'lg';
	/** Whether the panel fills available height */
	fullHeight?: boolean;
	/** Additional CSS classes */
	class?: string;
	/** Panel content */
	children: Snippet;
}

let {
	variant = 'default',
	padding = 'md',
	fullHeight = false,
	class: className = '',
	children
}: Props = $props();

const variantClasses = {
	default: 'bg-zinc-900',
	elevated: 'bg-zinc-800 shadow-lg',
	bordered: 'bg-zinc-900 border border-zinc-700'
};

const paddingClasses = {
	none: 'p-0',
	sm: 'p-2',
	md: 'p-4',
	lg: 'p-6'
};
</script>

<div
	class="rounded-lg {variantClasses[variant]} {paddingClasses[padding]} {className}"
	class:h-full={fullHeight}
>
	{@render children()}
</div>
