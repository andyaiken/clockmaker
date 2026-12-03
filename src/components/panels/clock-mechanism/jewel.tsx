import { GOLD } from './clock-gear.tsx';

const JEWEL = '#b03a48';

export const Jewel = (props: { x: number, y: number, r?: number }) => (
	<g transform={`translate(${props.x} ${props.y})`}>
		<circle r={(props.r ?? 6) + 2.5} fill='none' stroke={GOLD} strokeWidth={2} />
		<circle r={props.r ?? 6} fill={JEWEL} opacity={0.7} />
	</g>
);
