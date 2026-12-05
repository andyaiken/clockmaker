import type { Game, PhaseSnapshot } from '../models/game';
import { AlignmentType } from '../enums/alignment-type';
import { CharacterLogic } from './character-logic';
import { DayLogic } from './day-logic';
import { DraftLogic } from './draft-logic';
import { EffectType } from '../enums/effect-type';
import { Factory } from './factory';
import { GameLogic } from './game-logic';
import { HistoryLogic } from './history-logic';
import { PhaseLogic } from './phase-logic';
import { PhaseType } from '../enums/phase-type';
import type { Player } from '../models/player';
import type { PlayerModifier } from '../models/modifier';
import { PlayerState } from '../enums/player-state';
import { RoleType } from '../enums/role-type';

// One thing to tell the table, and the players it's about, so they can be picked out on the circle
export interface DebriefLine {
	text: string;
	// eg 'Was poisoned', or who voted
	note: string | null;
	playerIDs: string[];
}

export interface DebriefSection {
	heading: string;
	lines: DebriefLine[];
}

const line = (text: string, playerIDs: string[] = [], note: string | null = null): DebriefLine => ({ text: text, note: note, playerIDs: playerIDs });

// After the game: stepping back through it, phase by phase, so the Storyteller can tell the table what really happened
export class DebriefLogic {
	static isFinished = (game: Game) => game.phase.type === PhaseType.Finished;

	// Keeps the grimoire as it stood when the game ended, then moves to the Finished phase
	static finishGame = (game: Game, winner: AlignmentType | null): Game => {
		if (DebriefLogic.isFinished(game)) {
			return game;
		}
		const recorded = HistoryLogic.recordSnapshot(game);
		return {
			...recorded,
			phase: Factory.createPhase({ type: PhaseType.Finished }),
			result: { winner: winner, endedIn: game.phase }
		};
	};

	// Picks the game up again where it was finished
	static resumeGame = (game: Game): Game => {
		if (!game.result) {
			return game;
		}
		const resumed: Game = { ...game, phase: game.result.endedIn };
		delete resumed.result;
		return resumed;
	};

	static setWinner = (game: Game, winner: AlignmentType | null): Game => {
		return game.result ? { ...game, result: { ...game.result, winner: winner } } : game;
	};

	// Every phase with a snapshot, in the order they were played: Setup, Night 1, Day 1, Night 2, ...
	static getSteps = (game: Game): PhaseSnapshot[] => {
		const order = (s: PhaseSnapshot) => s.phase.type === PhaseType.Setup ? 0 : (s.phase.number * 2) + (s.phase.type === PhaseType.Day ? 1 : 0);
		return [ ...HistoryLogic.getSnapshots(game) ]
			.filter(s => s.phase.type !== PhaseType.Finished)
			.sort((a, b) => order(a) - order(b));
	};

	static getCommentary = (game: Game, index: number): DebriefSection[] => {
		const steps = DebriefLogic.getSteps(game);
		const step = steps[ index ];
		if (!step) {
			return [];
		}
		const now = HistoryLogic.getGameAt(game, step);
		const before = index > 0 ? HistoryLogic.getGameAt(game, steps[ index - 1 ]) : null;

		const sections: DebriefSection[] = [];
		switch (step.phase.type) {
			case PhaseType.Setup:
				sections.push(DebriefLogic.getDraft(game));
				sections.push(DebriefLogic.getCharacters(now));
				sections.push(DebriefLogic.getSetupReminders(now));
				sections.push(DebriefLogic.getBluffs(game));
				break;
			case PhaseType.Night:
				sections.push(DebriefLogic.getWakes(game, now, step.phase.number));
				break;
			case PhaseType.Day:
				sections.push(DebriefLogic.getNominations(game, now, step.phase.number));
				break;
		}
		if (before) {
			sections.push(DebriefLogic.getChanges(before, now));
			sections.push(DebriefLogic.getReminderChanges(before, now));
		}

		return sections.filter(s => s.lines.length > 0);
	};

	private static describe = (player: Player) => player.character ? `${player.name} (${player.character.name})` : player.name;

	// Who was what, team by team
	private static getCharacters = (game: Game): DebriefSection => {
		const lines: DebriefLine[] = [];
		[ RoleType.Demon, RoleType.Minion, RoleType.Outsider, RoleType.Townsfolk, RoleType.Traveller ].forEach(role => {
			const players = game.players.filter(p => p.character?.role === role);
			if (players.length > 0) {
				lines.push(line(`${CharacterLogic.getPlural(role)}: ${players.map(DebriefLogic.describe).join(', ')}`, players.map(p => p.id)));
			}
		});
		// A player on the other team from their character, eg a good Minion
		game.players
			.filter(p => p.character && CharacterLogic.getAlignment(p.character.role) && (CharacterLogic.getAlignment(p.character.role) !== p.alignment))
			.forEach(p => lines.push(line(`${DebriefLogic.describe(p)} is ${p.alignment}`, [ p.id ])));
		if (game.otherCharacters.length > 0) {
			lines.push(line(`Fabled and Loric: ${game.otherCharacters.map(c => c.name).join(', ')}`));
		}
		return { heading: 'Characters', lines: lines };
	};

