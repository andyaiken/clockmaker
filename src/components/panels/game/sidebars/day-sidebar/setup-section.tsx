import * as stylex from '@stylexjs/stylex';
import { ChevronRight, Drama, type LucideIcon, Tags, UserPen } from 'lucide-react';
import { NightRail, type RailItem } from '../night-sidebar/night-rail.tsx';
import { palette, radius, space } from '../../../../../tokens.stylex.ts';
import { Button } from '../../../../controls/button.tsx';
import { Callout } from '../../../../controls/callout.tsx';
import { Chips } from '../../../../controls/chips.tsx';
import { CompactCharacterPanel } from '../../../compact-character-panel.tsx';
import { Expander } from '../../../../controls/expander.tsx';
import type { Game } from '../../../../../models/game.ts';
import { GameLogic } from '../../../../../logic/game-logic.ts';
import { Group } from '../../../../controls/group.tsx';
import { ModifierPanel } from '../../../modifier/modifier-panel.tsx';
import { PhaseLogic } from '../../../../../logic/phase-logic.ts';
import { PhaseType } from '../../../../../enums/phase-type.ts';
import { SeatingLogic } from '../../../../../logic/seating-logic.ts';
import { SetupLogic } from '../../../../../logic/setup-logic.ts';
import type { SetupSelection } from '../../../../../models/setup-selection.ts';
import { Spacer } from '../../../../controls/spacer.tsx';
import { TargetOutline } from '../../../../controls/target-outline.tsx';
import { Text } from '../../../../controls/text.tsx';
import { TextBox } from '../../../../controls/textbox.tsx';
import { useState } from 'react';

interface Props {
	game: Game;
	setupSelection: SetupSelection | null;
	onSetupSelectionChange: (selection: SetupSelection | null) => void;
	onChange: (game: Game) => void;
}

const styles = stylex.create({
	setup: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.md
	},
	characters: {
		display: 'grid',
		gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
		gap: space.xs
	},
	// A modifier waiting to be placed on a seat during setup
	modifierCard: {
		padding: `${space.md} ${space.md}`,
		borderWidth: '1px',
		borderStyle: 'solid',
		borderColor: palette.controlBorder,
		borderRadius: radius.medium,
		backgroundColor: palette.controlFace
	},
	reminderRow: {
		display: 'grid',
		gridTemplateRows: '1fr',
		opacity: 1,
		transition: {
			'default': 'opacity 180ms ease, grid-template-rows 250ms ease 120ms',
			'@media (prefers-reduced-motion: reduce)': 'none'
		}
	},
	reminderRowDone: {
		gridTemplateRows: '0fr',
		opacity: 0
	},
	reminderInner: {
		minHeight: 0,
		overflow: 'hidden'
	},
	reminderContent: {
		paddingBottom: space.md
	}
});

type Step = 'names' | 'characters' | 'reminders';

const steps: { id: Step, title: string, icon: LucideIcon }[] = [
	{ id: 'names', title: 'Player Names', icon: UserPen },
	{ id: 'characters', title: 'Assign Characters', icon: Drama },
	{ id: 'reminders', title: 'Add Reminders', icon: Tags }
];

