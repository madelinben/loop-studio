/**
 * Effect type definitions for audio effects/stompbox
 */

export type EffectType = 'reverb' | 'delay' | 'filter' | 'distortion' | 'chorus' | 'compressor';

export interface ReverbParams {
	/** Room size 0-1 */
	size: number;
	/** Wet/dry mix 0-1 */
	mix: number;
}

export interface DelayParams {
	/** Delay time in seconds */
	time: number;
	/** Feedback amount 0-1 */
	feedback: number;
	/** Wet/dry mix 0-1 */
	mix: number;
}

export interface FilterParams {
	/** Filter type */
	filterType: 'lowpass' | 'highpass' | 'bandpass';
	/** Cutoff frequency in Hz */
	frequency: number;
	/** Resonance/Q factor */
	resonance: number;
}

export interface DistortionParams {
	/** Drive amount 0-1 */
	drive: number;
	/** Output level 0-1 */
	level: number;
}

export interface ChorusParams {
	/** Rate in Hz */
	rate: number;
	/** Depth 0-1 */
	depth: number;
	/** Wet/dry mix 0-1 */
	mix: number;
}

export interface CompressorParams {
	/** Threshold in dB */
	threshold: number;
	/** Ratio (e.g., 4 means 4:1) */
	ratio: number;
	/** Attack time in ms */
	attack: number;
	/** Release time in ms */
	release: number;
}

export type EffectParams =
	| ReverbParams
	| DelayParams
	| FilterParams
	| DistortionParams
	| ChorusParams
	| CompressorParams;

export interface Effect {
	/** Unique identifier */
	id: string;
	/** Effect type */
	type: EffectType;
	/** Display name */
	name: string;
	/** Whether effect is active in the chain */
	enabled: boolean;
	/** Effect-specific parameters */
	params: EffectParams;
	/** Order in effect chain (lower = first) */
	order: number;
}

/** Default effect configurations */
export const DEFAULT_EFFECTS: Record<EffectType, Effect> = {
	reverb: {
		id: 'reverb-1',
		type: 'reverb',
		name: 'Reverb',
		enabled: false,
		params: { size: 0.5, mix: 0.3 },
		order: 1
	},
	delay: {
		id: 'delay-1',
		type: 'delay',
		name: 'Delay',
		enabled: false,
		params: { time: 0.25, feedback: 0.4, mix: 0.3 },
		order: 2
	},
	filter: {
		id: 'filter-1',
		type: 'filter',
		name: 'Filter',
		enabled: false,
		params: { filterType: 'lowpass', frequency: 1000, resonance: 1 },
		order: 3
	},
	distortion: {
		id: 'distortion-1',
		type: 'distortion',
		name: 'Distortion',
		enabled: false,
		params: { drive: 0.5, level: 0.8 },
		order: 4
	},
	chorus: {
		id: 'chorus-1',
		type: 'chorus',
		name: 'Chorus',
		enabled: false,
		params: { rate: 1.5, depth: 0.3, mix: 0.3 },
		order: 5
	},
	compressor: {
		id: 'compressor-1',
		type: 'compressor',
		name: 'Compressor',
		enabled: false,
		params: { threshold: -24, ratio: 4, attack: 10, release: 100 },
		order: 6
	}
};
