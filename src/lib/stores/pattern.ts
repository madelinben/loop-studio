/**
 * Pattern state management using Svelte 5 runes
 */

import { derived, writable } from 'svelte/store';
import type { Pattern, VisualParams } from '$lib/types';
import { DEFAULT_PATTERN, DEFAULT_VISUAL_PARAMS } from '$lib/types';

function createPatternStore() {
	const { subscribe, set, update } = writable<Pattern>(DEFAULT_PATTERN);

	return {
		subscribe,

		/** Update the pattern code */
		setCode: (code: string) =>
			update((state) => ({
				...state,
				code,
				modifiedAt: Date.now()
			})),

		/** Set pattern validation status */
		setValid: (isValid: boolean, error?: string) =>
			update((state) => ({
				...state,
				isValid,
				error: error || undefined
			})),

		/** Update visual parameters */
		setVisualParams: (params: Partial<VisualParams>) =>
			update((state) => ({
				...state,
				visualParams: { ...state.visualParams, ...params },
				modifiedAt: Date.now()
			})),

		/** Update a single visual parameter */
		setVisualParam: <K extends keyof VisualParams>(key: K, value: VisualParams[K]) =>
			update((state) => ({
				...state,
				visualParams: { ...state.visualParams, [key]: value },
				modifiedAt: Date.now()
			})),

		/** Reset to default pattern */
		reset: () => set(DEFAULT_PATTERN),

		/** Load a pattern from code */
		loadPattern: (code: string, visualParams?: VisualParams) =>
			set({
				code,
				isValid: true,
				visualParams: visualParams || DEFAULT_VISUAL_PARAMS,
				modifiedAt: Date.now()
			})
	};
}

export const patternStore = createPatternStore();

/** Derived store for just the code */
export const patternCode = derived(patternStore, ($pattern) => $pattern.code);

/** Derived store for just the visual params */
export const visualParams = derived(patternStore, ($pattern) => $pattern.visualParams);

/** Derived store for validity status */
export const isPatternValid = derived(patternStore, ($pattern) => $pattern.isValid);

/** Derived store for pattern error */
export const patternError = derived(patternStore, ($pattern) => $pattern.error || null);
