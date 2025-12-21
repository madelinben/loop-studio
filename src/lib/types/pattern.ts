/**
 * Pattern type definitions for Strudel code patterns
 */

export interface VisualParams {
	/** Tempo in BPM (maps to setcps()) */
	tempo: number;
	/** Master volume 0-1 (maps to .gain()) */
	volume: number;
	/** Selected scale for note generation */
	scale: string;
	/** Base octave for notes */
	octave: number;
	/** Pattern structure (e.g., "3,8" for euclidean) */
	euclidean?: { steps: number; pulses: number };
}

export interface Pattern {
	/** Raw Strudel code string */
	code: string;
	/** Whether the pattern has been evaluated successfully */
	isValid: boolean;
	/** Error message if pattern is invalid */
	error?: string;
	/** Parsed visual parameters (for bidirectional sync) */
	visualParams: VisualParams;
	/** Last modification timestamp */
	modifiedAt: number;
}

/** Default pattern state - using dirt-samples */
export const DEFAULT_PATTERN: Pattern = {
	code: 's("bd sd cp sd").slow(2)',
	isValid: true,
	visualParams: {
		tempo: 120,
		volume: 0.8,
		scale: 'C major',
		octave: 3
	},
	modifiedAt: Date.now()
};

/** Default visual parameters */
export const DEFAULT_VISUAL_PARAMS: VisualParams = {
	tempo: 120,
	volume: 0.8,
	scale: 'C major',
	octave: 3
};
