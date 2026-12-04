import type { AlignmentType } from '../enums/alignment-type';
import type { Character } from './character';
import type { Day } from './day';
import type { DraftState } from './draft';
import type { GameMode } from '../enums/game-mode';
import type { LogEntry } from './log-entry';
import type { Night } from './night';
import type { Phase } from './phase';
import type { Player } from './player';
import type { PlayerModifier } from './modifier';
import type { RoleType } from '../enums/role-type';
import type { Script } from './script';

// Changes the Storyteller made to how many of each character type the bag needs, eg { Outsider: 1 } for one more Outsider
export type RoleCountChanges = Partial<Record<RoleType, number>>;

// How the grimoire stood when a phase ended, for looking back
export interface PhaseSnapshot {
	phase: Phase;
	players: Player[];
	modifiers: PlayerModifier[];
	otherCharacters: Character[];
}

// A line drawn on the circle. Points are stored against the ring rather than the screen, so ink turns with its seats:
// r runs from 0 at the centre to 1 at the rim, and seat is a position round the ring in seats (1.5 is halfway between seats 2 and 3)
export interface InkStroke {
	points: { r: number, seat: number }[];
}

// How a finished game came out; the game stays in the Finished phase until the Storyteller ends it
export interface GameResult {
	// Null until the Storyteller says who won
	winner: AlignmentType | null;
	// The phase the game was finished in, so it can be picked up again if it was finished by mistake
	endedIn: Phase;
}

export interface Game {
	id: string;
	// How the players get their characters
	mode: GameMode;
	script: Script;
	players: Player[];
	bag: Character[];
	bluffs: Character[];
	phase: Phase;

	history: {
		nights: Night[];
		days: Day[];
		log: LogEntry[];
		// Missing from games saved before looking back was possible
		snapshots?: PhaseSnapshot[];
	};

	// Fabled / loric characters
	otherCharacters: Character[];

	// Modifiers placed by the Storyteller, not belonging to any character
	modifiers: PlayerModifier[];

	notes: string;

	// Set once the game is finished
	result?: GameResult;

	// Whale Buffet: the characters players were asked to reconsider, which evil learns on Night 1
	reconsidered: string[];

	// Sushi Buffet: the draft that gives the players their characters; null in other modes
	draft: DraftState | null;

	// The Storyteller's changes to the usual character type counts, kept so a re-rack starts with them; missing if none
	roleCountChanges?: RoleCountChanges;

	// The seat drawn at the top of the grimoire, so the Storyteller can turn the circle to match the table; 0 if not set
	topSeat?: number;

	// Ink drawn on the circle, by phase (eg 'Day-2'); each phase starts with a clean circle
	ink?: Record<string, InkStroke[]>;
}
