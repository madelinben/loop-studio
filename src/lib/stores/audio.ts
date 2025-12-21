/**
 * Audio state management using Svelte 5 runes
 */

import { derived, writable } from 'svelte/store';

export interface AudioState {
	/** Whether the audio context is initialized */
	isInitialized: boolean;
	/** Whether audio is currently playing */
	isPlaying: boolean;
	/** Current playback time in seconds */
	currentTime: number;
	/** Whether audio is loading/buffering */
	isLoading: boolean;
	/** Last error message */
	error: string | null;
}

const initialState: AudioState = {
	isInitialized: false,
	isPlaying: false,
	currentTime: 0,
	isLoading: false,
	error: null
};

function createAudioStore() {
	const { subscribe, set, update } = writable<AudioState>(initialState);

	return {
		subscribe,

		/** Initialize the audio system */
		initialize: () =>
			update((state) => ({
				...state,
				isInitialized: true,
				error: null
			})),

		/** Start playback */
		play: () =>
			update((state) => ({
				...state,
				isPlaying: true,
				error: null
			})),

		/** Stop playback */
		stop: () =>
			update((state) => ({
				...state,
				isPlaying: false
			})),

		/** Pause playback */
		pause: () =>
			update((state) => ({
				...state,
				isPlaying: false
			})),

		/** Update current time */
		setCurrentTime: (time: number) =>
			update((state) => ({
				...state,
				currentTime: time
			})),

		/** Set loading state */
		setLoading: (loading: boolean) =>
			update((state) => ({
				...state,
				isLoading: loading
			})),

		/** Set error state */
		setError: (error: string | null) =>
			update((state) => ({
				...state,
				error,
				isPlaying: error ? false : state.isPlaying
			})),

		/** Reset to initial state */
		reset: () => set(initialState)
	};
}

export const audioStore = createAudioStore();

/** Derived store for checking if audio is ready to play */
export const isAudioReady = derived(
	audioStore,
	($audio) => $audio.isInitialized && !$audio.isLoading
);

/** Derived store for playback status text */
export const playbackStatus = derived(audioStore, ($audio) => {
	if ($audio.error) return 'error';
	if ($audio.isLoading) return 'loading';
	if ($audio.isPlaying) return 'playing';
	if ($audio.isInitialized) return 'ready';
	return 'uninitialized';
});
