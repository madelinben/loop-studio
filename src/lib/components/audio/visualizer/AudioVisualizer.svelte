<script lang="ts">
import type p5 from 'p5';
import P5 from 'p5-svelte';
import { onDestroy, onMount } from 'svelte';
import { tv } from 'tailwind-variants';
import { browser } from '$app/environment';

interface Props {
	/** Whether visualization is active */
	isPlaying?: boolean;
	/** Visualization style */
	style?: 'bars' | 'wave' | 'circular' | 'particles';
	/** Primary color (hex) */
	primaryColor?: string;
	/** Secondary color (hex) */
	secondaryColor?: string;
	/** Sensitivity/reactivity (0-1) */
	sensitivity?: number;
}

let {
	isPlaying = false,
	style = 'bars',
	primaryColor = '#8B5CF6', // violet-500
	secondaryColor = '#2DD4BF', // teal-400
	sensitivity = 0.7
}: Props = $props();

let containerRef: HTMLDivElement;
let analyser: AnalyserNode | null = null;
let dataArray: Uint8Array<ArrayBuffer> | null = null;
let audioConnected = false;

// Try to connect to the global audio context
function connectAudio() {
	if (!browser || audioConnected) return;

	try {
		// Access the global audio context if available
		const audioContext = (window as unknown as { audioContext?: AudioContext }).audioContext;
		if (!audioContext) return;

		// Create analyser node
		analyser = audioContext.createAnalyser();
		analyser.fftSize = 256;
		analyser.smoothingTimeConstant = 0.8;

		const bufferLength = analyser.frequencyBinCount;
		dataArray = new Uint8Array(bufferLength);

		// Try to connect to audio destination
		// Note: In real implementation, this would connect to the Strudel audio output
		audioConnected = true;
	} catch (err) {
		console.warn('Could not connect audio visualizer:', err);
	}
}

// Get simulated audio data when not connected
function getSimulatedData(): number[] {
	const length = 128;
	const data: number[] = [];
	const time = Date.now() / 1000;

	for (let i = 0; i < length; i++) {
		if (isPlaying) {
			// Create dynamic simulation based on time
			const freq = (i / length) * 10;
			const value =
				Math.sin(time * 2 + freq) * 0.3 +
				Math.sin(time * 4 + freq * 0.5) * 0.2 +
				Math.sin(time * 8 + freq * 0.25) * 0.15 +
				Math.random() * 0.1;
			data.push(Math.max(0, Math.min(1, (value + 0.5) * sensitivity)));
		} else {
			// Gentle idle animation
			const value = Math.sin(time + i * 0.1) * 0.05 + 0.05;
			data.push(value);
		}
	}

	return data;
}

