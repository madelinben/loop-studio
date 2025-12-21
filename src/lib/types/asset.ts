/**
 * Asset type definitions for audio samples
 */

export type AssetCategory = 'drums' | 'bass' | 'synth' | 'vocals' | 'fx' | 'ambient' | 'other';

export interface Asset {
	/** Unique identifier (e.g., "kick", "snare01") */
	id: string;
	/** Display name in UI */
	name: string;
	/** Category for filtering */
	category: AssetCategory;
	/** Path or URL to audio file */
	src: string;
	/** Duration in seconds (populated after loading) */
	duration?: number;
	/** Whether the sample is loaded and ready to play */
	isLoaded: boolean;
	/** Waveform data for visualization (optional) */
	waveform?: Float32Array;
}

export interface AssetLibrary {
	/** All available assets indexed by ID */
	assets: Map<string, Asset>;
	/** Current filter category (null = show all) */
	filterCategory: AssetCategory | null;
	/** Search query */
	searchQuery: string;
	/** Currently previewing asset ID */
	previewingId: string | null;
}

/** All available asset categories */
export const ASSET_CATEGORIES: AssetCategory[] = [
	'drums',
	'bass',
	'synth',
	'vocals',
	'fx',
	'ambient',
	'other'
];

/** Default asset library state */
export const DEFAULT_ASSET_LIBRARY: AssetLibrary = {
	assets: new Map(),
	filterCategory: null,
	searchQuery: '',
	previewingId: null
};
