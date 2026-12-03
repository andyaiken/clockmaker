import * as stylex from '@stylexjs/stylex';
import { BookOpen, CircleHelp, Play, Plus, Settings } from 'lucide-react';
import { MIN_SCREEN_HEIGHT, MIN_SCREEN_WIDTH, useScreenFit } from '../../hooks/use-screen-fit';
import { font, palette, radius, shadow, space } from '../../tokens.stylex';
import { Button } from '../controls/button';
import { Callout } from '../controls/callout';
import { Center } from '../controls/center';
import { ClockMechanism } from '../panels/clock-mechanism/clock-mechanism';
import type { Game } from '../../models/game';
import { GameLogic } from '../../logic/game-logic';
import { PhaseLogic } from '../../logic/phase-logic';
import { PlayerState } from '../../enums/player-state';
import { SeatRing } from '../panels/seat-ring';
import { SettingsPanel } from '../panels/settings-panel';
import { Sheet } from '../controls/sheet';
import { Spacer } from '../controls/spacer';
import { Text } from '../controls/text';
import ccc from '../../assets/ccc.png';
import clockRing from '../../assets/clock-ring.svg';
import { useState } from 'react';

interface Props {
	game: Game | null;
	onSetPage: (page: string) => void;
}

const rotateClockRing = stylex.keyframes({
	from: { transform: 'rotate(-5.625deg)' },
	to: { transform: 'rotate(354.375deg)' }
});

const styles = stylex.create({
	landingPage: {
		height: '100%',
		width: '100%',
		overflow: 'hidden',
		padding: space.huge,
		display: 'flex',
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		gap: '60px',
		backgroundColor: palette.background,
		color: palette.text
	},
	side: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.xxxl,
		width: '400px'
	},
	brand: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		gap: space.lg
	},
	title: {
		fontSize: '50px',
		fontWeight: '700',
		letterSpacing: '-0.01em'
	},
	actions: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.md
	},
	// The less-used ways in, side by side under the main actions
	secondary: {
		display: 'flex',
		justifyContent: 'center',
		gap: space.sm
	},
	// The saved game, with starting another under it
	gameColumn: {
		width: 'min(460px, 45vw)',
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'stretch',
		gap: space.lg
	},
	// The saved game, ready to carry on with one tap
	card: {
		appearance: 'none',
		margin: 0,
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'stretch',
		gap: space.lg,
		padding: space.xl,
		borderWidth: '1px',
		borderStyle: 'solid',
		borderColor: palette.controlBorder,
		borderRadius: radius.xlarge,
		backgroundColor: {
			'default': palette.controlFace,
			':hover': { 'default': null, '@media (hover: hover)': palette.controlFaceHighlight }
		},
		color: palette.text,
		fontFamily: 'inherit',
		textAlign: 'left',
		cursor: 'pointer',
		boxShadow: shadow.medium,
		outline: {
			'default': 'none',
			':focus-visible': `3px solid ${palette.controlBorderHighlight}`
		},
		transform: {
			'default': null,
			':active': 'scale(0.99)'
		}
	},
	thumbnail: {
		position: 'relative',
		width: '100%',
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
		animationDuration: '600s',
		animationTimingFunction: 'linear',
		animationIterationCount: 'infinite'
	},
	// With no saved game, the clock itself fills the space the game card would take
	clock: {
		position: 'relative',
		width: 'min(560px, 45vw, 80vh)',
		aspectRatio: '1 / 1',
		pointerEvents: 'none'
	},
	// Scaled up from the seat ring's middle box, so the clock fills its own square
	clockFace: {
		position: 'absolute',
		inset: '-54.1667%' // 26 / 48 of the clock's own width on each side
	},
	cardText: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: space.md
	},
	phase: {
		fontSize: font.xxl,
		fontWeight: '700'
	},
	resume: {
		display: 'inline-flex',
		alignItems: 'center',
		gap: space.sm,
		padding: `${space.md} ${space.xl}`,
		borderRadius: radius.large,
		backgroundColor: palette.controlFacePrimary,
		color: palette.textLight,
		fontWeight: '600',
		fontSize: font.base
	},
	disclaimerLink: {
		color: palette.textHighlight
	}
});

