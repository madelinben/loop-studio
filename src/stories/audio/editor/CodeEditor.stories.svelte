<script module lang="ts">
import { defineMeta } from '@storybook/addon-svelte-csf';
import CodeEditor from '$lib/components/audio/editor/CodeEditor.svelte';

const { Story } = defineMeta({
	title: 'Audio/Editor/CodeEditor',
	component: CodeEditor,
	tags: ['autodocs'],
	argTypes: {
		readonly: { control: 'boolean' }
	}
});
</script>

<Story name="Default">
	<div class="h-64">
		<CodeEditor />
	</div>
</Story>

<Story name="With Pattern">
	<div class="h-64">
		<CodeEditor
			value={`note("c3 e3 g3 b3")
  .slow(2)
  .gain(0.8)`}
		/>
	</div>
</Story>

<Story name="With Error">
	<div class="h-80">
		<CodeEditor value="note(c3 e3)" error="SyntaxError: Unexpected identifier 'c3'" />
	</div>
</Story>

<Story name="Read Only">
	<div class="h-64">
		<CodeEditor value='// This is read-only
note("c3 e3 g3")' readonly={true} />
	</div>
</Story>

<Story name="Empty with Placeholder">
	<div class="h-64">
		<CodeEditor value="" placeholder="// Start typing your Strudel pattern here..." />
	</div>
</Story>

<Story name="Complex Pattern">
	<div class="h-96">
		<CodeEditor
			value={`// Drum pattern with effects
stack(
  s("bd*2 ~ bd:2 ~"),
  s("~ hh*4").gain(0.5),
  s("~ ~ ~ sd").room(0.3)
)
.cpm(120/4)
.delay(0.2)`}
		/>
	</div>
</Story>
