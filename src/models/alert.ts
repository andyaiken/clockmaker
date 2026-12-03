import type { AlignmentType } from '../enums/alignment-type';
import type { RoleType } from '../enums/role-type';

// Something about to happen in the game that might bring a character's ability into play
export type AlertEvent =
	// A player is about to die at night, by any means
	| 'night_death'
	// A player is about to be killed by a Demon's choice (this is also a night death)
	| 'demon_kill'
	// A player is about to die during the day other than by execution, eg shot by the Slayer
	| 'day_death'
	// A player is about to be executed
	| 'execution'
	// A player is being nominated
	| 'nominated'
	// A player is nominating
	| 'nominates';

// Whose turn of fate sets the alert off, relative to the player with the ability
export type AlertSubject =
	// The player with the ability
	| { type: 'self' }
	// Their nearest living neighbours
	| { type: 'neighbours' }
	// Anyone of their alignment other than themself
	| { type: 'ally' }
	// Anyone at all
	| { type: 'anyone' }
	// Anyone of this alignment or role
	| { type: 'is', role: AlignmentType | RoleType }
	// Anyone marked with this reminder of theirs
	| { type: 'reminder', modifierID: string }
	// Whoever has this character
	| { type: 'character', characterID: string };

// Something that must also be true for the ability to matter
export type AlertCondition =
	// Both of the player's living neighbours are good
	| 'good_neighbours'
	// Five or more players are alive, not counting Travellers
	| 'five_alive'
	// More than three players are alive
	| 'more_than_three_alive';

// A reminder for the Storyteller of an ability that might change what is about to happen, eg the Mayor when the Demon attacks them
export interface Alert {
	id: string;
	events: AlertEvent[];
	subject: AlertSubject;
	condition: AlertCondition | null;
	text: string;
}