// Naming the players, seating the bag and placing setup reminders, as three steps on a rail; Begin Game is in the panel's footer
export const SetupSection = (props: Props) => {
	const players = props.game.players;
	const named = players.filter(p => !SetupLogic.isDefaultName(p.name)).length;
	const mods = SetupLogic.getSetupModifiers(props.game);
	const unplaced = SetupLogic.getUnplacedModifiers(props.game).length;

	const done: Record<Step, boolean> = {
		names: named === players.length,
		characters: props.game.bag.length === 0,
		reminders: (props.game.bag.length === 0) && SetupLogic.isSetupComplete(props.game)
	};

	// Opens on the first step that isn't done yet, then stays where the Storyteller puts it
	const [ step, setStep ] = useState<Step>(() => steps.find(s => !done[ s.id ])?.id ?? 'reminders');

	if (props.game.phase.type !== PhaseType.Setup) {
		return null;
	}

	const goTo = (id: Step) => {
		// A character or reminder picked on one step means nothing on another
		props.onSetupSelectionChange(null);
		setStep(id);
	};

	const details: Record<Step, string> = {
		names: done.names ? 'All named' : `${named} of ${players.length}`,
		characters: done.characters ? 'All seated' : `${props.game.bag.length} to seat`,
		reminders: done.reminders ? (mods.length > 0 ? 'All placed' : 'None needed') : (props.game.bag.length > 0 ? 'After seating' : `${unplaced} to place`)
	};

	const railItems: RailItem[] = steps.map(s => ({
		id: s.id,
		monogram: null,
		icon: s.icon,
		role: null,
		title: s.title,
		detail: details[ s.id ],
		complete: done[ s.id ]
	}));

	const next = steps[ steps.findIndex(s => s.id === step) + 1 ];
	const nextButton = next ? <Button type={done[ step ] ? 'primary' : 'default'} icon={ChevronRight} label={`Next: ${next.title}`} onClick={() => goTo(next.id)} /> : null;

	const getNames = () => {
		const duplicates = SetupLogic.getDuplicateNames(props.game);

		// Return moves on to the next seat clockwise, so names can be typed straight round the table
		const focusSeat = (index: number) => {
			const field = document.getElementById(`player-name-${index}`);
			if (field) {
				field.focus();
			} else if (document.activeElement instanceof HTMLElement) {
				document.activeElement.blur();
			}
		};

		return (
			<>
				<Text>Name the players in seating order, clockwise from seat 1. Return moves to the next seat.</Text>
				{
					players.map((player, index) => (
						<TextBox
							key={player.id}
							id={`player-name-${index}`}
							value={SetupLogic.isDefaultName(player.name) ? '' : player.name}
							placeholder={`Seat ${index + 1}`}
							maxLength={30}
							enterKeyHint={index < players.length - 1 ? 'next' : 'done'}
							onChange={name => props.onChange(PhaseLogic.setPlayerName(props.game, player.id, name.trim() === '' ? `Seat ${index + 1}` : name))}
							onEnter={() => focusSeat(index + 1)}
						/>
					))
				}
				{duplicates.map(name => <Callout key={name} type='warning'>More than one player is called {name}.</Callout>)}
			</>
		);
	};

	const getCharacters = () => {
		const seatingProblems = SeatingLogic.getProblems(props.game);
		const seatingGuided = (props.game.bag.length > 0) && (props.setupSelection?.type === 'character')
			&& (SeatingLogic.getSuggestedPlayerIDs(props.game, props.setupSelection.characterID) !== null);

		return (
			<>
				{
					seatingProblems.map(problem => (
						<Callout key={`${problem.character.id}-${problem.text}`} type='warning'>
							Seating can't be met: {problem.character.name}: {problem.text}
						</Callout>
					))
				}
				{
					props.game.bag.length > 0 ?
						<>
							<Text>Select a character, then select a player seat.</Text>
							<Button
								label='Assign remaining characters randomly'
								onClick={() => {
									props.onSetupSelectionChange(null);
									props.onChange(SetupLogic.finishSeating(props.game, SeatingLogic.assignRandomly(props.game)));
								}}
							/>
							{seatingGuided ? <Text type='dimmed'>Outlined seats keep the seating modifiers possible.</Text> : null}
							<div {...stylex.props(styles.characters)}>
								{props.game.bag.filter((c, n, all) => all.findIndex(x => x.id === c.id) === n).map(character => {
									const selected = props.setupSelection?.type === 'character'
										&& props.setupSelection.characterID === character.id;
									// Copies of the same character share a card (eg Village Idiots), which says how many are left to seat
									const copies = props.game.bag.filter(c => c.id === character.id).length;
									return (
										<TargetOutline
											key={character.id}
											clickable={true}
											outlined={selected}
											onClick={() => props.onSetupSelectionChange(selected
												? null
												: {
													type: 'character',
													characterID: character.id
												})}
										>
											<CompactCharacterPanel character={character} copies={copies} />
										</TargetOutline>
									);
								})}
							</div>
						</>
						:
						<Callout type='information'>Every character has a seat.</Callout>
				}
			</>
		);
	};

	const getReminders = () => {
		if (props.game.bag.length > 0) {
			return <Callout type='information'>Seat every character first: the reminders to place depend on who is in play.</Callout>;
		}
		if (mods.length === 0) {
			return <Callout type='information'>No reminders need placing for these characters.</Callout>;
		}
		const isSelected = (ownerID: string, modifierID: string) => props.setupSelection?.type === 'modifier'
			&& props.setupSelection.playerID === ownerID
			&& props.setupSelection.modifierID === modifierID;

		const getModifier = ({ player: owner, modifier }: typeof mods[ number ]) => {
			const selected = isSelected(owner.id, modifier.id);
			return (
				<div key={`${owner.id}-${modifier.id}`} {...stylex.props(styles.setup)}>
					<TargetOutline
						clickable={true}
						outlined={selected}
						onClick={() => props.onSetupSelectionChange(selected
							? null
							: {
								type: 'modifier',
								playerID: owner.id,
								modifierID: modifier.id
							})}
					>
						<div {...stylex.props(styles.modifierCard)}>
							<ModifierPanel modifier={modifier} owner={owner.name} game={props.game} display='summary' />
						</div>
					</TargetOutline>
					{
						(modifier.data.chooseCharacterInBag ? [] : GameLogic.getCharacterEffects(modifier)).map(effect => (
							<Chips
								key={effect.id}
								options={GameLogic.getCharacterEffectOptions(props.game, effect.data.restrictions).map(c => ({ id: c.id, label: c.name, role: c.role }))}
								selectedIDs={effect.data.characterID ? [ effect.data.characterID ] : []}
								onToggle={id => {
									const updated = GameLogic.setEffectCharacter(props.game, owner.id, modifier.id, effect.id, effect.data.characterID === id ? '' : id);
									const updatedModifier = SetupLogic.findSetupModifier(updated, {
										type: 'modifier',
										playerID: owner.id,
										modifierID: modifier.id
									});
									props.onChange(updated);
									if (selected && !SetupLogic.isModifierPlaced(modifier) && updatedModifier && SetupLogic.isModifierPlaced(updatedModifier.modifier)) {
										props.onSetupSelectionChange(null);
									}
								}}
							/>
						))
					}
				</div>
			);
		};

		const placed = mods.filter(m => SetupLogic.isModifierPlaced(m.modifier));
		const pending = mods.filter(m => !SetupLogic.isModifierPlaced(m.modifier));

		return (
			<>
				<div>
					<div aria-hidden={pending.length === 0} {...stylex.props(styles.reminderRow, pending.length === 0 && styles.reminderRowDone)}>
						<div {...stylex.props(styles.reminderInner)}>
							<div {...stylex.props(styles.reminderContent)}>
								<Text>Select a reminder, then select a player seat to assign or remove it.</Text>
							</div>
						</div>
					</div>
					{mods.map(m => {
						const complete = SetupLogic.isModifierPlaced(m.modifier);
						return (
							<div key={`${m.player.id}-${m.modifier.id}`} inert={complete} aria-hidden={complete} {...stylex.props(styles.reminderRow, complete && styles.reminderRowDone)}>
								<div {...stylex.props(styles.reminderInner)}>
									<div {...stylex.props(styles.reminderContent)}>{getModifier(m)}</div>
								</div>
							</div>
						);
					})}
				</div>
				{pending.length === 0 ? <Callout type='information'>Every reminder is in place.</Callout> : null}
				{
					placed.length > 0 ?
						<Expander label={`Placed (${placed.length})`}>
							<Spacer>{placed.map(getModifier)}</Spacer>
						</Expander>
						: null
				}
			</>
		);
	};

	return (
		<div {...stylex.props(styles.setup)}>
			<Text type='h2'>Setup</Text>
			<NightRail label='Setup steps' fill={true} items={railItems} selectedID={step} onSelect={id => goTo(id as Step)} />
			<Group>
				<Spacer>
					<Text type='h3'>{steps.find(s => s.id === step)?.title}</Text>
					{step === 'names' ? getNames() : null}
					{step === 'characters' ? getCharacters() : null}
					{step === 'reminders' ? getReminders() : null}
					{nextButton}
				</Spacer>
			</Group>
		</div>
	);
};
