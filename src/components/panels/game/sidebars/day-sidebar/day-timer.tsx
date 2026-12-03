import * as stylex from '@stylexjs/stylex';
import { type DayTimer as DayTimerState, useDayTimerRemaining } from '../../../../../hooks/use-day-timer.ts';
import { Play, Square, Timer } from 'lucide-react';
import { font, palette, space } from '../../../../../tokens.stylex.ts';
import { Alarm } from '../../../../../logic/alarm.ts';
import { Button } from '../../../../controls/button.tsx';
import { Stepper } from '../../../../controls/stepper.tsx';
import { Text } from '../../../../controls/text.tsx';

interface Props {
	timer: DayTimerState;
	onTimerChange: (timer: DayTimerState) => void;
}

const styles = stylex.create({
	row: {
		display: 'flex',
		alignItems: 'center',
		gap: space.md
	},
	icon: {
		flexShrink: 0,
		color: palette.textDimmed
	},
	time: {
		flex: '1 1 auto',
		fontSize: font.xxl,
		fontWeight: '700',
		lineHeight: 1,
		fontVariantNumeric: 'tabular-nums'
	},
	grow: {
		flex: '1 1 auto',
		display: 'flex',
		alignItems: 'center',
		gap: space.sm
	}
});

// The day timer, at the top of the day's sidebar: set and start it, or watch it run down and stop it
export const DayTimer = (props: Props) => {
	const remaining = useDayTimerRemaining(props.timer);
	const seconds = Math.max(0, Math.ceil(remaining));
	const time = `${Math.floor(seconds / 60)}:${`${seconds % 60}`.padStart(2, '0')}`;
	const running = props.timer.endsAt !== null;

	return (
		<div {...stylex.props(styles.row)}>
			<Timer size={22} aria-hidden='true' {...stylex.props(styles.icon)} />
			{
				running ?
					<>
						<div role='timer' aria-live='off' aria-label='Time left' {...stylex.props(styles.time)}>{time}</div>
						<Button icon={Square} label='Stop' onClick={() => props.onTimerChange({ ...props.timer, endsAt: null })} />
					</>
					:
					<>
						<div {...stylex.props(styles.grow)}>
							<Stepper label='Minutes' value={props.timer.duration / 60} min={1} onChange={minutes => props.onTimerChange({ duration: minutes * 60, endsAt: null })} />
							<Text type='dimmed'>min</Text>
						</div>
						<Button
							icon={Play}
							label='Start'
							onClick={() => {
								Alarm.prime();
								props.onTimerChange({ ...props.timer, endsAt: Date.now() + (props.timer.duration * 1000) });
							}}
						/>
					</>
			}
		</div>
	);
};
