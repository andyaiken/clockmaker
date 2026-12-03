import type { Alert, AlertEvent } from '../models/alert';
import { AlignmentType } from '../enums/alignment-type';
import type { Character } from '../models/character';
import { CharacterLogic } from './character-logic';
import { EffectType } from '../enums/effect-type';
import type { Game } from '../models/game';
import { GameLogic } from './game-logic';
import { ModifierType } from '../enums/modifier-type';
import { PhaseType } from '../enums/phase-type';
import type { Player } from '../models/player';
import type { PlayerModifier } from '../models/modifier';
import { PlayerState } from '../enums/player-state';
import { RoleType } from '../enums/role-type';

export class AlertLogic {
	// Abilities the Storyteller should remember now that these players are about to meet this event (eg die, or be nominated),
	// as one line each: the characters' alerts, and any reminder on them that protects them
	static getAlerts = (game: Game, events: AlertEvent[], playerIDs: string[]): string[] => {
		const abilities = AlertLogic.getAbilities(game);
		const targets = GameLogic.getPlayers(game, playerIDs);

		return targets.flatMap(target => {
			const lines: string[] = [];
			const alerted: string[] = [];

			abilities.forEach(({ owner, character }) => {
				AlertLogic.getCharacterAlerts(character)
					.filter(a => a.events.some(e => events.includes(e)))
					.filter(a => AlertLogic.isSubject(game, a, owner, target) && AlertLogic.meetsCondition(game, a, owner))
					.forEach(a => {
						lines.push(AlertLogic.describe(game, owner, character, target, a.subject.type === 'self', a.text));
						alerted.push(owner.id);
					});
			});

			// Reminders that protect them (eg the Monk's or the Soldier's), unless that ability has already been mentioned
			AlertLogic.getProtections(game, target, events)
				.filter(({ owner }) => !alerted.includes(owner.id))
				.forEach(({ owner, modifier }) => {
					if (owner.character) {
						lines.push(AlertLogic.describe(game, owner, owner.character, target, owner.id === target.id, modifier.data.text));
					}
				});

			return lines;
		}).filter((line, n, all) => all.indexOf(line) === n);
	};

	// What a night kill by this player's ability counts as: always a death at night, and a Demon's kill if they are a Demon
	// A death the Storyteller marks by hand (not from a choice or an execution): at night it might be the Demon's doing,
	// so the Demon's alerts are included too, which are all worded as 'if'
	static getManualDeathEvents = (game: Game): AlertEvent[] => {
		switch (game.phase.type) {
			case PhaseType.Night:
				return [ 'night_death', 'demon_kill' ];
			case PhaseType.Day:
				return [ 'day_death' ];
			default:
				return [];
		}
	};

	// The alerts to show before marking a living player dead by hand
	static getManualDeathAlerts = (game: Game, playerID: string): string[] => {
		const player = GameLogic.findPlayer(game, playerID);
		return player && (player.state === PlayerState.Alive) ? AlertLogic.getAlerts(game, AlertLogic.getManualDeathEvents(game), [ playerID ]) : [];
	};

	static getNightKillEvents = (game: Game, killerID: string | null): AlertEvent[] => {
		const killer = GameLogic.findPlayer(game, killerID);
		return killer?.character?.role === RoleType.Demon ? [ 'night_death', 'demon_kill' ] : [ 'night_death' ];
	};

	// Every living player's character, any character whose ability they have gained (eg the Philosopher's),
	// and the Fabled and Loric in the game
	private static getAbilities = (game: Game) => {
		const abilities: { owner: Player, character: Character }[] = [];

		game.players
			.filter(p => GameLogic.isActive(game, p) && p.character)
			.forEach(p => {
				abilities.push({ owner: p, character: p.character! });

				const own = p.character!.modifiers
					.filter(m => (m.type === ModifierType.PlayerModifier) && (m.data.type === 'self'))
					.flatMap(m => m.type === ModifierType.PlayerModifier ? m.data.effects : []);
				[ ...own, ...GameLogic.getEffectsOnPlayer(game, p) ]
					.flatMap(e => (e.type === EffectType.HasTheAbilityOf) && e.data.characterID ? [ e.data.characterID ] : [])
					.map(id => GameLogic.findCharacter(game, id))
					.filter(c => c !== null)
					.forEach(c => abilities.push({ owner: p, character: c }));
			});

		game.otherCharacters.forEach(c => abilities.push({ owner: GameLogic.getOtherCharacterOwner(c), character: c }));

		return abilities;
	};

