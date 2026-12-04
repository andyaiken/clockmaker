import { Factory } from './factory';
import type { Script } from '../models/script';
import { ScriptSource } from '../enums/script-source';
import { ScriptType } from '../enums/script-type';

// The third-party scripts the app offers. They're held as data rather than in the app's code, so a new script
// (or a new version of one) reaches the iPad without a new build: the copy on GitHub is read first, and the copy
// that ships with the app is the fallback, which is also what it uses offline.
// 'npm run update:scripts' refreshes them from the script database at botcscripts.com.
const sources = [
	'https://raw.githubusercontent.com/andyaiken/grimwright/main/public/scripts.json',
	`${import.meta.env.BASE_URL}scripts.json`
];

// The last scripts fetched, so the app opens offline (and without waiting) once it has been fetched once
const cacheKey = 'grimwright-third-party-scripts';

// An entry in scripts.json. 'databaseID' and 'version' say where the characters came from, for update:scripts;
// the app itself doesn't use them.
interface ScriptEntry {
	id: string;
	name: string;
	type: string;
	author?: string;
	almanac?: string;
	rules?: string[];
	characterIDs: string[];
}

// Filled in by hydrate(), and kept as the same array so anything holding it sees the update
const thirdPartyScripts: Script[] = [];

const isObject = (value: unknown): value is Record<string, unknown> => (typeof value === 'object') && (value !== null);

const isStringList = (value: unknown): value is string[] => Array.isArray(value) && value.every(v => typeof v === 'string');

export class ThirdPartyDataLogic {
	// The third-party scripts; empty until they have been loaded
	static getScripts = (): Script[] => {
		return thirdPartyScripts;
	};

	// Fills in the scripts from the cached copy, if there is one. Returns whether there was.
	static loadCached = (): boolean => {
		try {
			const stored = window.localStorage.getItem(cacheKey);
			const entries = stored ? ThirdPartyDataLogic.parse(JSON.parse(stored)) : null;
			if (entries) {
				ThirdPartyDataLogic.hydrate(entries);
				return true;
			}
		} catch {
			// A missing or damaged cache just means fetching it again
		}
		return false;
	};

	// Fetches the latest scripts, caches them and fills them in. Throws if they can't be fetched.
	static refresh = async (): Promise<void> => {
		const entries = await ThirdPartyDataLogic.fetchData();
		try {
			window.localStorage.setItem(cacheKey, JSON.stringify({ scripts: entries }));
		} catch {
			// Not being able to cache them only means fetching them again next time
		}
		ThirdPartyDataLogic.hydrate(entries);
	};

	static fetchData = async (): Promise<ScriptEntry[]> => {
		let error: unknown = null;
		for (const source of sources) {
			try {
				const response = await fetch(source, { cache: 'no-cache' });
				if (!response.ok) {
					throw new Error(`${source}: ${response.status}`);
				}
				const entries = ThirdPartyDataLogic.parse(await response.json() as unknown);
				if (entries) {
					return entries;
				}
				error = new Error(`${source} didn't return any scripts`);
			} catch (e) {
				error = e;
			}
		}
		throw error instanceof Error ? error : new Error('The third-party scripts couldn\'t be fetched');
	};

	// Keeps only well-formed entries; null if there are no scripts at all
	static parse = (data: unknown): ScriptEntry[] | null => {
		if (!isObject(data) || !Array.isArray(data.scripts)) {
			return null;
		}
		const entries = data.scripts
			.filter(isObject)
			.filter(s => (typeof s.id === 'string') && (typeof s.name === 'string') && isStringList(s.characterIDs))
			.filter(s => (s.id as string).length > 0)
			.map((s): ScriptEntry => ({
				id: s.id as string,
				name: s.name as string,
				type: typeof s.type === 'string' ? s.type : '',
				author: typeof s.author === 'string' ? s.author : '',
				almanac: typeof s.almanac === 'string' ? s.almanac : '',
				rules: isStringList(s.rules) ? s.rules : [],
				characterIDs: s.characterIDs as string[]
			}))
			// Two scripts with the same ID would be the same script to the rest of the app
			.filter((s, n, all) => all.findIndex(x => x.id === s.id) === n);
		return entries.length > 0 ? entries : null;
	};

	// Replaces the shared third-party scripts in place
	static hydrate = (entries: ScriptEntry[]) => {
		const scripts = entries.map(e => Factory.createScript({
			id: e.id,
			name: e.name,
			type: e.type === ScriptType.Teensy ? ScriptType.Teensy : ScriptType.RavenswoodBluff,
			source: ScriptSource.ThirdParty,
			author: e.author,
			almanac: e.almanac,
			rules: e.rules,
			// An ID the app doesn't know is left out when the script's characters are looked up, so the script is
			// short a character rather than broken; update:scripts reports them
			characterIDs: e.characterIDs
		}));
		thirdPartyScripts.splice(0, thirdPartyScripts.length, ...scripts);
	};
}
