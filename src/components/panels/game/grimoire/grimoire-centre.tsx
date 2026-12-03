import * as stylex from '@stylexjs/stylex';
import type { DayTimer } from '../../../../hooks/use-day-timer.ts';
import { palette } from '../../../../tokens.stylex.ts';
import { useDayTimerRemaining } from '../../../../hooks/use-day-timer.ts';

interface Props {
	timer: DayTimer;
}

// Uses the clock ring's coordinate space; the gauge sits outside the teeth but inside the player seats
const SIZE = 512;
const STROKE = 20;
const RADIUS = 254;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const styles = stylex.create({
	gauge: {
		position: 'absolute',
		left: '26%', // The middle of the seat ring, as in seat-ring.tsx
		top: '26%',
		width: '48%',
		height: '48%',
		overflow: 'visible',
		pointerEvents: 'none'
	},
	arc: {
		stroke: palette.controlFacePrimary
	}
});

export const GrimoireCentre = (props: Props) => {
	const remaining = useDayTimerRemaining(props.timer);
	const running = props.timer.endsAt !== null;
	const fraction = props.timer.duration > 0 ? Math.min(1, Math.max(0, remaining / props.timer.duration)) : 0;

	if (!running) {
		return null;
	}

	return (
		<svg {...stylex.props(styles.gauge)} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden='true'>
			<circle
				cx={SIZE / 2}
				cy={SIZE / 2}
				r={RADIUS}
				fill='none'
				{...stylex.props(styles.arc)}
				strokeWidth={STROKE}
				strokeLinecap='round'
				strokeDasharray={CIRCUMFERENCE}
				strokeDashoffset={CIRCUMFERENCE * (1 - fraction)}
				transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
			/>
		</svg>
	);
};