	// Sushi Buffet: what each seat was offered, any mulligans, what they drafted, and who was secretly a hidden character
	private static getDraft = (game: Game): DebriefSection => {
		const names = (ids: string[]) => ids.map(CharacterLogic.getName).join(', ');
		const lines = DraftLogic.getSeatsInOrder(game).map(({ seat, player }) => {
			const parts = seat.offers.map(o => o.mulligan === 0 ? `offered ${names(o.characterIDs)}` : `mulliganed for ${names(o.characterIDs)}`);
			const believedID = DraftLogic.getBelievedID(player);
			const draftedID = believedID ?? player.character?.id ?? null;
			if (seat.skipped) {
				parts.push(player.character ? `given the ${player.character.name} by the Storyteller` : 'skipped');
			} else if (draftedID) {
				parts.push(`drafted the ${CharacterLogic.getName(draftedID)}`);
			}
			if (seat.hiddenAs) {
				parts.push(`secretly the ${CharacterLogic.getName(seat.hiddenAs)}`);
			}
			return line(`${player.name}: ${parts.join('; ') || 'didn\'t draft'}`, [ player.id ]);
		});
		return { heading: 'Draft', lines: lines };
	};

	private static getBluffs = (game: Game): DebriefSection => {
		const lines: DebriefLine[] = [];
		if (game.bluffs.length > 0) {
			lines.push(line(`Demon bluffs: ${game.bluffs.map(c => c.name).join(', ')}`));
		}
		const demonIDs = game.bluffs.map(c => c.id).join(',');
		game.players
			.filter(p => p.bluffs && (p.bluffs.map(c => c.id).join(',') !== demonIDs))
			.forEach(p => lines.push(line(`${p.name} was shown: ${(p.bluffs ?? []).map(c => c.name).join(', ') || 'nothing'}`, [ p.id ])));
		return { heading: 'Bluffs', lines: lines };
	};

	// Every reminder on the circle, with the character it was chosen as, eg the Drunk's Townsfolk
	private static getPlacedReminders = (game: Game) => {
		const placed: { key: string, owner: Player | null, modifier: PlayerModifier, target: Player }[] = [];
		const add = (owner: Player | null, modifier: PlayerModifier) => {
			modifier.data.playerIDs.forEach(id => {
				const target = game.players.find(p => p.id === id);
				if (target) {
					placed.push({ key: `${owner?.id ?? 'st'}-${modifier.id}-${id}`, owner: owner, modifier: modifier, target: target });
				}
			});
		};
		GameLogic.getPlayerModifiers(game).forEach(pm => add(pm.player, pm.modifier));
		game.modifiers.forEach(m => add(null, m));
		return placed;
	};

	private static describeReminder = (game: Game, reminder: { owner: Player | null, modifier: PlayerModifier, target: Player }) => {
		const owner = reminder.owner ? (reminder.owner.id === reminder.target.id ? null : DebriefLogic.describe(reminder.owner)) : 'Storyteller';
		const characters = GameLogic.getCharacterEffects(reminder.modifier)
			.filter(e => e.data.characterID)
			.map(e => {
				const name = CharacterLogic.getName(e.data.characterID);
				switch (e.type) {
					case EffectType.BelievesTheyAre:
						return `believes they are the ${name}`;
					case EffectType.IsMadAs:
						return `mad as the ${name}`;
					default:
						return `has the ${name} ability`;
				}
			});
		const secret = GameLogic.getSecretText(reminder.modifier);
		const label = secret ? `${reminder.modifier.label} “${secret}”` : reminder.modifier.label;
		return {
			text: `${label}: ${DebriefLogic.describe(reminder.target)}${characters.length > 0 ? `, who ${characters.join(', ')}` : ''}`,
			note: owner ? `From ${owner}` : null,
			playerIDs: [ reminder.target.id, ...(reminder.owner && game.players.some(p => p.id === reminder.owner?.id) ? [ reminder.owner.id ] : []) ]
		};
	};

	private static getSetupReminders = (game: Game): DebriefSection => {
		return {
			heading: 'Reminders',
			lines: DebriefLogic.getPlacedReminders(game).map(r => DebriefLogic.describeReminder(game, r))
		};
	};

