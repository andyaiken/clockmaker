import { GOLD, GOLD_DARK } from './clock-gear.tsx';

export const Screw = (props: { x: number, y: number, angle: number }) => (
	<g transform={`translate(${props.x} ${props.y}) rotate(${props.angle})`}>
		<circle r={7} fill={GOLD} stroke={GOLD_DARK} strokeWidth={1.5} />
		<rect x={-6} y={-1.2} width={12} height={2.4} fill={GOLD_DARK} />
	</g>
);
