declare module '@strudel/web' {
	interface InitStrudelOptions {
		prebake?: () => Promise<void>;
	}

	export function initStrudel(options?: InitStrudelOptions): Promise<void>;
}

// Global functions injected by Strudel after initialization
interface Window {
	samples: (url: string) => Promise<void>;
	evaluate: (code: string) => void;
	hush: () => void;
	setcps: (cps: number) => void;
	getcps: () => number;
}
