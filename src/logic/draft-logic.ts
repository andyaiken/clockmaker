import type { DraftOffer, DraftPrompt, DraftSeat, DraftSettings, DraftState } from '../models/draft';
import { type NewGameData, SetupLogic } from './setup-logic';
import { AlignmentType } from '../enums/alignment-type';
import type { BagAdjustment } from '../models/bag-adjustment';
import { BagAdjustmentType } from '../enums/bag-adjustment-type';
import { BuffetLogic } from './buffet-logic';
import type { Character } from '../models/character';
import { CharacterLogic } from './character-logic';
import { EffectType } from '../enums/effect-type';
import type { Game } from '../models/game';
import { GameLogic } from './game-logic';
import { ModifierType } from '../enums/modifier-type';
import { PhaseLogic } from './phase-logic';
import type { Player } from '../models/player';
import { RoleType } from '../enums/role-type';
import type { Script } from '../models/script';
import { ScriptLogic } from './script-logic';
import { SeatingLogic } from './seating-logic';
import { Utility } from '../utils/utility';

// How the Storyteller brings a hidden character into the draft:
// premark: a seat is marked before it drafts, and is offered what it believes it is (eg the Lunatic, offered Demons);
// reserve: a slot of its own type is held, and a drafted player is turned into it (eg the Marionette, from a Townsfolk);
// convert: a drafted player is turned into it, and the counts follow (eg the Drunk, from a Townsfolk)
export type HiddenFlow = 'premark' | 'reserve' | 'convert';

const evilRoles = [ RoleType.Minion, RoleType.Demon ];
const goodRoles = [ RoleType.Townsfolk, RoleType.Outsider ];

// Sushi Buffet: each player drafts a character from a few they are offered, of the type their seat was dealt
export class DraftLogic {
	static getDefaultSettings = (script: Script): DraftSettings => {
		return {
			mulligans: '3-2-1',
			recycle: false,
			ivory: false,
			jinxes: 'reduce',
			linked: 'adds',
			duplicates: 'none',
			hiddenIDs: DraftLogic.getHiddenInPool(script).map(c => c.id),
			tor: false,
			torIncludedIDs: []
		};
	};

	// Whether the pool has fewer than three characters to offer per seat of some type, so the draft will run short unless unchosen characters come back
	static isPoolSmall = (script: Script, counts: Record<RoleType, number>, settings: DraftSettings) => {
		const pool = ScriptLogic.getCharacters(script).filter(c => !c.buffet?.banned && !CharacterLogic.isHidden(c) && !DraftLogic.isLeftOutByTor(settings, c));
		return SetupLogic.dealtRoles.some(r => pool.filter(c => c.buffet?.pickableBy ? c.buffet.pickableBy.includes(r) : c.role === r).length < counts[ r ] * 3);
	};

	// The characters in the pool that Tor leaves out unless the Storyteller puts them back (eg the Magician)
	static getTorExcludedInPool = (script: Script) => {
		return ScriptLogic.getCharacters(script).filter(c => c.buffet?.torExcluded && !c.buffet.banned && !CharacterLogic.isHidden(c));
	};

	// Whether Tor keeps this character out of the draft
	static isLeftOutByTor = (settings: DraftSettings, character: Character) => {
		return settings.tor && !!character.buffet?.torExcluded && !settings.torIncludedIDs.includes(character.id);
	};

	// The hidden characters (eg the Drunk) in the pool
	static getHiddenInPool = (script: Script) => {
		return ScriptLogic.getCharacters(script).filter(CharacterLogic.isHidden);
	};

	// What a hidden character believes it is (eg the Drunk, a Townsfolk), as roles
	static getBelievedRoles = (character: Character): RoleType[] => {
		const types = character.modifiers
			.flatMap(m => m.type === ModifierType.PlayerModifier ? m.data.effects : [])
			.flatMap(e => e.type === EffectType.BelievesTheyAre ? e.data.restrictions.types : []);
		return [ RoleType.Townsfolk, RoleType.Outsider, RoleType.Minion, RoleType.Demon ].filter(r =>
			types.includes(r) || types.includes(CharacterLogic.getAlignment(r) ?? AlignmentType.Good));
	};

	// A hidden character that believes it's evil has to be marked before its seat drafts, as only evil seats are offered evil characters.
	// One that's evil but believes it's good keeps a slot of its own type until a good player is turned into it.
	// Otherwise a drafted player can simply be turned into it.
	static getHiddenFlow = (character: Character): HiddenFlow => {
		const believed = DraftLogic.getBelievedRoles(character);
		if ((believed.length > 0) && believed.every(r => evilRoles.includes(r))) {
			return 'premark';
		}
		return CharacterLogic.getAlignment(character.role) === AlignmentType.Evil ? 'reserve' : 'convert';
	};

