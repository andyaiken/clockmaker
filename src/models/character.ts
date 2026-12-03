import type { Alert } from './alert';
import type { Modifier } from './modifier';
import type { RoleType } from '../enums/role-type';
import type { ShowPlayer } from './show-player';

export interface Character {
	id: string;
	// For official characters, the name, ability and jinxes aren't held in the app: they're filled in
	// from the official character data when the app starts (see OfficialDataLogic)
	name: string;
	role: RoleType;
	ability: string;
	wakesFirstNight: ShowPlayer[];
	wakesOtherNights: ShowPlayer[];
	modifiers: Modifier[];
	// Rule changes that apply when this character and another are both on the script
	jinxes: Jinx[];
	// Moments when the Storyteller should be reminded of this ability, eg the Mayor when the Demon attacks them
	// (missing from characters saved before alerts existed)
	alerts?: Alert[];
	// Whether their night steps are about their own death (eg the Ravenkeeper), so they still wake on the night they die,
	// or the night after dying during the day
	wakesAfterDeath?: boolean;
	// True for characters the user made or imported; only these can be edited
	isHomebrew?: boolean;
	// A homebrew character's almanac page; official characters link to the wiki by name
	almanac?: string;
	// For homebrew characters: the night order entry each wakes after, or null if it doesn't wake that night
	nightOrder?: { firstNight: string | null, otherNights: string | null };
}

export interface Jinx {
	// The other character in the jinx
	characterID: string;
	text: string;
}
