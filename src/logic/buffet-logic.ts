import type { Character } from '../models/character';
import { CharacterLogic } from './character-logic';
import { Factory } from './factory';
import type { Game } from '../models/game';
import { GameLogic } from './game-logic';
import { PhaseLogic } from './phase-logic';
import type { Player } from '../models/player';
import { RoleType } from '../enums/role-type';
import { ScriptLogic } from './script-logic';
import { Utility } from '../utils/utility';

// The rules of the modes where players pick their own characters (Whale Buffet and Sushi Buffet)
export class BuffetLogic {
	// The Storyteller's own Drunk reminder, for a player the Storyteller decides is drunk (eg a second player to pick the same character)
	static storytellerDrunkID = '_storyteller_drunk';

	// Characters that can be bluffs: good characters from the pool that a player could have picked, so a bluff never gives itself away
	// (nobody can pick a banned or hidden character)
	static getBluffCandidates = (game: Pick<Game, 'script'>) => {
		return ScriptLogic.getCharacters(game.script)
			.filter(c => [ RoleType.Townsfolk, RoleType.Outsider ].includes(c.role) && !c.buffet?.banned && !CharacterLogic.isHidden(c));
	};

	// Adds random bluffs, up to the count, from good pool characters that aren't already bluffs
	static fillBluffs = (candidates: Character[], bluffIDs: string[], count: number) => {
		return [
			...bluffIDs,
			...Utility.shuffle(candidates.filter(c => !bluffIDs.includes(c.id))).slice(0, Math.max(0, count - bluffIDs.length)).map(c => c.id)
		];
	};

	// The players who picked a character
	static getPickedBy = (game: Game, characterID: string) => {
		return game.players.filter(p => p.character?.id === characterID);
	};

	// Characters picked by more than one player, with the players who picked each, in seat order
	static getDuplicates = (game: Game): { character: Character, players: Player[] }[] => {
		return game.players
			.flatMap(p => p.character ? [ p.character ] : [])
			.filter((c, n, all) => all.findIndex(x => x.id === c.id) === n)
			.map(c => ({ character: c, players: BuffetLogic.getPickedBy(game, c.id) }))
			.filter(d => d.players.length > 1);
	};

	static isStorytellerDrunk = (game: Game, playerID: string) => {
		return game.modifiers.some(m => (m.id === BuffetLogic.storytellerDrunkID) && m.data.playerIDs.includes(playerID));
	};

	// Puts the Storyteller's Drunk reminder on a player, or takes it off; it makes them drunk through the usual effects
	static setStorytellerDrunk = (game: Game, playerID: string, drunk: boolean): Game => {
		if (!drunk) {
			return GameLogic.removeStorytellerModifier(game, BuffetLogic.storytellerDrunkID, playerID);
		}
		if (BuffetLogic.isStorytellerDrunk(game, playerID)) {
			return game;
		}
		const existing = game.modifiers.find(m => m.id === BuffetLogic.storytellerDrunkID);
		const modifier = existing ?? Factory.createPlayerModifier({
			id: BuffetLogic.storytellerDrunkID,
			label: 'Drunk',
			type: 'assigned',
			text: 'The Storyteller has made this player drunk.',
			max: null,
			effects: [ Factory.createEffectIsDrunk({ id: `${BuffetLogic.storytellerDrunkID}_effect` }) ]
		});
		const placed = { ...modifier, data: { ...modifier.data, playerIDs: [ ...modifier.data.playerIDs, playerID ] } };
		return {
			...game,
			modifiers: existing ? game.modifiers.map(m => m.id === existing.id ? placed : m) : [ ...game.modifiers, placed ]
		};
	};

	// Whale Buffet: the Storyteller asks a player to pick again, because their pick might not be fun.
	// Their pick is cleared, and evil learns on Night 1 which characters were reconsidered
	static askToReconsider = (game: Game, playerID: string): Game => {
		const player = game.players.find(p => p.id === playerID);
		const character = player?.character;
		if (!player || !character) {
			return game;
		}
		const reconsidered = game.reconsidered;
		const updated: Game = {
			...game,
			reconsidered: reconsidered.includes(character.id) ? reconsidered : [ ...reconsidered, character.id ],
			players: game.players.map(p => p.id === playerID ? { ...p, character: null } : p)
		};
		return PhaseLogic.addLog(updated, `${player.name} was asked to reconsider the ${character.name}`);
	};

	// The Storyteller can take a character off the reconsidered list, so evil isn't told about it
	static removeReconsidered = (game: Game, characterID: string): Game => {
		return { ...game, reconsidered: game.reconsidered.filter(id => id !== characterID) };
	};

	// Bluffs chosen before the picks were known that a player has since picked
	static getBluffsInPlay = (game: Game) => {
		return game.bluffs.filter(b => game.players.some(p => p.character?.id === b.id));
	};

	// Swaps a bluff for another good pool character that isn't in play or already a bluff; with none left, the bluff goes
	static redrawBluff = (game: Game, characterID: string): Game => {
		const replacement = Utility.shuffle(BuffetLogic.getBluffCandidates(game)
			.filter(c => !game.players.some(p => p.character?.id === c.id) && !game.bluffs.some(b => b.id === c.id)))[ 0 ];
		return {
			...game,
			bluffs: replacement
				? game.bluffs.map(b => b.id === characterID ? Utility.copy(replacement) : b)
				: game.bluffs.filter(b => b.id !== characterID)
		};
	};
}
