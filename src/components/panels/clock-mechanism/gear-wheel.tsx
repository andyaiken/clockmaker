import * as stylex from '@stylexjs/stylex';
import { GOLD, GOLD_DARK, MODULE, circlePath, gearOutline, pitchRadius, spokes } from './clock-gear.tsx';
import type { Wheel } from './clock-wheel.ts';
import { styles } from './clock-mechanism.styles.ts';

export const GearWheel = (props: { wheel: Wheel, spokeCount?: number, pinion?: number, fill?: string }) => {
	const { wheel } = props;
	const r = pitchRadius(wheel.teeth);
	const rimInner = r - (1.25 * MODULE) - 6;
	const hub = Math.max(9, r * 0.22);
	const cutOut = props.spokeCount !== undefined && rimInner > hub + 8;
	return (
		<g transform={`translate(${wheel.x} ${wheel.y}) rotate(${(wheel.phase * 180) / Math.PI})`}>
			<g
				{...stylex.props(styles.moving, wheel.direction === 1 ? styles.forward : styles.backward)}
				style={{ animationDuration: `${wheel.period}s` }}
			>
				<path
					d={cutOut ? `${gearOutline(wheel.teeth)} ${circlePath(rimInner)}` : gearOutline(wheel.teeth)}
					fill={props.fill ?? GOLD}
					fillRule='evenodd'
				/>
				{
					cutOut ?
						<g fill={props.fill ?? GOLD}>
							<circle r={hub} />
							{spokes(props.spokeCount ?? 0, hub, rimInner, 6)}
						</g>
						: null
				}
				{
					props.pinion ?
						<path
							d={gearOutline(props.pinion)}
							transform={`scale(${(hub + 7) / ((2 * props.pinion) + 4)})`}
							fill={GOLD}
							stroke={GOLD_DARK}
							strokeWidth={2}
							vectorEffect='non-scaling-stroke'
						/>
						: null
				}
			</g>
		</g>
	);
};