	// Offers start at 3, and each mulligan gives fewer
	static getSchedule = (settings: DraftSettings): number[] => {
		switch (settings.mulligans) {
			case '3-2-1':
				return [ 3, 2, 1 ];
			case '3-1':
				return [ 3, 1 ];
			case 'none':
				return [ 3 ];
		}
	};

	// #region Starting the draft

	// A new Sushi Buffet game: the seats are dealt their types, holding back a slot for each hidden character that needs one
	static createGame = (data: NewGameData & { playerNames: string[] | null }): Game => {
		const settings = data.draftSettings ?? DraftLogic.getDefaultSettings(data.script);
		// Each slot held back is dealt as a Townsfolk instead, until a drafted player is turned into the hidden character
		const changes = { ...data.roleCountChanges };
		const reserved: string[] = [];
		settings.hiddenIDs
			.map(CharacterLogic.getCharacter)
			.filter(c => DraftLogic.getHiddenFlow(c) === 'reserve')
			.forEach(c => {
				if (SetupLogic.getDealCounts(data.players, changes)[ c.role ] > 0) {
					changes[ c.role ] = (changes[ c.role ] ?? 0) - 1;
					reserved.push(c.id);
				}
			});

		const game = SetupLogic.createGame({ ...data, roleCountChanges: changes });
		const draft: DraftState = {
			settings: settings,
			order: DraftLogic.getClockwiseOrder(game),
			seats: game.players.map(p => DraftLogic.createSeat(p.id)),
			rejectedIDs: [],
			counts: SetupLogic.getDealCounts(data.players, changes),
			prompts: [],
			reserved: reserved
		};
		// A re-rack starts from the Storyteller's own counts, not the ones with slots held back
		const { roleCountChanges: _, ...rest } = game;
		return {
			...rest,
			...(SetupLogic.hasRoleCountChanges(data.roleCountChanges) ? { roleCountChanges: { ...data.roleCountChanges } } : {}),
			draft: draft
		};
	};

	private static createSeat = (playerID: string): DraftSeat => {
		return { playerID: playerID, offers: [], open: false, pickedID: null, pinnedIDs: [], hiddenAs: null, skipped: false, allowRejected: false };
	};

	// Clockwise from the seat at the top of the grimoire
	static getClockwiseOrder = (game: Game) => {
		const start = game.topSeat ?? 0;
		return game.players.map((_, n) => game.players[ (start + n) % game.players.length ].id);
	};

	// #endregion

	// #region Reading the draft

	static getSeat = (game: Game, playerID: string) => {
		return game.draft?.seats.find(s => s.playerID === playerID) ?? null;
	};

	static getSeatsInOrder = (game: Game): { seat: DraftSeat, player: Player }[] => {
		const draft = game.draft;
		if (!draft) {
			return [];
		}
		return draft.order.flatMap(id => {
			const seat = draft.seats.find(s => s.playerID === id);
			const player = game.players.find(p => p.id === id);
			return seat && player ? [ { seat, player } ] : [];
		});
	};

	// A seat is done once it has a character (drafted, or set by hand), or the Storyteller skipped it
	static isDone = (game: Game, seat: DraftSeat) => {
		return !!game.players.find(p => p.id === seat.playerID)?.character || seat.skipped;
	};

	// The first seat in the order that still has to draft
	static getCurrentSeat = (game: Game) => {
		return DraftLogic.getSeatsInOrder(game).find(({ seat }) => !DraftLogic.isDone(game, seat)) ?? null;
	};

	// A seat that hasn't started drafting, so its type can still change
	static isUntouched = (game: Game, seat: DraftSeat) => {
		return !DraftLogic.isDone(game, seat) && !seat.open && !seat.pickedID;
	};

	// The type a seat is offered: what it was dealt, or for a seat marked as a hidden character, what that character believes it is
	static getOfferRoles = (game: Game, seat: DraftSeat): RoleType[] => {
		if (seat.hiddenAs) {
			return DraftLogic.getBelievedRoles(CharacterLogic.getCharacter(seat.hiddenAs));
		}
		const player = game.players.find(p => p.id === seat.playerID);
		return player?.dealtRole ? [ player.dealtRole ] : [];
	};

