/**
 * Control type definitions for visual knobs/sliders
 */

import type { VisualParams } from './pattern';

export type ControlType = 'knob' | 'slider' | 'toggle' | 'button';

export interface Control {
	/** Unique identifier */
	id: string;
	/** Control type */
	type: ControlType;
	/** Display label */
	label: string;
	/** Current value */
	value: number;
	/** Minimum value */
	min: number;
	/** Maximum value */
	max: number;
	/** Step increment */
	step: number;
	/** Unit display (e.g., "Hz", "BPM", "%") */
	unit?: string;
	/** Which pattern parameter this controls */
	mappedParam: keyof VisualParams | string;
}

/** Control presets for visual mode */
export const VISUAL_MODE_CONTROLS: Control[] = [
	{
		id: 'tempo',
		type: 'knob',
		label: 'Tempo',
		value: 120,
		min: 40,
		max: 200,
		step: 1,
		unit: 'BPM',
		mappedParam: 'tempo'
	},
	{
		id: 'volume',
		type: 'slider',
		label: 'Volume',
		value: 0.8,
		min: 0,
		max: 1,
		step: 0.01,
		unit: '%',
		mappedParam: 'volume'
	},
	{
		id: 'octave',
		type: 'knob',
		label: 'Octave',
		value: 3,
		min: 1,
		max: 6,
		step: 1,
		mappedParam: 'octave'
	}
];
