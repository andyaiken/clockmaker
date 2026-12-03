import type { ReactNode } from 'react';

export const GOLD = '#d4a64a';
export const GOLD_DARK = '#a8803a';
export const MODULE = 4;

type Point = [ number, number ];

export const polar = (r: number, a: number): Point => [ r * Math.cos(a), r * Math.sin(a) ];

const toPath = (points: Point[]) => `M${points.map(p => `${p[ 0 ].toFixed(2)} ${p[ 1 ].toFixed(2)}`).join(' L')} Z`;

export const circlePath = (r: number) => `M${r} 0 A${r} ${r} 0 1 0 ${-r} 0 A${r} ${r} 0 1 0 ${r} 0 Z`;

export const pitchRadius = (teeth: number) => (teeth * MODULE) / 2;

// A spur gear outline centred on the origin, with a tooth centred at angle 0
export const gearOutline = (teeth: number) => {
	const r = pitchRadius(teeth);
	const tip = r + MODULE;
	const root = r - (1.25 * MODULE);
	const pitch = (2 * Math.PI) / teeth;
	const points: Point[] = [];
	for (let k = 0; k < teeth; ++k) {
		const a = k * pitch;
		points.push(polar(root, a - (0.3 * pitch)));
		points.push(polar(tip, a - (0.14 * pitch)));
		points.push(polar(tip, a + (0.14 * pitch)));
		points.push(polar(root, a + (0.3 * pitch)));
	}
	return toPath(points);
};

// An escape wheel outline: slanted ratchet teeth
export const escapeOutline = (teeth: number, radius: number) => {
	const root = radius * 0.8;
	const pitch = (2 * Math.PI) / teeth;
	const points: Point[] = [];
	for (let k = 0; k < teeth; ++k) {
		const a = k * pitch;
		points.push(polar(root, a));
		points.push(polar(radius, a + (0.62 * pitch)));
		points.push(polar(radius - 3, a + (0.7 * pitch)));
		points.push(polar(root, a + (0.74 * pitch)));
	}
	return toPath(points);
};

// Rim, hub and curved-looking spokes cut from a wheel of the given radius
export const spokes = (count: number, inner: number, outer: number, width: number): ReactNode[] => {
	const items: ReactNode[] = [];
	for (let k = 0; k < count; ++k) {
		const a = (360 * k) / count;
		items.push(
			<rect
				key={k}
				x={inner - 1}
				y={-width / 2}
				width={outer - inner + 2}
				height={width}
				transform={`rotate(${a})`}
			/>
		);
	}
	return items;
};
