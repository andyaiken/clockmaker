import { CharacterLogic } from './character-logic';
import { Factory } from './factory';
import type { Script } from '../models/script';
import { ScriptSource } from '../enums/script-source';
import { ScriptType } from '../enums/script-type';
import { ThirdPartyScripts } from '../data/third-party-scripts';

const api = 'https://www.botcscripts.com/api/';
const cacheKey = 'grimwright-third-party-scripts';
// The longest a custom rule can be (the same as ScriptLogic.ruleLength, which can't be imported here without a cycle)
const ruleLength = 500;

interface ScriptEntry {
	id: string;
	name: string;
	type: string;
	author?: string;
	almanac?: string;
	rules?: string[];
	characterIDs: string[];
}

const thirdPartyScripts: Script[] = [];
const listeners = new Set<() => void>();
let revision = 0;
let pending: Promise<void> | null = null;
// Told as each script's fetch settles, whichever caller started the refresh
const progressListeners = new Set<(id: string, ok: boolean) => void>();

const isObject = (value: unknown): value is Record<string, unknown> => (typeof value === 'object') && (value !== null);
const isStringList = (value: unknown): value is string[] => Array.isArray(value) && value.every(v => typeof v === 'string');

export class ThirdPartyDataLogic {
	static getScripts = (): Script[] => thirdPartyScripts;

	static subscribe = (listener: () => void): (() => void) => {
		listeners.add(listener);
		return () => { listeners.delete(listener); };
	};

	static getRevision = (): number => revision;

	static loadCached = (): boolean => {
		try {
			const stored = window.localStorage.getItem(cacheKey);
			const entries = stored ? ThirdPartyDataLogic.parse(JSON.parse(stored)) : null;
			if (entries) {
				ThirdPartyDataLogic.hydrate(entries);
				return true;
			}
			if (stored) {
				console.warn('The cached third-party scripts are invalid.');
			}
		} catch (error) {
			console.warn('Could not load cached third-party scripts.', error);
		}
		return false;
	};

	// Failed individual requests retain their cached scripts; a failed refresh never overwrites the cache.
	// onProgress hears each script as its fetch succeeds or fails
	static refresh = (onProgress?: (id: string, ok: boolean) => void): Promise<void> => {
		if (onProgress) {
			progressListeners.add(onProgress);
		}
		if (!pending) {
			pending = ThirdPartyDataLogic.refreshData().finally(() => {
				pending = null;
				progressListeners.clear();
			});
		}
		return pending;
	};

	static refreshData = async (): Promise<void> => {
		const results = await Promise.allSettled(ThirdPartyScripts.map(async item => {
			try {
				const entry = await ThirdPartyDataLogic.fetchScript(item);
				progressListeners.forEach(listener => listener(item.id, true));
				return entry;
			} catch (error) {
				progressListeners.forEach(listener => listener(item.id, false));
				throw error;
			}
		}));
		const cached = new Map(thirdPartyScripts.map(script => [ script.id, script ]));
		const entries: ScriptEntry[] = [];
		let fetched = 0;

		results.forEach((result, index) => {
			if (result.status === 'fulfilled') {
				entries.push(result.value);
				fetched++;
			} else {
				const item = ThirdPartyScripts[ index ];
				console.warn(`Could not refresh ${item.name}.`, result.reason);
				const previous = cached.get(item.id);
				if (previous) {
					entries.push(previous);
				}
			}
		});
		if (fetched === 0) {
			throw new Error('The third-party scripts could not be fetched.');
		}

		try {
			window.localStorage.setItem(cacheKey, JSON.stringify({ scripts: entries }));
		} catch (error) {
			console.warn('Could not cache third-party scripts.', error);
		}
		ThirdPartyDataLogic.hydrate(entries);
	};

	static fetchScript = async (item: typeof ThirdPartyScripts[number]): Promise<ScriptEntry> => {
		const get = async (url: string): Promise<unknown> => {
			const response = await fetch(url, { cache: 'no-cache' });
			if (!response.ok) {
				throw new Error(`${url}: ${response.status}`);
			}
			return response.json() as Promise<unknown>;
		};
		const entry = await get(`${api}script_ids/${item.databaseID}/?format=json`);
		if (!isObject(entry) || (typeof entry.latest_version !== 'string') || !entry.latest_version.startsWith(`${api}scripts/`)) {
			throw new Error(`No valid latest version for script ${item.databaseID}.`);
		}
		const version = await get(entry.latest_version);
		if (!isObject(version) || !Array.isArray(version.content) || ![ 'Full', 'Teensyville' ].includes(String(version.script_type))) {
			throw new Error(`Invalid latest version for script ${item.databaseID}.`);
		}
		// The _meta entry carries the script's custom (Bootlegger) rules and almanac link, as in an imported script
		const meta = version.content.find(c => isObject(c) && (c.id === '_meta')) as Record<string, unknown> | undefined;
		const rules = isStringList(meta?.bootlegger)
			? meta.bootlegger.map(r => r.trim().slice(0, ruleLength)).filter(r => r.length > 0)
			: [];
		const almanac = typeof meta?.almanac === 'string' ? meta.almanac.trim().slice(0, 250) : '';
		const ids: string[] = [];
		for (const character of version.content) {
			const id = typeof character === 'string' ? character : isObject(character) && typeof character.id === 'string' ? character.id : null;
			if (id === null) {
				throw new Error(`Invalid character in script ${item.databaseID}.`);
			}
			if (id !== '_meta') {
				const normalized = id.toLowerCase().replace(/[^a-z0-9]/g, '');
				if (!normalized) {
					throw new Error(`Invalid character ID in script ${item.databaseID}.`);
				}
				if (!ids.includes(normalized)) {
					ids.push(normalized);
				}
			}
		}
		if (ids.length === 0) {
			throw new Error(`No characters in script ${item.databaseID}.`);
		}
		const known = CharacterLogic.getOfficialCharacters().map(character => character.id);
		const missing = ids.filter(id => !known.includes(id));
		if (missing.length > 0) {
			console.warn(`${item.name} includes unknown characters: ${missing.join(', ')}.`);
		}
		ids.sort((a, b) => (known.indexOf(a) === -1 ? known.length : known.indexOf(a)) - (known.indexOf(b) === -1 ? known.length : known.indexOf(b)));
		return {
			id: item.id,
			name: item.name,
			author: item.author,
			type: version.script_type === 'Teensyville' ? ScriptType.Teensy : ScriptType.RavenswoodBluff,
			almanac: almanac,
			rules: rules,
			characterIDs: ids
		};
	};

	// Accepts the previous cache format as well as newly fetched entries.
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
			.filter((s, n, all) => all.findIndex(x => x.id === s.id) === n);
		return entries.length > 0 ? entries : null;
	};

	static hydrate = (entries: ScriptEntry[]) => {
		// The files list Fabled and Loric with the other characters; the script keeps them apart
		const others = CharacterLogic.getFabledAndLoric().map(c => c.id);
		const scripts = entries.map(e => Factory.createScript({
			id: e.id,
			name: e.name,
			type: e.type === ScriptType.Teensy ? ScriptType.Teensy : ScriptType.RavenswoodBluff,
			source: ScriptSource.ThirdParty,
			author: e.author,
			almanac: e.almanac,
			rules: e.rules,
			characterIDs: e.characterIDs.filter(id => !others.includes(id)),
			otherCharacterIDs: e.characterIDs.filter(id => others.includes(id))
		}));
		thirdPartyScripts.splice(0, thirdPartyScripts.length, ...scripts);
		revision++;
		listeners.forEach(listener => listener());
	};
}