	// Every character drafted so far, including a pick waiting to be accepted and what each hidden character believes it is
	static getDraftedIDs = (game: Game) => {
		return [
			...game.players.flatMap(p => p.character ? [ p.character.id ] : []),
			...game.players.flatMap(p => {
				const believed = DraftLogic.getBelievedID(p);
				return believed ? [ believed ] : [];
			}),
			...(game.draft?.seats ?? []).flatMap(s => s.pickedID ? [ s.pickedID ] : [])
		];
	};

	// The character a hidden character's player believes they are
	static getBelievedID = (player: Player) => {
		const ids = (player.character?.modifiers ?? [])
			.flatMap(m => m.type === ModifierType.PlayerModifier ? m.data.effects : [])
			.flatMap(e => (e.type === EffectType.BelievesTheyAre) && e.data.characterID ? [ e.data.characterID ] : []);
		return ids[ 0 ] ?? null;
	};

	// #endregion

	// #region Offers

	// The pool characters this seat could be offered, each with how likely it is to be drawn
	static getCandidates = (game: Game, seat: DraftSeat): { character: Character, weight: number }[] => {
		const draft = game.draft;
		if (!draft) {
			return [];
		}
		const settings = draft.settings;
		const roles = DraftLogic.getOfferRoles(game, seat);
		const pool = ScriptLogic.getCharacters(game.script);
		const draftedIDs = DraftLogic.getDraftedIDs(game);
		const drafted = draftedIDs.map(id => pool.find(c => c.id === id) ?? CharacterLogic.getCharacters().find(c => c.id === id)).filter(c => c !== undefined);
		const onScreen = seat.open ? (seat.offers[ seat.offers.length - 1 ]?.characterIDs ?? []) : [];
		const copyable = DraftLogic.getDuplicableRoles(game, drafted);

		const candidates = pool
			.filter(c => !c.buffet?.banned && !CharacterLogic.isHidden(c) && !DraftLogic.isLeftOutByTor(settings, c))
			.filter(c => roles.some(r => c.buffet?.pickableBy ? c.buffet.pickableBy.includes(r) : (c.role === r)))
			.filter(c => !onScreen.includes(c.id))
			.filter(c => settings.recycle || seat.allowRejected || !draft.rejectedIDs.includes(c.id))
			.filter(c => !draftedIDs.includes(c.id) || (settings.duplicates !== 'none') || copyable.includes(c.role))
			.filter(c => !settings.ivory || !c.buffet?.changesAlignment || !drafted.some(d => d.buffet?.changesAlignment))
			.filter(c => (settings.linked !== 'needs') || DraftLogic.getLinkedIDs(c, pool).every(id => draftedIDs.includes(id)))
			.map(c => {
				const jinxed = CharacterLogic.getJinxes([ c, ...drafted.filter(d => d.id !== c.id) ]).some(j => (j.character.id === c.id) || (j.other.id === c.id));
				return { character: c, weight: jinxed ? (settings.jinxes === 'reduce' ? 0.5 : (settings.jinxes === 'block' ? 0 : 1)) : 1 };
			})
			.filter(c => c.weight > 0);

		// More or Lots of duplicates: drafted characters make up at least a quarter or two fifths of the chances
		const share = settings.duplicates === 'more' ? 0.25 : (settings.duplicates === 'lots' ? 0.4 : 0);
		const isDuplicate = (c: Character) => draftedIDs.includes(c.id);
		const duplicateWeight = candidates.filter(c => isDuplicate(c.character)).reduce((sum, c) => sum + c.weight, 0);
		const otherWeight = candidates.filter(c => !isDuplicate(c.character)).reduce((sum, c) => sum + c.weight, 0);
		if ((share > 0) && (duplicateWeight > 0) && (otherWeight > 0) && (duplicateWeight / (duplicateWeight + otherWeight) < share)) {
			const scale = (share * otherWeight) / ((1 - share) * duplicateWeight);
			return candidates.map(c => isDuplicate(c.character) ? { ...c, weight: c.weight * scale } : c);
		}
		return candidates;
	};

	// Roles whose drafted characters a character like the Pope allows again
	private static getDuplicableRoles = (game: Game, drafted: Character[]) => {
		return [ ...drafted, ...game.otherCharacters ]
			.flatMap(c => c.modifiers)
			.flatMap(m => m.type === ModifierType.BagModifier ? m.data.adjustments : [])
			.flatMap(a => a.type === BagAdjustmentType.AllowDuplicates ? a.data.copy : []);
	};

	// The other pool characters this one needs in play (eg the Huntsman's Damsel)
	static getLinkedIDs = (character: Character, pool: Character[]) => {
		return DraftLogic.getAdjustments(character)
			.flatMap(a => (a.type === BagAdjustmentType.AddCharacter) && (a.data.characterID !== character.id) && pool.some(c => c.id === a.data.characterID) ? [ a.data.characterID ] : []);
	};