// p5.js sketch function
function sketch(p: p5) {
	let particles: Array<{ x: number; y: number; vx: number; vy: number; life: number }> = [];

	p.setup = () => {
		const canvas = p.createCanvas(containerRef.clientWidth, containerRef.clientHeight);
		canvas.parent(containerRef);
		p.colorMode(p.HSB, 360, 100, 100, 100);
		p.noStroke();
	};

	p.windowResized = () => {
		if (containerRef) {
			p.resizeCanvas(containerRef.clientWidth, containerRef.clientHeight);
		}
	};

	p.draw = () => {
		// Get audio data (real or simulated)
		let audioData: number[];
		if (analyser && dataArray) {
			analyser.getByteFrequencyData(dataArray);
			audioData = Array.from(dataArray).map((v) => v / 255);
		} else {
			audioData = getSimulatedData();
		}

		// Clear with fade effect for trails
		p.fill(24, 10, 8, 20); // zinc-950 with alpha
		p.rect(0, 0, p.width, p.height);

		// Convert hex colors to p5 color
		const primary = p.color(primaryColor);
		const secondary = p.color(secondaryColor);

		switch (style) {
			case 'bars':
				drawBars(p, audioData, primary, secondary);
				break;
			case 'wave':
				drawWave(p, audioData, primary, secondary);
				break;
			case 'circular':
				drawCircular(p, audioData, primary, secondary);
				break;
			case 'particles':
				drawParticles(p, audioData, primary, secondary, particles);
				break;
		}
	};

	function drawBars(p: p5, data: number[], _primary: p5.Color, _secondary: p5.Color) {
		const barCount = Math.min(64, data.length);
		const barWidth = p.width / barCount;
		const maxHeight = p.height * 0.9;

		for (let i = 0; i < barCount; i++) {
			const value = data[Math.floor((i / barCount) * data.length)];
			const barHeight = value * maxHeight;

			// Gradient from violet to teal based on frequency
			const hue = p.map(i, 0, barCount, 270, 170); // violet to teal
			const saturation = 80;
			const brightness = p.map(value, 0, 1, 40, 100);

			p.fill(hue, saturation, brightness);

			// Draw bar with rounded top
			const x = i * barWidth;
			const y = p.height - barHeight;
			p.rect(x + 1, y, barWidth - 2, barHeight, 2, 2, 0, 0);

			// Reflection
			p.fill(hue, saturation, brightness * 0.3, 50);
			p.rect(x + 1, p.height, barWidth - 2, barHeight * 0.3, 0, 0, 2, 2);
		}
	}

	function drawWave(p: p5, data: number[], _primary: p5.Color, _secondary: p5.Color) {
		p.strokeWeight(3);
		p.noFill();

		const points = Math.min(128, data.length);
		const step = p.width / points;

		// Draw multiple waves with different colors
		for (let w = 0; w < 3; w++) {
			const hue = p.map(w, 0, 3, 270, 170);
			p.stroke(hue, 80, 90, 70 - w * 20);

			p.beginShape();
			for (let i = 0; i < points; i++) {
				const value = data[Math.floor((i / points) * data.length)];
				const x = i * step;
				const yOffset = w * 10;
				const amplitude = p.height * 0.35 * (1 - w * 0.2);
				const y = p.height / 2 + (value - 0.5) * amplitude * 2 + yOffset;
				p.curveVertex(x, y);
			}
			p.endShape();
		}
		p.noStroke();
	}

	function drawCircular(p: p5, data: number[], _primary: p5.Color, _secondary: p5.Color) {
		p.push();
		p.translate(p.width / 2, p.height / 2);

		const baseRadius = Math.min(p.width, p.height) * 0.25;
		const points = Math.min(64, data.length);

		// Inner glow
		const avgValue = data.reduce((a, b) => a + b, 0) / data.length;
		p.fill(270, 60, 80, avgValue * 30);
		p.circle(0, 0, baseRadius * 2 * (1 + avgValue * 0.3));

		// Draw circular bars
		for (let i = 0; i < points; i++) {
			const value = data[Math.floor((i / points) * data.length)];
			const angle = p.map(i, 0, points, 0, p.TWO_PI);
			const barLength = value * baseRadius;

			const hue = p.map(i, 0, points, 270, 170);
			p.fill(hue, 80, 90);

			p.push();
			p.rotate(angle);
			p.rect(baseRadius, -2, barLength, 4, 0, 2, 2, 0);
			p.pop();
		}

		p.pop();
	}

	function drawParticles(
		p: p5,
		data: number[],
		_primary: p5.Color,
		_secondary: p5.Color,
		particles: Array<{ x: number; y: number; vx: number; vy: number; life: number }>
	) {
		const avgValue = data.reduce((a, b) => a + b, 0) / data.length;

		// Spawn new particles based on audio intensity
		if (isPlaying && avgValue > 0.2) {
			const spawnCount = Math.floor(avgValue * 5);
			for (let i = 0; i < spawnCount; i++) {
				particles.push({
					x: p.width / 2 + p.random(-50, 50),
					y: p.height / 2 + p.random(-50, 50),
					vx: p.random(-3, 3) * avgValue,
					vy: p.random(-3, 3) * avgValue,
					life: 1
				});
			}
		}

		// Update and draw particles
		for (let i = particles.length - 1; i >= 0; i--) {
			const particle = particles[i];

			// Update
			particle.x += particle.vx;
			particle.y += particle.vy;
			particle.life -= 0.015;

			// Draw
			const hue = p.map(particle.life, 0, 1, 170, 270);
			const size = particle.life * 10;
			p.fill(hue, 80, 90, particle.life * 100);
			p.circle(particle.x, particle.y, size);

			// Remove dead particles
			if (particle.life <= 0) {
				particles.splice(i, 1);
			}
		}

		// Limit particle count
		while (particles.length > 500) {
			particles.shift();
		}

		// Draw center glow
		p.fill(270, 60, 80, avgValue * 50);
		p.circle(p.width / 2, p.height / 2, 50 + avgValue * 100);
	}
}

const container = tv({
	base: 'w-full h-40 md:h-48 lg:h-56 bg-zinc-950 rounded-lg overflow-hidden border border-zinc-800'
});

onMount(() => {
	if (browser) {
		connectAudio();
	}
});
</script>

<div bind:this={containerRef} class={container()}>
	{#if browser}
		<P5 {sketch} />
	{/if}
</div>
