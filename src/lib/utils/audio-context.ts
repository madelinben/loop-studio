/**
 * Web Audio context management
 * Handles browser autoplay policies and AudioContext lifecycle
 */

let audioContext: AudioContext | null = null;
let isInitialized = false;

/**
 * Check if Web Audio API is supported
 */
export function isWebAudioSupported(): boolean {
	return typeof window !== 'undefined' && 'AudioContext' in window;
}

/**
 * Get the current AudioContext instance
 */
export function getAudioContext(): AudioContext | null {
	return audioContext;
}

/**
 * Check if audio context is initialized
 */
export function isAudioInitialized(): boolean {
	return isInitialized;
}

/**
 * Initialize or resume the AudioContext
 * Must be called from a user interaction event (click, touch, etc.)
 */
export async function ensureAudioContext(): Promise<AudioContext> {
	if (!isWebAudioSupported()) {
		throw new Error('Web Audio API is not supported in this browser');
	}

	if (!audioContext) {
		audioContext = new AudioContext();
	}

	// Resume if suspended (browser autoplay policy)
	if (audioContext.state === 'suspended') {
		await audioContext.resume();
	}

	isInitialized = true;
	return audioContext;
}

/**
 * Suspend the AudioContext to save resources
 */
export async function suspendAudio(): Promise<void> {
	if (audioContext && audioContext.state === 'running') {
		await audioContext.suspend();
	}
}

/**
 * Close and clean up the AudioContext
 */
export async function closeAudio(): Promise<void> {
	if (audioContext) {
		await audioContext.close();
		audioContext = null;
		isInitialized = false;
	}
}

/**
 * Get the current audio context state
 */
export function getAudioState(): AudioContextState | 'uninitialized' {
	if (!audioContext) {
		return 'uninitialized';
	}
	return audioContext.state;
}