	private static getAdjustments = (character: Character): BagAdjustment[] => {
		return character.modifiers.flatMap(m => m.type === ModifierType.BagModifier ? m.data.adjustments : []);
	};

	// Draws a weighted offer, without replacement; rigged characters always appear
	static drawOffer = (candidates: { character: Character, weight: number }[], pinnedIDs: string[], size: number): string[] => {
		const chosen = pinnedIDs.slice(0, size);
		let left = candidates.filter(c => !chosen.includes(c.character.id));
		while ((chosen.length < size) && (left.length > 0)) {
			const total = left.reduce((sum, c) => sum + c.weight, 0);
			let roll = Math.random() * total;
			const next = left.find(c => {
				roll -= c.weight;
				return roll <= 0;
			}) ?? left[ left.length - 1 ];
			chosen.push(next.character.id);
			left = left.filter(c => c !== next);
		}
		// Rigged characters go in among the others, so a pinned one isn't always first
		return Utility.shuffle(chosen);
	};

	// Puts a new offer in front of the seat; returns null if there's nothing left to offer (the pool is exhausted)
	static makeOffer = (game: Game, playerID: string): Game | null => {
		const seat = DraftLogic.getSeat(game, playerID);
		if (!game.draft || !seat) {
			return null;
		}
		const candidates = DraftLogic.getCandidates(game, seat);
		const ids = DraftLogic.drawOffer(candidates, seat.pinnedIDs, DraftLogic.getSchedule(game.draft.settings)[ 0 ]);
		if (ids.length === 0) {
			return null;
		}
		return DraftLogic.updateSeat(game, playerID, s => ({ ...s, open: true, pinnedIDs: [], offers: [ ...s.offers, { characterIDs: ids, mulligan: 0 } ] }));
	};

	static getOpenOffer = (seat: DraftSeat): DraftOffer | null => {
		return seat.open ? (seat.offers[ seat.offers.length - 1 ] ?? null) : null;
	};

	// How many characters a mulligan would offer, or null if no mulligan is left
	static getMulliganSize = (game: Game, seat: DraftSeat) => {
		const offer = DraftLogic.getOpenOffer(seat);
		const schedule = game.draft ? DraftLogic.getSchedule(game.draft.settings) : [];
		return offer ? (schedule[ offer.mulligan + 1 ] ?? null) : null;
	};

	// Swaps the offer for a smaller one; the characters turned down don't come back unless Recycle is on
	static mulligan = (game: Game, playerID: string): Game => {
		const seat = DraftLogic.getSeat(game, playerID);
		const offer = seat ? DraftLogic.getOpenOffer(seat) : null;
		const size = seat ? DraftLogic.getMulliganSize(game, seat) : null;
		if (!game.draft || !seat || !offer || (size === null)) {
			return game;
		}
		const ids = DraftLogic.drawOffer(DraftLogic.getCandidates(game, seat), [], size);
		if (ids.length === 0) {
			return game;
		}
		const updated = DraftLogic.reject(game, offer.characterIDs);
		return DraftLogic.updateSeat(updated, playerID, s => ({ ...s, offers: [ ...s.offers, { characterIDs: ids, mulligan: offer.mulligan + 1 } ] }));
	};

	// The player picks from the offer; the Storyteller still has to accept it
	static pick = (game: Game, playerID: string, characterID: string): Game => {
		const seat = DraftLogic.getSeat(game, playerID);
		const offer = seat ? DraftLogic.getOpenOffer(seat) : null;
		if (!offer || !offer.characterIDs.includes(characterID)) {
			return game;
		}
		const updated = DraftLogic.reject(game, offer.characterIDs.filter(id => id !== characterID));
		return DraftLogic.updateSeat(updated, playerID, s => ({ ...s, open: false, pickedID: characterID }));
	};

	// The Storyteller turns the pick down: the seat drafts again, and the character doesn't come back unless Recycle is on
	static redraft = (game: Game, playerID: string): Game => {
		const seat = DraftLogic.getSeat(game, playerID);
		if (!seat) {
			return game;
		}
		const updated = DraftLogic.reject(game, [ ...(seat.pickedID ? [ seat.pickedID ] : []), ...(DraftLogic.getOpenOffer(seat)?.characterIDs ?? []) ]);
		return DraftLogic.updateSeat(updated, playerID, s => ({ ...s, open: false, pickedID: null }));
	};

	private static reject = (game: Game, ids: string[]): Game => {
		const draft = game.draft;
		return draft ? { ...game, draft: { ...draft, rejectedIDs: [ ...draft.rejectedIDs, ...ids.filter(id => !draft.rejectedIDs.includes(id)) ] } } : game;
	};

