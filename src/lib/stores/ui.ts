/**
 * UI state management using Svelte stores
 */

import { derived, writable } from 'svelte/store';

export type UIMode = 'code' | 'visual';

export interface UIState {
	/** Current editor mode */
	mode: UIMode;
	/** Whether sidebar is open (desktop) */
	sidebarOpen: boolean;
	/** Whether effects panel is open */
	effectsPanelOpen: boolean;
	/** Whether mobile menu is open */
	mobileMenuOpen: boolean;
	/** Active mobile tab */
	mobileTab: 'editor' | 'assets' | 'effects' | 'settings';
	/** Whether audio initialization overlay is visible */
	showAudioOverlay: boolean;
}

const initialState: UIState = {
	mode: 'code',
	sidebarOpen: true,
	effectsPanelOpen: true,
	mobileMenuOpen: false,
	mobileTab: 'editor',
	showAudioOverlay: true
};

function createUIStore() {
	const { subscribe, set, update } = writable<UIState>(initialState);

	return {
		subscribe,

		/** Toggle between code and visual mode */
		toggleMode: () =>
			update((state) => ({
				...state,
				mode: state.mode === 'code' ? 'visual' : 'code'
			})),

		/** Set editor mode explicitly */
		setMode: (mode: UIMode) =>
			update((state) => ({
				...state,
				mode
			})),

		/** Toggle sidebar visibility */
		toggleSidebar: () =>
			update((state) => ({
				...state,
				sidebarOpen: !state.sidebarOpen
			})),

		/** Set sidebar state explicitly */
		setSidebarOpen: (open: boolean) =>
			update((state) => ({
				...state,
				sidebarOpen: open
			})),

		/** Toggle effects panel visibility */
		toggleEffectsPanel: () =>
			update((state) => ({
				...state,
				effectsPanelOpen: !state.effectsPanelOpen
			})),

		/** Set effects panel state */
		setEffectsPanelOpen: (open: boolean) =>
			update((state) => ({
				...state,
				effectsPanelOpen: open
			})),

		/** Toggle mobile menu */
		toggleMobileMenu: () =>
			update((state) => ({
				...state,
				mobileMenuOpen: !state.mobileMenuOpen
			})),

		/** Set active mobile tab */
		setMobileTab: (tab: UIState['mobileTab']) =>
			update((state) => ({
				...state,
				mobileTab: tab,
				mobileMenuOpen: false
			})),

		/** Hide audio initialization overlay */
		hideAudioOverlay: () =>
			update((state) => ({
				...state,
				showAudioOverlay: false
			})),

		/** Reset to initial state */
		reset: () => set(initialState)
	};
}

export const uiStore = createUIStore();

/** Derived store for current mode */
export const currentMode = derived(uiStore, ($ui) => $ui.mode);

/** Derived store for checking if in code mode */
export const isCodeMode = derived(uiStore, ($ui) => $ui.mode === 'code');

/** Derived store for checking if in visual mode */
export const isVisualMode = derived(uiStore, ($ui) => $ui.mode === 'visual');