	// What each woken player chose or was shown, and whether they were drunk or poisoned at the time
	private static getWakes = (game: Game, now: Game, number: number): DebriefSection => {
		const night = game.history.nights.find(n => n.number === number);
		const records = HistoryLogic.getNightRecords(game, number);
		const lines = (night?.steps ?? []).map((record, n) => {
			const player = record.playerID ? now.players.find(p => p.id === record.playerID) ?? null : null;
			const states = player ? GameLogic.getStateLabels(now, player).filter(s => s !== 'Protected') : [];
			return line(
				records[ n ],
				[ ...(record.playerID ? [ record.playerID ] : []), ...record.playerIDs ],
				states.length > 0 ? `${states.join(' and ')}: this may not have been true` : null
			);
		});
		return { heading: 'Wakes', lines: lines };
	};

	// Players are described as they were that day
	private static getNominations = (game: Game, now: Game, number: number): DebriefSection => {
		const day = game.history.days.find(d => d.number === number);
		const name = (id: string) => {
			const player = now.players.find(p => p.id === id) ?? game.players.find(p => p.id === id);
			return player ? DebriefLogic.describe(player) : '?';
		};
		const lines: DebriefLine[] = (day?.nominations ?? []).map(n => line(
			`${name(n.nominatorID)} ${n.isExile ? 'called for the exile of' : 'nominated'} ${name(n.nomineeID)}: ${n.votes} ${n.votes === 1 ? 'vote' : 'votes'}`,
			[ n.nominatorID, n.nomineeID ],
			n.voterIDs.length > 0 ? `Voted: ${n.voterIDs.map(id => game.players.find(p => p.id === id)?.name ?? '?').join(', ')}` : null
		));
		if (day) {
			const executed = DayLogic.getExecutedPlayerIDs(day).flatMap(id => now.players.find(p => p.id === id) ?? game.players.filter(p => p.id === id));
			executed.forEach(p => lines.push(line(`${DebriefLogic.describe(p)} was executed`, [ p.id ])));
			if (executed.length === 0) {
				lines.push(line('Nobody was executed'));
			}
			DayLogic.getExiledPlayerIDs(day).forEach(id => lines.push(line(`${name(id)} was exiled`, [ id ])));
		}
		return { heading: 'Nominations', lines: lines };
	};

	// Deaths, new characters and changes of team since the step before
	private static getChanges = (before: Game, now: Game): DebriefSection => {
		const lines: DebriefLine[] = [];
		now.players.forEach(p => {
			const was = before.players.find(b => b.id === p.id);
			if (!was) {
				lines.push(line(`${DebriefLogic.describe(p)} joined the game`, [ p.id ]));
				return;
			}
			const wasAlive = was.state === PlayerState.Alive;
			const isAlive = p.state === PlayerState.Alive;
			if (wasAlive && !isAlive) {
				lines.push(line(`${DebriefLogic.describe(p)} died`, [ p.id ], p.death?.cause ?? null));
			} else if (!wasAlive && isAlive) {
				lines.push(line(`${DebriefLogic.describe(p)} came back to life`, [ p.id ]));
			}
			if ((was.character?.id ?? null) !== (p.character?.id ?? null)) {
				lines.push(line(`${p.name} became the ${p.character?.name ?? 'nothing'}`, [ p.id ], was.character ? `Was the ${was.character.name}` : null));
			}
			if (was.alignment !== p.alignment) {
				lines.push(line(`${p.name} turned ${p.alignment}`, [ p.id ]));
			}
		});
		before.players
			.filter(b => !now.players.some(p => p.id === b.id))
			.forEach(b => lines.push(line(`${DebriefLogic.describe(b)} left the game`)));
		now.otherCharacters
			.filter(c => !before.otherCharacters.some(b => b.id === c.id))
			.forEach(c => lines.push(line(`The ${c.name} was added`)));
		return { heading: 'What changed', lines: lines };
	};

	// Reminders put on the circle, and taken off it, since the step before
	private static getReminderChanges = (before: Game, now: Game): DebriefSection => {
		const was = DebriefLogic.getPlacedReminders(before);
		const is = DebriefLogic.getPlacedReminders(now);
		const placed = is.filter(r => !was.some(w => w.key === r.key)).map(r => DebriefLogic.describeReminder(now, r));
		const removed = was.filter(w => !is.some(r => r.key === w.key)).map(w => {
			const described = DebriefLogic.describeReminder(before, w);
			return { ...described, note: described.note ? `Taken off · ${described.note}` : 'Taken off' };
		});
		return { heading: 'Reminders', lines: [ ...placed, ...removed ] };
	};

	// The label shown for a step, eg 'Night 2'
	static getStepLabel = (step: PhaseSnapshot) => PhaseLogic.getLabel(step.phase);

	static getWinnerLabel = (winner: AlignmentType | null) => {
		switch (winner) {
			case AlignmentType.Good:
				return 'Good wins';
			case AlignmentType.Evil:
				return 'Evil wins';
			default:
				return 'No winner chosen';
		}
	};
}