	static setPinned = (game: Game, playerID: string, ids: string[]): Game => {
		return DraftLogic.updateSeat(game, playerID, s => ({ ...s, pinnedIDs: ids }));
	};

	static setSkipped = (game: Game, playerID: string, skipped: boolean): Game => {
		return DraftLogic.updateSeat(DraftLogic.redraft(game, playerID), playerID, s => ({ ...s, skipped: skipped }));
	};

	static allowRejected = (game: Game, playerID: string): Game => {
		return DraftLogic.updateSeat(game, playerID, s => ({ ...s, allowRejected: true }));
	};

	// Moves a seat earlier (-1) or later (+1) in the draft order
	static move = (game: Game, playerID: string, delta: number): Game => {
		const draft = game.draft;
		if (!draft) {
			return game;
		}
		const from = draft.order.indexOf(playerID);
		const to = from + delta;
		if ((from === -1) || (to < 0) || (to >= draft.order.length)) {
			return game;
		}
		const order = [ ...draft.order ];
		[ order[ from ], order[ to ] ] = [ order[ to ], order[ from ] ];
		return { ...game, draft: { ...draft, order: order } };
	};

	private static updateSeat = (game: Game, playerID: string, update: (seat: DraftSeat) => DraftSeat): Game => {
		const draft = game.draft;
		return draft ? { ...game, draft: { ...draft, seats: draft.seats.map(s => s.playerID === playerID ? update(s) : s) } } : game;
	};

	// #endregion

	// #region Accepting a pick

	// The Storyteller accepts the pick: it becomes the seat's character (or what a marked hidden character believes it is),
	// and any change it makes to the counts waits for the Storyteller
	static accept = (game: Game, playerID: string): Game => {
		const seat = DraftLogic.getSeat(game, playerID);
		const player = game.players.find(p => p.id === playerID);
		const picked = seat?.pickedID ? GameLogic.findCharacter(game, seat.pickedID) : null;
		if (!game.draft || !seat || !player || !picked) {
			return game;
		}

		const character = seat.hiddenAs ? DraftLogic.withBelief(CharacterLogic.getCharacter(seat.hiddenAs), picked.id) : Utility.copy(picked);
		let updated: Game = { ...game, players: game.players.map(p => p.id === playerID ? { ...p, character: character } : p) };
		updated = PhaseLogic.addLog(updated, `${player.name} drafted the ${picked.name}`);

		// A hidden character isn't really what it believes, so its pick changes nothing
		if (!seat.hiddenAs) {
			const pool = ScriptLogic.getCharacters(game.script);
			const prompts: DraftPrompt[] = DraftLogic.getAdjustments(picked)
				.filter(a => DraftLogic.needsPrompt(game, picked, a, pool))
				.map((a, n) => ({ id: `${playerID}-${n}-${updated.history.log.length}`, playerID: playerID, characterID: picked.id, adjustment: a }));
			updated = { ...updated, draft: { ...updated.draft!, prompts: [ ...updated.draft!.prompts, ...prompts ] } };
		}
		return DraftLogic.finish(game, updated);
	};

	// Count changes are asked about; a linked character is only asked about if Linked is Adds and it's in the pool;
	// a character's own copies (eg Legion) and Pope-style duplicates work through the offers instead
	private static needsPrompt = (game: Game, character: Character, adjustment: BagAdjustment, pool: Character[]) => {
		switch (adjustment.type) {
			case BagAdjustmentType.ChangeRoleCount:
			case BagAdjustmentType.SetRoleCount:
			case BagAdjustmentType.ReplaceRole:
				return true;
			case BagAdjustmentType.AddCharacter:
				return (game.draft?.settings.linked === 'adds') && (adjustment.data.characterID !== character.id)
					&& (adjustment.data.copies !== 'majority') && pool.some(c => c.id === adjustment.data.characterID);
			case BagAdjustmentType.AllowDuplicates:
				return false;
		}
	};

	// The prompt's question, eg 'Baron: +2 Outsiders'
	static describePrompt = (prompt: DraftPrompt) => {
		const owner = CharacterLogic.getName(prompt.characterID);
		const a = prompt.adjustment;
		switch (a.type) {
			case BagAdjustmentType.ChangeRoleCount:
				return `${owner} changes the number of ${CharacterLogic.getPlural(a.data.role)}`;
			case BagAdjustmentType.SetRoleCount:
				return a.data.count === null
					? `${owner} sets the number of ${CharacterLogic.getPlural(a.data.role)}`
					: `${owner}: ${a.data.count} ${a.data.count === 1 ? a.data.role : CharacterLogic.getPlural(a.data.role)}`;
			case BagAdjustmentType.ReplaceRole:
				return `${owner}: every ${a.data.role} is the ${CharacterLogic.getName(a.data.characterID)}`;
			case BagAdjustmentType.AddCharacter:
				return `${owner} adds the ${CharacterLogic.getName(a.data.characterID)}: choose a seat still to draft for it`;
			case BagAdjustmentType.AllowDuplicates:
				return owner;
		}
	};