	// A character copied into a game before alerts existed has none of its own, so use the built-in character's
	private static getCharacterAlerts = (character: Character): Alert[] => {
		return character.alerts ?? CharacterLogic.getCharacters().find(c => c.id === character.id)?.alerts ?? [];
	};

	private static isSubject = (game: Game, alert: Alert, owner: Player, target: Player) => {
		const subject = alert.subject;
		switch (subject.type) {
			case 'self':
				return owner.id === target.id;
			case 'neighbours':
				return GameLogic.getLivingNeighbours(game, owner).some(p => p.id === target.id);
			case 'ally':
				return (owner.id !== target.id) && (owner.alignment === target.alignment);
			case 'anyone':
				return true;
			case 'is':
				return (subject.role === AlignmentType.Good) || (subject.role === AlignmentType.Evil)
					? target.alignment === subject.role
					: target.character?.role === subject.role;
			case 'reminder':
				return !!GameLogic.findPlayerModifier(game, owner.id, subject.modifierID)?.data.playerIDs.includes(target.id);
			case 'character':
				return target.character?.id === subject.characterID;
		}
	};

	private static meetsCondition = (game: Game, alert: Alert, owner: Player) => {
		const alive = GameLogic.getAlivePlayers(game);
		switch (alert.condition) {
			case null:
				return true;
			case 'good_neighbours': {
				const neighbours = GameLogic.getLivingNeighbours(game, owner);
				return (neighbours.length > 0) && neighbours.every(p => p.alignment === AlignmentType.Good);
			}
			case 'five_alive':
				return alive.filter(p => p.character?.role !== RoleType.Traveller).length >= 5;
			case 'more_than_three_alive':
				return alive.length > 3;
		}
	};

	// Reminders placed on this player by living players, or their own character's, that protect them from this kind of death
	private static getProtections = (game: Game, target: Player, events: AlertEvent[]) => {
		// Any death other than an execution counts as being killed by an ability
		const atNight = events.includes('night_death') || events.includes('demon_kill') || events.includes('day_death');
		const byExecution = events.includes('execution');
		if (!atNight && !byExecution) {
			return [];
		}

		const own = (target.character?.modifiers ?? [])
			.filter(m => (m.type === ModifierType.PlayerModifier) && (m.data.type === 'self'))
			.map(m => ({ owner: target, modifier: m as PlayerModifier }));
		const placed = GameLogic.getModifiersOnPlayer(game, target)
			.filter(pm => GameLogic.isActive(game, pm.player))
			.map(pm => ({ owner: pm.player, modifier: pm.modifier }));

		return [ ...own, ...placed ]
			.filter(({ modifier }) => modifier.data.effects.some(e =>
				(e.type === EffectType.IsProtected) && ((atNight && e.data.fromMurder) || (byExecution && e.data.fromExecution))))
			.filter(({ owner, modifier }, n, all) => all.findIndex(x => (x.owner.id === owner.id) && (x.modifier.id === modifier.id)) === n);
	};

	// eg 'Tea Lady (Ann), for Bob: ...', with a note if the ability might not be working
	private static describe = (game: Game, owner: Player, character: Character, target: Player, isSelf: boolean, text: string) => {
		const seated = game.players.some(p => p.id === owner.id);
		const source = seated ? `${character.name} (${owner.name})` : character.name;
		const subject = isSelf ? '' : `, for ${target.name}`;
		const effects = seated ? GameLogic.getEffectsOnPlayer(game, owner) : [];
		const impaired = effects.some(e => e.type === EffectType.IsDrunk)
			? 'drunk'
			: (effects.some(e => e.type === EffectType.IsPoisoned) ? 'poisoned' : null);
		const note = impaired ? ` (${owner.name} is ${impaired}, so this might not apply.)` : '';
		return `${source}${subject}: ${text}${note}`;
	};
}
