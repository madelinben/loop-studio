declare module 'hydra-synth' {
	interface HydraOptions {
		canvas?: HTMLCanvasElement;
		detectAudio?: boolean;
		enableStreamCapture?: boolean;
		width?: number;
		height?: number;
		autoLoop?: boolean;
		makeGlobal?: boolean;
		numSources?: number;
		numOutputs?: number;
		extendTransforms?: unknown[];
		precision?: 'lowp' | 'mediump' | 'highp';
	}

	export default class Hydra {
		constructor(options?: HydraOptions);
		speed: number;
		bpm: number;
		width: number;
		height: number;
		time: number;
		mouse: { x: number; y: number };

		// Sources
		osc(frequency?: number, sync?: number, offset?: number): this;
		solid(r?: number, g?: number, b?: number, a?: number): this;
		gradient(speed?: number): this;
		noise(scale?: number, offset?: number): this;
		voronoi(scale?: number, speed?: number, blending?: number): this;
		shape(sides?: number, radius?: number, smoothing?: number): this;
		src(input: unknown): this;
		prev(): this;

		// Geometry
		rotate(angle?: number, speed?: number): this;
		scale(
			amount?: number,
			xMult?: number,
			yMult?: number,
			offsetX?: number,
			offsetY?: number
		): this;
		pixelate(pixelX?: number, pixelY?: number): this;
		repeat(repeatX?: number, repeatY?: number, offsetX?: number, offsetY?: number): this;
		repeatX(reps?: number, offset?: number): this;
		repeatY(reps?: number, offset?: number): this;
		kaleid(nSides?: number): this;
		scroll(scrollX?: number, scrollY?: number, speedX?: number, speedY?: number): this;

		// Color
		posterize(bins?: number, gamma?: number): this;
		shift(r?: number, g?: number, b?: number, a?: number): this;
		invert(amount?: number): this;
		contrast(amount?: number): this;
		brightness(amount?: number): this;
		luma(threshold?: number, tolerance?: number): this;
		thresh(threshold?: number, tolerance?: number): this;
		color(r?: number, g?: number, b?: number, a?: number): this;
		saturate(amount?: number): this;
		hue(amount?: number): this;
		colorama(amount?: number): this;
		r(scale?: number, offset?: number): this;
		g(scale?: number, offset?: number): this;
		b(scale?: number, offset?: number): this;
		a(scale?: number, offset?: number): this;

		// Blend
		add(input: unknown, amount?: number): this;
		sub(input: unknown, amount?: number): this;
		layer(input: unknown): this;
		blend(input: unknown, amount?: number): this;
		mult(input: unknown, amount?: number): this;
		diff(input: unknown): this;
		mask(input: unknown): this;

		// Modulate
		modulate(input: unknown, amount?: number): this;
		modulateScale(input: unknown, multiple?: number, offset?: number): this;
		modulatePixelate(input: unknown, multiple?: number, offset?: number): this;
		modulateRotate(input: unknown, multiple?: number, offset?: number): this;
		modulateHue(input: unknown, amount?: number): this;
		modulateKaleid(input: unknown, nSides?: number): this;
		modulateRepeat(
			input: unknown,
			repeatX?: number,
			repeatY?: number,
			offsetX?: number,
			offsetY?: number
		): this;
		modulateRepeatX(input: unknown, reps?: number, offset?: number): this;
		modulateRepeatY(input: unknown, reps?: number, offset?: number): this;
		modulateScrollX(input: unknown, scrollX?: number, speed?: number): this;
		modulateScrollY(input: unknown, scrollY?: number, speed?: number): this;

		// Output
		out(output?: unknown): void;
		render(output?: unknown): void;

		// Audio
		setResolution(width: number, height: number): void;
		tick(dt: number): void;

		// Array access
		s: unknown[];
		o: unknown[];
	}
}