	// The choices for a count change, eg [ -1, 1 ] for the Godfather
	static getPromptOptions = (prompt: DraftPrompt): number[] => {
		const a = prompt.adjustment;
		switch (a.type) {
			case BagAdjustmentType.ChangeRoleCount:
				return a.data.options ?? [ -2, -1, 1, 2 ];
			case BagAdjustmentType.SetRoleCount:
				return a.data.count === null ? [ 0, 1, 2, 3, 4 ] : [ a.data.count ];
			default:
				return [];
		}
	};

	// Applies a count change: value is the change or count chosen; for a linked character, playerIDs are the seats that draft it
	static applyPrompt = (game: Game, promptID: string, value: number | null, playerIDs: string[] = []): Game => {
		const draft = game.draft;
		const prompt = draft?.prompts.find(p => p.id === promptID);
		if (!draft || !prompt) {
			return game;
		}
		const counts = { ...draft.counts };
		const shift = (role: RoleType, by: number) => {
			const change = Math.max(-counts[ role ], Math.min(by, counts[ RoleType.Townsfolk ] + (role === RoleType.Townsfolk ? by : 0)));
			counts[ role ] += change;
			if (role !== RoleType.Townsfolk) {
				counts[ RoleType.Townsfolk ] -= change;
			}
		};
		let updated: Game = game;
		const a = prompt.adjustment;
		switch (a.type) {
			case BagAdjustmentType.ChangeRoleCount:
				shift(a.data.role, value ?? 0);
				break;
			case BagAdjustmentType.SetRoleCount:
				shift(a.data.role, (value ?? counts[ a.data.role ]) - counts[ a.data.role ]);
				break;
			case BagAdjustmentType.ReplaceRole: {
				const role = CharacterLogic.getCharacter(a.data.characterID).role;
				counts[ role ] += counts[ a.data.role ];
				counts[ a.data.role ] = 0;
				break;
			}
			case BagAdjustmentType.AddCharacter: {
				const linked = CharacterLogic.getCharacter(a.data.characterID);
				shift(linked.role, playerIDs.length);
				// The seats are given the character straight away, without an offer
				updated = {
					...updated,
					players: updated.players.map(p => playerIDs.includes(p.id)
						? { ...p, character: Utility.copy(GameLogic.findCharacter(game, linked.id) ?? linked), dealtRole: linked.role, alignment: CharacterLogic.getAlignment(linked.role) ?? p.alignment }
						: p)
				};
				playerIDs.forEach(id => {
					const name = game.players.find(p => p.id === id)?.name ?? '';
					updated = PhaseLogic.addLog(updated, `${name} is the ${linked.name}, for the ${CharacterLogic.getName(prompt.characterID)}`);
				});
				break;
			}
		}
		updated = { ...updated, draft: { ...updated.draft!, counts: counts, prompts: updated.draft!.prompts.filter(p => p.id !== promptID) } };
		return DraftLogic.finish(game, DraftLogic.redeal(updated) ?? updated);
	};

	static skipPrompt = (game: Game, promptID: string): Game => {
		const draft = game.draft;
		return draft ? { ...game, draft: { ...draft, prompts: draft.prompts.filter(p => p.id !== promptID) } } : game;
	};

	// The seats still to draft that a linked character could go to
	static getLinkTargets = (game: Game) => {
		return DraftLogic.getSeatsInOrder(game).filter(({ seat }) => DraftLogic.isUntouched(game, seat) && !seat.hiddenAs).map(({ player }) => player);
	};

	// #endregion

	// #region Counts

	// How many seats are dealt each type right now
	static getDealtCounts = (game: Game) => {
		const counts = SetupLogic.getDealCounts(game.players.length);
		SetupLogic.dealtRoles.forEach(r => counts[ r ] = game.players.filter(p => p.dealtRole === r).length);
		return counts;
	};

	// Whether the seats are dealt the types the counts call for
	static countsMatch = (game: Game) => {
		const dealt = DraftLogic.getDealtCounts(game);
		return !game.draft || SetupLogic.dealtRoles.every(r => dealt[ r ] === game.draft!.counts[ r ]);
	};

