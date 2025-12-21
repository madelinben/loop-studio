<script lang="ts">
import { onDestroy, onMount } from 'svelte';
import { browser } from '$app/environment';
import Toast from '$lib/components/primitives/feedback/Toast.svelte';

interface Props {
	/** Current code value */
	value?: string;
	/** Whether the editor is read-only */
	readonly?: boolean;
	/** Placeholder text */
	placeholder?: string;
	/** Error message to display */
	error?: string | null;
	/** Callback when code changes */
	onchange?: (code: string) => void;
}

let {
	value = 'note("c3 e3 g3")',
	readonly = false,
	placeholder = '// Enter Strudel pattern...',
	error = null,
	onchange
}: Props = $props();

let editorContainer: HTMLDivElement;
let editorView: import('@codemirror/view').EditorView | null = null;

// Track if we should update the editor - use $state to avoid closure capture warning
let previousValue = $state(value);

onMount(async () => {
	if (!browser) return;

	// Dynamic imports to avoid SSR issues
	const { EditorView, keymap, placeholder: cmPlaceholder } = await import('@codemirror/view');
	const { EditorState } = await import('@codemirror/state');
	const { javascript } = await import('@codemirror/lang-javascript');
	const { defaultKeymap, indentWithTab } = await import('@codemirror/commands');
	const { syntaxHighlighting, defaultHighlightStyle, bracketMatching } = await import(
		'@codemirror/language'
	);
	const { closeBrackets } = await import('@codemirror/autocomplete');

	/**
	 * CodeMirror theme using Tailwind CSS palette colors
	 * Note: CodeMirror requires JavaScript object styles (not CSS classes)
	 * Colors are mapped to Tailwind equivalents:
	 * - zinc-950: #18181b (background)
	 * - zinc-200: #e4e4e7 (text)
	 * - zinc-500: #71717a (gutter text)
	 * - violet-400: #a78bfa (cursor)
	 * - zinc-800: #27272a (active line)
	 * - violet-600: #7c3aed (selection)
	 * - zinc-600: #52525b (placeholder)
	 */
	const darkTheme = EditorView.theme(
		{
			'&': {
				backgroundColor: '#18181b', // zinc-950
				color: '#e4e4e7', // zinc-200
				height: '100%'
			},
			'.cm-content': {
				fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
				fontSize: '14px',
				padding: '12px 0'
			},
			'.cm-gutters': {
				backgroundColor: '#18181b', // zinc-950
				color: '#71717a', // zinc-500
				border: 'none'
			},
			'.cm-cursor': {
				borderLeftColor: '#a78bfa' // violet-400
			},
			'.cm-activeLine': {
				backgroundColor: '#27272a40' // zinc-800 with alpha
			},
			'.cm-selectionBackground, ::selection': {
				backgroundColor: '#7c3aed40 !important' // violet-600 with alpha
			},
			'.cm-line': {
				padding: '0 12px'
			},
			'&.cm-focused .cm-selectionBackground': {
				backgroundColor: '#7c3aed40' // violet-600 with alpha
			},
			'.cm-placeholder': {
				color: '#52525b' // zinc-600
			}
		},
		{ dark: true }
	);

	const updateListener = EditorView.updateListener.of((update) => {
		if (update.docChanged && onchange) {
			const newCode = update.state.doc.toString();
			if (newCode !== previousValue) {
				previousValue = newCode;
				onchange(newCode);
			}
		}
	});

	editorView = new EditorView({
		state: EditorState.create({
			doc: value,
			extensions: [
				keymap.of([...defaultKeymap, indentWithTab]),
				javascript(),
				syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
				bracketMatching(),
				closeBrackets(),
				cmPlaceholder(placeholder),
				darkTheme,
				updateListener,
				EditorState.readOnly.of(readonly),
				EditorView.lineWrapping
			]
		}),
		parent: editorContainer
	});
});

// Update editor when value prop changes externally
$effect(() => {
	if (editorView && value !== previousValue) {
		const currentValue = editorView.state.doc.toString();
		if (value !== currentValue) {
			previousValue = value;
			editorView.dispatch({
				changes: {
					from: 0,
					to: editorView.state.doc.length,
					insert: value
				}
			});
		}
	}
});

onDestroy(() => {
	editorView?.destroy();
});
</script>

<div class="flex flex-col h-full bg-zinc-950 rounded-lg overflow-hidden border border-zinc-800">
	<!-- Editor -->
	<div bind:this={editorContainer} class="flex-1 min-h-[200px] overflow-auto"></div>

	<!-- Error display -->
	{#if error}
		<div class="border-t border-zinc-800 p-2">
			<Toast type="error" dismissible={false}>
				{error}
			</Toast>
		</div>
	{/if}
</div>
