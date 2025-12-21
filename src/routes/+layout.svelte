<script lang="ts">
import './layout.css';
import favicon from '$lib/assets/favicon.svg';

let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
	<meta name="theme-color" content="#18181b" />
</svelte:head>

<div class="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
	{@render children()}
</div>