	// Re-deals the seats still to draft so the types match the counts, changing as few seats as possible;
	// null if it can't be done, because too many seats of some type have already drafted
	static redeal = (game: Game): Game | null => {
		const draft = game.draft;
		if (!draft) {
			return null;
		}
		const free = DraftLogic.getSeatsInOrder(game).filter(({ seat }) => DraftLogic.isUntouched(game, seat) && !seat.hiddenAs).map(({ player }) => player);
		const fixed = game.players.filter(p => !free.includes(p));
		const need: Record<string, number> = {};
		SetupLogic.dealtRoles.forEach(r => need[ r ] = draft.counts[ r ] - fixed.filter(p => p.dealtRole === r).length);
		if (SetupLogic.dealtRoles.some(r => need[ r ] < 0) || (SetupLogic.dealtRoles.reduce((sum, r) => sum + need[ r ], 0) !== free.length)) {
			return null;
		}

		// Seats keep their type while it's still needed; the rest take the types that are short, at random
		const roles = new Map<string, RoleType>();
		const moving: Player[] = [];
		free.forEach(p => {
			if (p.dealtRole && (need[ p.dealtRole ] > 0)) {
				roles.set(p.id, p.dealtRole);
				need[ p.dealtRole ] -= 1;
			} else {
				moving.push(p);
			}
		});
		const short = SetupLogic.dealtRoles.flatMap(r => Array.from({ length: need[ r ] }, () => r));
		Utility.shuffle(moving).forEach((p, n) => roles.set(p.id, short[ n ]));

		let updated = game;
		roles.forEach((role, id) => {
			if (game.players.find(p => p.id === id)?.dealtRole !== role) {
				updated = SetupLogic.setDealtRole(updated, id, role);
			}
		});
		return updated;
	};

	// The Storyteller gives up on the counts and keeps the types the seats were dealt
	static keepDealtCounts = (game: Game): Game => {
		return game.draft ? { ...game, draft: { ...game.draft, counts: DraftLogic.getDealtCounts(game) } } : game;
	};

	// #endregion

	// #region Hidden characters

	// Marks a seat still to draft as a hidden character that believes it's evil (eg the Lunatic): it takes a slot of the hidden character's own type,
	// and is offered what it believes it is; null clears the mark
	static markHidden = (game: Game, playerID: string, hiddenID: string | null): Game => {
		const player = game.players.find(p => p.id === playerID);
		if (!game.draft || !player) {
			return game;
		}
		let updated = DraftLogic.updateSeat(game, playerID, s => ({ ...s, hiddenAs: hiddenID }));
		if (hiddenID) {
			const role = CharacterLogic.getCharacter(hiddenID).role;
			updated = DraftLogic.takeSlot(updated, player, role);
		}
		return updated;
	};

	// The seats still to draft that could be marked as this hidden character: dealt a type on its own team, so marking it doesn't take away (eg) the Demon
	static getMarkCandidates = (game: Game, hiddenID: string) => {
		const alignment = CharacterLogic.getAlignment(CharacterLogic.getCharacter(hiddenID).role);
		return DraftLogic.getSeatsInOrder(game)
			.filter(({ seat, player }) => DraftLogic.isUntouched(game, seat) && (!seat.hiddenAs || (seat.hiddenAs === hiddenID))
				&& !!player.dealtRole && (CharacterLogic.getAlignment(player.dealtRole) === alignment))
			.map(({ player }) => player);
	};

	// The drafted players who could be turned into this hidden character: they drafted what it believes it is,
	// and its seating rule (eg the Marionette's, next to the Demon) would be met where they sit
	static getConversionCandidates = (game: Game, hiddenID: string) => {
		const hidden = CharacterLogic.getCharacter(hiddenID);
		const believed = DraftLogic.getBelievedRoles(hidden);
		return DraftLogic.getSeatsInOrder(game)
			.filter(({ seat, player }) => !seat.hiddenAs && player.character && believed.includes(player.character.role) && goodRoles.includes(player.character.role))
			.filter(({ player }) => {
				const converted = DraftLogic.convert(game, player.id, hiddenID);
				return !SeatingLogic.getProblems(converted).some(problem => problem.character.id === hiddenID);
			})
			.map(({ player }) => player);
	};

