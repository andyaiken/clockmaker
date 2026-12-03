import { ArrowUpToLine, RotateCcw, RotateCw } from 'lucide-react';
import { AlertLogic } from '../../../../logic/alert-logic.ts';
import { AlignmentType } from '../../../../enums/alignment-type.ts';
import { Button } from '../../../controls/button.tsx';
import { Callout } from '../../../controls/callout.tsx';
import { CharacterPanel } from '../../character-panel.tsx';
import { Chips } from '../../../controls/chips.tsx';
import { ConfirmButton } from '../../../controls/confirm-button.tsx';
import { Divider } from '../../../controls/divider.tsx';
import { Expander } from '../../../controls/expander.tsx';
import type { Game } from '../../../../models/game.ts';
import { GameLogic } from '../../../../logic/game-logic.ts';
import { PhaseLogic } from '../../../../logic/phase-logic.ts';
import type { Player } from '../../../../models/player.ts';
import { PlayerRemindersPanel } from '../player-reminders-panel.tsx';
import { PlayerState } from '../../../../enums/player-state.ts';
import type { Reveal } from '../../../../models/reveal.ts';
import { RevealBuilder } from '../../reveal/reveal-builder.tsx';
import { RoleType } from '../../../../enums/role-type.ts';
import { Segmented } from '../../../controls/segmented.tsx';
import { Spacer } from '../../../controls/spacer.tsx';
import { Text } from '../../../controls/text.tsx';
import { TextBox } from '../../../controls/textbox.tsx';
import { useState } from 'react';

interface Props {
	game: Game;
	player: Player;
	onChange: (game: Game) => void;
	onShowReveal: (reveal: Reveal) => void;
}

// Everything about one player: their character, editing them, their reminders and showing them things
export const PlayerSidebar = (props: Props) => {
	const player = props.player;
	// A death waiting to be confirmed, because an ability might change it
	const [ pendingDeath, setPendingDeath ] = useState<{ state: PlayerState, alerts: string[] } | null>(null);

	return (
		<Spacer>
			{
				player.character ?
					<CharacterPanel character={player.character} />
					: null
			}
			{
				player.character?.role === RoleType.Traveller ?
					<ConfirmButton
						label='Remove Traveller'
						confirmLabel={`Remove ${player.name}`}
						onConfirm={() => props.onChange(PhaseLogic.removePlayer(props.game, player.id))}
					/>
					: null
			}
			<Expander label='Edit'>
				<Spacer>
					<Text>Player name</Text>
					<TextBox
						value={player.name}
						onChange={name => props.onChange(PhaseLogic.setPlayerName(props.game, player.id, name))}
					/>
					<Expander label='Change character'>
						<Chips
							options={GameLogic.getAvailableCharacters(props.game).map(c => ({ id: c.id, label: c.name, role: c.role }))}
							selectedIDs={player.character ? [ player.character.id ] : []}
							onToggle={id => props.onChange(PhaseLogic.changeCharacter(props.game, player.id, id))}
						/>
					</Expander>
					<Text>Alignment</Text>
					<Segmented
						options={[ AlignmentType.Good, AlignmentType.Evil ].map(alignment => ({ id: alignment, label: alignment }))}
						selectedID={player.alignment}
						onChange={id => {
							if (id !== AlignmentType.Good && id !== AlignmentType.Evil) {
								throw new Error(`Unknown alignment: ${id}`);
							}
							props.onChange(PhaseLogic.setAlignment(props.game, player.id, id));
						}}
					/>
					<Text>State</Text>
					<Segmented
						options={[
							{ id: PlayerState.Alive, label: 'Alive' },
							{ id: PlayerState.DeadWithGhostVote, label: 'Dead, ghost vote' },
							{ id: PlayerState.DeadWithoutGhostVote, label: 'Dead, vote used' }
						]}
						selectedID={pendingDeath?.state ?? player.state}
						onChange={id => {
							// Abilities that might change this death (eg the Mayor's) are shown before it's marked
							const alerts = AlertLogic.getManualDeathAlerts(props.game, player.id);
							if ((id !== PlayerState.Alive) && (alerts.length > 0)) {
								setPendingDeath({ state: id as PlayerState, alerts: alerts });
							} else {
								setPendingDeath(null);
								props.onChange(PhaseLogic.setPlayerState(props.game, player.id, id as PlayerState));
							}
						}}
					/>
					{
						pendingDeath ?
							<>
								{pendingDeath.alerts.map(a => <Callout key={a} type='warning'><Text>{a}</Text></Callout>)}
								<Spacer orientation='horizontal'>
									<Button
										type='danger'
										label='Mark dead'
										onClick={() => {
											props.onChange(PhaseLogic.setPlayerState(props.game, player.id, pendingDeath.state));
											setPendingDeath(null);
										}}
									/>
									<Button label='Cancel' onClick={() => setPendingDeath(null)} />
								</Spacer>
							</>
							: null
					}
					<Text>Seat</Text>
					<Spacer orientation='horizontal'>
						<Button icon={RotateCcw} label='Move anticlockwise' disabled={props.game.players.length < 2} onClick={() => props.onChange(PhaseLogic.movePlayer(props.game, player.id, 'anticlockwise'))} />
						<Button icon={RotateCw} label='Move clockwise' disabled={props.game.players.length < 2} onClick={() => props.onChange(PhaseLogic.movePlayer(props.game, player.id, 'clockwise'))} />
						<Button icon={ArrowUpToLine} label='Put at top' disabled={props.game.players.indexOf(player) === (props.game.topSeat ?? 0)} onClick={() => props.onChange({ ...props.game, topSeat: props.game.players.indexOf(player) })} />
					</Spacer>
				</Spacer>
			</Expander>
			{
				player.death ?
					<>
						<Divider />
						<Text type='h3'>Death</Text>
						<Text>{PhaseLogic.getLabel(player.death.phase)}</Text>
						<TextBox
							value={player.death.cause}
							onChange={cause => props.onChange(PhaseLogic.setCauseOfDeath(props.game, player.id, cause))}
						/>
					</>
					: null
			}
			{
				player.bluffs ?
					<>
						<Divider />
						<Text type='h3'>Bluffs</Text>
						<Text>{player.bluffs.map(c => c.name).join(', ') || 'Shown no characters'}</Text>
					</>
					: null
			}
			<Divider />
			<PlayerRemindersPanel game={props.game} player={player} onChange={props.onChange} />
			<Divider />
			<Expander label='Show to player'>
				<RevealBuilder key={player.id} game={props.game} player={player} onShow={props.onShowReveal} />
			</Expander>
		</Spacer>
	);
};
