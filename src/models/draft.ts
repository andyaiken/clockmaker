import type { BagAdjustment } from './bag-adjustment';
import type { RoleType } from '../enums/role-type';

// How many characters each offer has: 3 at first, then fewer after each mulligan
export type MulliganSchedule = '3-2-1' | '3-1' | 'none';

// What happens to a character with a jinx against one already drafted
export type JinxSetting = 'allow' | 'reduce' | 'block';

// What happens to a character that needs another one in play (eg the Huntsman's Damsel)
// unlinked: nothing; needs: it's only offered once the other is drafted; adds: drafting it holds a seat for the other
export type LinkSetting = 'unlinked' | 'needs' | 'adds';

// Whether a character already drafted can be offered again, and how often
export type DuplicateSetting = 'none' | 'standard' | 'more' | 'lots';

export interface DraftSettings {
	mulligans: MulliganSchedule;
	// Characters that were offered and not picked go back into the pool
	recycle: boolean;
	// At most one character that can change someone's alignment
	ivory: boolean;
	jinxes: JinxSetting;
	linked: LinkSetting;
	duplicates: DuplicateSetting;
	// The hidden characters in the pool (eg the Drunk) that the Storyteller can turn a seat into
	hiddenIDs: string[];
	// Tor: draft cards show each character's ability style, and characters marked torExcluded leave the pool
	tor: boolean;
	// With Tor on, the torExcluded characters the Storyteller put back in the pool
	torIncludedIDs: string[];
}

export interface DraftOffer {
	// In the order shown
	characterIDs: string[];
	// 0 for the first offer, 1 after one mulligan, and so on
	mulligan: number;
}

export interface DraftSeat {
	playerID: string;
	// Every offer this seat saw, for the debrief
	offers: DraftOffer[];
	// The latest offer is on screen, waiting for the player to pick from it
	open: boolean;
	// The character the player picked, waiting for the Storyteller to accept it; the seat's character is set on accepting
	pickedID: string | null;
	// Characters the Storyteller rigged into the seat's next offer
	pinnedIDs: string[];
	// The hidden character this seat secretly is (eg 'drunk'): marked before it drafts, or turned into after
	hiddenAs: string | null;
	// The Storyteller skipped this seat, to set its character by hand
	skipped: boolean;
	// The pool ran out, so the Storyteller let this seat be offered characters other players turned down
	allowRejected: boolean;
}

// A change a drafted character makes to the counts (eg the Baron's +2 Outsiders), waiting for the Storyteller to apply or skip it
export interface DraftPrompt {
	id: string;
	playerID: string;
	characterID: string;
	adjustment: BagAdjustment;
}

export interface DraftState {
	settings: DraftSettings;
	// Player IDs, in draft order
	order: string[];
	seats: DraftSeat[];
	// Characters offered and not picked; back in the pool if Recycle is on
	rejectedIDs: string[];
	// How many seats should be dealt each type; drafted characters can change this (eg the Baron)
	counts: Record<RoleType, number>;
	prompts: DraftPrompt[];
	// Hidden characters with a slot held for them until the Storyteller turns a drafted player into one (eg the Marionette's Minion slot)
	reserved: string[];
}
