/**
 * Strudel audio engine wrapper
 * Provides type-safe interface to Strudel's live coding functionality
 */

import { PUBLIC_STRUDEL_SAMPLES_URL } from '$env/static/public';
import { ensureAudioContext, isAudioInitialized } from './audio-context';

// Samples URL from environment, with fallback to default
const SAMPLES_URL = PUBLIC_STRUDEL_SAMPLES_URL || 'github:tidalcycles/dirt-samples';

let strudelInitialized = false;
let currentPattern: string = '';
let hushFn: (() => void) | null = null;
let evaluateFn: ((code: string) => void) | null = null;

/**
 * Initialize Strudel audio engine
 * Must be called after user interaction to comply with browser autoplay policies
 */
export async function initStrudel(): Promise<void> {
	if (strudelInitialized) {
		return;
	}

	// Ensure audio context is ready first
	await ensureAudioContext();

	if (typeof window !== 'undefined') {
		try {
			// Import and initialize Strudel with sample loading
			const strudel = await import('@strudel/web');

			// Initialize with samples from configured URL
			await strudel.initStrudel({
				prebake: async () => {
					// Load samples from environment-configured URL
					await (window as unknown as { samples: (url: string) => Promise<void> }).samples(
						SAMPLES_URL
					);
				}
			});

			// Store references to global functions injected by Strudel
			hushFn = (window as unknown as { hush: () => void }).hush;
			evaluateFn = (window as unknown as { evaluate: (code: string) => void }).evaluate;

			strudelInitialized = true;
			console.log('Strudel initialized successfully');
		} catch (error) {
			console.error('Failed to initialize Strudel:', error);
			throw new Error('Failed to initialize audio engine');
		}
	}
}

/**
 * Check if Strudel is initialized
 */
export function isStrudelReady(): boolean {
	return strudelInitialized && isAudioInitialized();
}

/**
 * Evaluate and play a Strudel pattern
 * @param code - Strudel pattern code
 * @throws Error if pattern is invalid or Strudel not initialized
 */
export function playPattern(code: string): void {
	if (!strudelInitialized) {
		throw new Error('Strudel not initialized. Call initStrudel() first.');
	}

	try {
		currentPattern = code;

		// Use Strudel's evaluate function for pattern execution
		if (evaluateFn) {
			evaluateFn(code);
		} else {
			// Fallback: try using the global evaluate
			const globalEvaluate = (window as unknown as { evaluate: (code: string) => void }).evaluate;
			if (globalEvaluate) {
				globalEvaluate(code);
			} else {
				throw new Error('Strudel evaluate function not available');
			}
		}
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Unknown error';
		throw new Error(`Pattern error: ${message}`);
	}
}

/**
 * Stop all playing patterns
 */
export function stopAll(): void {
	if (hushFn) {
		hushFn();
	} else {
		// Fallback: try using the global hush
		const globalHush = (window as unknown as { hush: () => void }).hush;
		if (globalHush) {
			globalHush();
		}
	}
}

/**
 * Get the currently playing pattern code
 */
export function getCurrentPattern(): string {
	return currentPattern;
}

/**
 * Validate a Strudel pattern without playing it
 * @param code - Pattern code to validate
 * @returns Object with isValid flag and optional error message
 */
export function validatePattern(code: string): { isValid: boolean; error?: string } {
	if (!code.trim()) {
		return { isValid: false, error: 'Pattern cannot be empty' };
	}

	try {
		// Basic syntax validation using Function constructor
		// This doesn't execute the code, just checks if it parses
		new Function(code);
		return { isValid: true };
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Invalid syntax';
		return { isValid: false, error: message };
	}
}

/**
 * Convert BPM to Strudel's cycles per second
 * @param bpm - Beats per minute
 * @returns Cycles per second
 */
export function bpmToCps(bpm: number): number {
	return bpm / 60 / 4; // 4 beats per cycle by default
}

/**
 * Convert cycles per second to BPM
 * @param cps - Cycles per second
 * @returns Beats per minute
 */
export function cpsToBpm(cps: number): number {
	return cps * 60 * 4;
}

/**
 * Set the CPS (cycles per second) for Strudel playback
 * @param cps - Cycles per second
 */
export function setCPS(cps: number): void {
	if (!strudelInitialized || typeof window === 'undefined') return;

	try {
		const setcps = (window as unknown as { setcps?: (cps: number) => void }).setcps;
		if (setcps) {
			setcps(cps);
			console.log(`Set CPS to ${cps} (${cpsToBpm(cps)} BPM)`);
		}
	} catch (error) {
		console.warn('Failed to set CPS:', error);
	}
}

/**
 * Set the tempo in BPM for Strudel playback
 * @param bpm - Beats per minute
 */
export function setTempo(bpm: number): void {
	setCPS(bpmToCps(bpm));
}

/**
 * Trigger a sound once (preview/one-shot)
 * Plays the pattern briefly then silences it
 * @param code - Strudel pattern code for the sound
 */
export function triggerOnce(code: string): void {
	if (!strudelInitialized) {
		console.warn('Strudel not initialized for preview');
		return;
	}

	try {
		const evalFn =
			evaluateFn || (window as unknown as { evaluate: (code: string) => void }).evaluate;

		if (evalFn) {
			// Just evaluate the pattern - it will play once per cycle
			evalFn(code);

			// Hush after a brief moment to stop the pattern from looping
			setTimeout(() => {
				const hush = hushFn || (window as unknown as { hush: () => void }).hush;
				if (hush) {
					hush();
				}
			}, 300);
		}
	} catch (error) {
		console.debug('Preview sound failed:', error);
	}
}

/**
 * Get the current audio time from Strudel's scheduler
 * @returns Current audio time in seconds, or -1 if not available
 */
export function getAudioTime(): number {
	if (!strudelInitialized || typeof window === 'undefined') return -1;

	try {
		// Try to get Strudel's audio context time
		const getAudioContext = (window as unknown as { getAudioContext?: () => AudioContext })
			.getAudioContext;
		if (getAudioContext) {
			const ctx = getAudioContext();
			if (ctx) {
				return ctx.currentTime;
			}
		}
	} catch {
		// Fallback
	}
	return -1;
}

/**
 * Get the current CPS (cycles per second) from Strudel
 * @returns Current CPS, or default 0.5 if not available
 */
export function getCurrentCPS(): number {
	if (!strudelInitialized || typeof window === 'undefined') return 0.5;

	try {
		const getcps = (window as unknown as { getcps?: () => number }).getcps;
		if (getcps) {
			return getcps();
		}
	} catch {
		// Fallback
	}
	return 0.5; // Default 120 BPM
}

/**
 * Get the current cycle position (0-1) from Strudel's draw context
 * @returns Current cycle position, or -1 if not available
 */
export function getCyclePosition(): number {
	if (!strudelInitialized || typeof window === 'undefined') return -1;

	try {
		// Strudel exposes getDrawContext for visualization
		const getDrawContext = (
			window as unknown as { getDrawContext?: () => { cps: number; cycleTime: number } }
		).getDrawContext;
		if (getDrawContext) {
			const ctx = getDrawContext();
			if (ctx && typeof ctx.cycleTime === 'number') {
				return ctx.cycleTime % 1;
			}
		}
	} catch {
		// Fallback
	}
	return -1;
}