export const LandingPage = (props: Props) => {
	const game = props.game;
	const [ showSettings, setShowSettings ] = useState(false);
	const screenFit = useScreenFit();

	return (
		<div {...stylex.props(styles.landingPage)}>
			<div {...stylex.props(styles.side)}>
				<div {...stylex.props(styles.brand)}>
					<span {...stylex.props(styles.title)}>Grimwright</span>
				</div>
				{
					screenFit === 'portrait' ?
						<Callout type='warning'>Grimwright is laid out for a screen held sideways. Turn it to landscape before you start.</Callout>
						:
						screenFit === 'small' ?
							<Callout type='warning'>This screen is smaller than Grimwright is designed for ({MIN_SCREEN_WIDTH} × {MIN_SCREEN_HEIGHT} or larger), so some parts of a game may be cramped or cut off.</Callout>
							: null
				}
				<div {...stylex.props(styles.actions)}>
					{game === null ? <Button type='primary' icon={Plus} label='New Game' onClick={() => props.onSetPage('setup')} /> : null}
					<Button icon={BookOpen} label='Scripts & Characters' onClick={() => props.onSetPage('browse')} />
				</div>
				<div {...stylex.props(styles.secondary)}>
					<Button type='quiet' icon={Settings} label='Settings' onClick={() => setShowSettings(true)} />
					<Button type='quiet' icon={CircleHelp} label='Help' onClick={() => props.onSetPage('help')} />
				</div>
				<Callout type='information'>
					<Spacer>
						<Text>Grimwright is a community-made app and is not affiliated with, endorsed by, or sponsored by The Pandemonium Institute or Blood on the Clocktower.</Text>
						<Text>Visit the official website: <a href='https://www.bloodontheclocktower.com' target='_blank' rel='noopener noreferrer' {...stylex.props(styles.disclaimerLink)}>bloodontheclocktower.com</a>.</Text>
					</Spacer>
				</Callout>
				<Center>
					<img src={ccc} style={{ width: '60%' }} />
				</Center>
			</div>
			{
				game ?
					<div {...stylex.props(styles.gameColumn)}>
						<button
							type='button'
							aria-label={`Resume the game: ${PhaseLogic.getLabel(game.phase)}, ${game.script.name}`}
							{...stylex.props(styles.card)}
							onClick={() => props.onSetPage('game')}
						>
							{/* Names only, so a glance at the home screen gives nothing away */}
							<div aria-hidden='true' {...stylex.props(styles.thumbnail)}>
								<SeatRing
									seats={game.players.map(p => ({
										id: p.id,
										name: p.name,
										character: null,
										dead: p.state !== PlayerState.Alive,
										ghostVote: false,
										reminders: [],
										badge: null,
										selected: false,
										target: false,
										highlighted: false
									}))}
									topSeat={game.topSeat ?? 0}
									privacy={true}
									centre={
										<>
											<ClockMechanism />
											<img src={clockRing} alt='' {...stylex.props(styles.ring)} />
										</>
									}
								/>
							</div>
							<div {...stylex.props(styles.cardText)}>
								<div>
									<div {...stylex.props(styles.phase)}>{PhaseLogic.getLabel(game.phase)}</div>
									<Text type='dimmed'>{game.script.name} · {GameLogic.getAlivePlayers(game).length} of {game.players.length} alive</Text>
								</div>
								<span {...stylex.props(styles.resume)}><Play size={18} aria-hidden='true' />Resume</span>
							</div>
						</button>
						<Button icon={Plus} label='Start a new game' block={true} onClick={() => props.onSetPage('setup')} />
					</div>
					:
					<div aria-hidden='true' {...stylex.props(styles.clock)}>
						<div {...stylex.props(styles.clockFace)}>
							<ClockMechanism />
							<img src={clockRing} alt='' {...stylex.props(styles.ring)} />
						</div>
					</div>
			}
			{showSettings ? <Sheet title='Settings' onClose={() => setShowSettings(false)}><SettingsPanel /></Sheet> : null}
		</div>
	);
};