	// Turns a drafted player into a hidden character: what they drafted is what they believe they are.
	// Their seat takes a slot of the hidden character's type (eg the Drunk is one of the Outsiders), or uses up the slot held for it (eg the Marionette's)
	static convert = (game: Game, playerID: string, hiddenID: string): Game => {
		const player = game.players.find(p => p.id === playerID);
		if (!game.draft || !player?.character) {
			return game;
		}
		const hidden = CharacterLogic.getCharacter(hiddenID);
		let updated: Game = {
			...game,
			players: game.players.map(p => p.id === playerID ? { ...p, character: DraftLogic.withBelief(hidden, player.character!.id) } : p)
		};
		updated = DraftLogic.updateSeat(updated, playerID, s => ({ ...s, hiddenAs: hiddenID }));
		updated = game.draft.reserved.includes(hiddenID) ? DraftLogic.moveSlot(updated, player, hidden.role) : DraftLogic.takeSlot(updated, player, hidden.role);
		updated = { ...updated, draft: { ...updated.draft!, reserved: updated.draft!.reserved.filter(id => id !== hiddenID) } };
		return PhaseLogic.addLog(updated, `${player.name} is the ${hidden.name}, and believes they are the ${player.character.name}`);
	};

	// A seat takes one of the slots of a type: a seat still to draft that was dealt it is re-dealt, so the counts stay as they are.
	// If no seat can give it up, the counts follow the seat instead
	private static takeSlot = (game: Game, player: Player, role: RoleType): Game => {
		if (!player.dealtRole || (player.dealtRole === role)) {
			return game;
		}
		return DraftLogic.redeal(SetupLogic.setDealtRole(game, player.id, role)) ?? DraftLogic.moveSlot(game, player, role);
	};

	// A seat changes type: it's dealt the new type, and the counts follow it
	private static moveSlot = (game: Game, player: Player, role: RoleType): Game => {
		const draft = game.draft;
		if (!draft || !player.dealtRole || (player.dealtRole === role)) {
			return game;
		}
		const counts = { ...draft.counts, [ player.dealtRole ]: draft.counts[ player.dealtRole ] - 1, [ role ]: draft.counts[ role ] + 1 };
		return { ...SetupLogic.setDealtRole(game, player.id, role), draft: { ...draft, counts: counts } };
	};

	// No player will be the hidden character, so the slot held for it goes back to being an ordinary one to draft
	static release = (game: Game, hiddenID: string): Game => {
		const draft = game.draft;
		if (!draft) {
			return game;
		}
		const role = CharacterLogic.getCharacter(hiddenID).role;
		const counts = { ...draft.counts, [ role ]: draft.counts[ role ] + 1, [ RoleType.Townsfolk ]: draft.counts[ RoleType.Townsfolk ] - 1 };
		const updated: Game = { ...game, draft: { ...draft, counts: counts, reserved: draft.reserved.filter(id => id !== hiddenID) } };
		return DraftLogic.redeal(updated) ?? updated;
	};

	// A hidden character's copy, believing it's this character
	static withBelief = (hidden: Character, believedID: string): Character => {
		const copy = Utility.copy(hidden);
		return {
			...copy,
			modifiers: copy.modifiers.map(m => (m.type === ModifierType.PlayerModifier) && m.data.chooseCharacterInBag
				? { ...m, data: { ...m.data, effects: m.data.effects.map(e => e.type === EffectType.BelievesTheyAre ? { ...e, data: { ...e.data, characterID: believedID } } : e) } }
				: m)
		};
	};

	// #endregion

	// #region Finishing

	// Once the last seat has a character, the setup reminders that can only go one way are placed, and the bluffs are drawn
	private static finish = (before: Game, after: Game): Game => {
		const finished = (SetupLogic.getUncastPlayers(before).length > 0) && (SetupLogic.getUncastPlayers(after).length === 0);
		if (!finished) {
			return after;
		}
		const placed = SetupLogic.autoPlaceModifiers(after);
		return placed.bluffs.length === 0 ? DraftLogic.drawBluffs(placed) : placed;
	};

	// Bluffs from the good pool characters nobody drafted (or believes they are); with duplicates allowed, drafted ones may be bluffs too
	static drawBluffs = (game: Game): Game => {
		const drafted = DraftLogic.getDraftedIDs(game);
		const duplicates = (game.draft?.settings.duplicates ?? 'none') !== 'none';
		const settings = game.draft?.settings;
		const candidates = BuffetLogic.getBluffCandidates(game)
			.filter(c => duplicates || !drafted.includes(c.id))
			.filter(c => !settings || !DraftLogic.isLeftOutByTor(settings, c));
		const ids = BuffetLogic.fillBluffs(candidates, [], SetupLogic.getBluffCount(game.players.length));
		return { ...game, bluffs: ids.map(id => Utility.copy(candidates.find(c => c.id === id)!)) };
	};

	// #endregion
}
