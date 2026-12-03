import type { ScriptSource } from '../enums/script-source';
import type { ScriptType } from '../enums/script-type';

export interface Script {
	id: string,
	name: string;
	type: ScriptType;
	// Only homebrew scripts (made, copied or imported here) can be edited
	source: ScriptSource;
	author?: string;
	almanac?: string;
	// Custom rules, which the Storyteller explains at the start (the Bootlegger's rules); missing from scripts saved before rules existed
	rules?: string[];
	characterIDs: string[];
}
