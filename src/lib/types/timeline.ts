/**
 * Timeline type definitions for visual playback
 */

export interface TimelineEvent {
	/** Event identifier */
	id: string;
	/** Start position in beats */
	start: number;
	/** Duration in beats */
	duration: number;
	/** Associated sound/pattern info */
	soundName: string;
	/** Velocity/amplitude 0-1 */
	velocity: number;
}

export interface TimelineTrack {
	/** Track identifier */
	id: string;
	/** Track label */
	label: string;
	/** Events on this track */
	events: TimelineEvent[];
	/** Track color for visualization */
	color: string;
	/** Solo state */
	solo: boolean;
	/** Mute state */
	mute: boolean;
}

export interface Timeline {
	/** Total duration in beats */
	duration: number;
	/** Current playhead position in beats */
	playhead: number;
	/** Zoom level (beats per viewport) */
	zoom: number;
	/** Scroll offset in beats */
	scrollOffset: number;
	/** Tracks with events */
	tracks: TimelineTrack[];
	/** Whether timeline is playing */
	isPlaying: boolean;
}

/** Default timeline state */
export const DEFAULT_TIMELINE: Timeline = {
	duration: 16,
	playhead: 0,
	zoom: 4,
	scrollOffset: 0,
	tracks: [],
	isPlaying: false
};

/**
 * Default track colors using Tailwind CSS palette
 * @see https://tailwindcss.com/docs/customizing-colors
 */
export const TRACK_COLORS = [
	'#ef4444', // red-500
	'#14b8a6', // teal-500
	'#3b82f6', // blue-500
	'#22c55e', // green-500
	'#eab308', // yellow-500
	'#a855f7', // purple-500
	'#06b6d4', // cyan-500
	'#f97316' // orange-500
];
