import * as stylex from '@stylexjs/stylex';
import { type LoadingItem, LoadingLogic } from '../logic/loading-logic';
import { type ReactNode, useSyncExternalStore } from 'react';
import { type Seat, SeatRing } from './panels/seat-ring';
import { font, palette, space } from '../tokens.stylex';
import { Button } from './controls/button';
import { ClockMechanism } from './panels/clock-mechanism/clock-mechanism';
import { RefreshCw } from 'lucide-react';
import clockRing from '../assets/clock-ring.svg';

interface Props {
	children: ReactNode;
}

const rotateClockRing = stylex.keyframes({
	from: { transform: 'rotate(-5.625deg)' },
	to: { transform: 'rotate(354.375deg)' }
});

const styles = stylex.create({
	page: {
		position: 'fixed',
		inset: 0,
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		gap: space.xl,
		padding: space.xl,
		textAlign: 'center',
		backgroundColor: palette.background,
		color: palette.text,
		fontSize: font.base
	},
	grimoire: {
		position: 'relative',
		width: 'min(640px, 80vw, 70vh)',
		aspectRatio: '1 / 1',
		pointerEvents: 'none'
	},
	ring: {
		position: 'absolute',
		left: '26%', // The middle of the seat ring, as in seat-ring.tsx
		top: '26%',
		width: '48%',
		height: '48%',
		transform: 'rotate(-5.625deg)',
		animationName: {
			'default': rotateClockRing,
			'@media (prefers-reduced-motion: reduce)': 'none'
		},
		animationDuration: '60s',
		animationTimingFunction: 'linear',
		animationIterationCount: 'infinite'
	},
	message: {
		maxWidth: '32rem',
		minHeight: '1.5em'
	},
	dimmed: {
		color: palette.textDimmed
	}
});

const getSeat = (item: LoadingItem): Seat => ({
	id: item.id,
	name: item.label,
	character: item.state === 'loaded' ? { name: item.detail, role: item.role } : null,
	dead: false,
	ghostVote: false,
	reminders: [],
	badge: item.state === 'failed' ?
		(item.saved ? { label: 'Saved copy', detail: null, tone: 'dim' } : { label: 'Unavailable', detail: null, tone: 'warning' })
		: null,
	selected: false,
	target: false,
	highlighted: item.state === 'loaded',
	dimmed: item.state === 'pending'
});

// Holds back the app while it fetches the official game data and the third-party scripts, lighting a wedge of the
// grimoire as each one lands. With a saved copy of the official data it never waits long, and opens offline;
// the first time, it needs the official data, and offers a retry if that can't be fetched.
export const LoadingScreen = (props: Props) => {
	const state = useSyncExternalStore(LoadingLogic.subscribe, LoadingLogic.getState);

	if (state.phase === 'ready') {
		return props.children;
	}

	const settled = state.items.filter(i => i.state !== 'pending').length;

	return (
		<div {...stylex.props(styles.page)}>
			<div aria-hidden='true' {...stylex.props(styles.grimoire)}>
				<SeatRing
					seats={state.items.map(getSeat)}
					topSeat={0}
					centre={
						<>
							<ClockMechanism />
							<img src={clockRing} alt='' {...stylex.props(styles.ring)} />
						</>
					}
				/>
			</div>
			{
				state.phase === 'error' ?
					<>
						<div role='alert' {...stylex.props(styles.message)}>
							Grimwright couldn't get the official character data it needs to start, including the night order. Check your connection and try again. Once loaded, the data is cached for offline use.
						</div>
						<Button type='primary' label='Try again' icon={RefreshCw} onClick={LoadingLogic.retry} />
					</>
					:
					<div role='status' {...stylex.props(styles.message, styles.dimmed)}>
						Loading game data… {settled} of {state.items.length}
					</div>
			}
		</div>
	);
};
