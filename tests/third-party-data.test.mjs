import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { createServer } from 'vite';

let server;
let logic;
let storage;
let warnings;

before(async () => {
	server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
	({ ThirdPartyDataLogic: logic } = await server.ssrLoadModule('/src/logic/third-party-data-logic.ts'));
});

after(async () => {
	await server.close();
});

beforeEach(() => {
	storage = new Map();
	globalThis.window = { localStorage: {
		getItem: key => storage.get(key) ?? null,
		setItem: (key, value) => storage.set(key, value)
	} };
	warnings = [];
	logic.hydrate([]);
});

const cacheKey = 'grimwright-third-party-scripts';
const cached = {
	scripts: [
		{ id: 'ngj', name: 'No Greater Joy', type: 'Teensyville', characterIDs: [ 'artist' ] },
		{ id: 'cf', name: 'Catfishing', type: 'Ravenswood Bluff', characterIDs: [ 'chef' ] }
	]
};

const mockDatabase = (failedID) => {
	let requests = 0;
	globalThis.fetch = async url => {
		requests++;
		const match = /\/script_ids\/(\d+)\//.exec(url);
		if (match) {
			if (Number(match[ 1 ]) === failedID) {
				throw new Error('offline');
			}
			return { ok: true, json: async () => ({ latest_version: `https://www.botcscripts.com/api/scripts/${match[ 1 ]}/?format=json` }) };
		}
		return { ok: true, json: async () => ({
			script_type: 'Teensyville',
			content: [ { id: '_meta' }, 'Imp', { id: 'Empath' }, 'imp', 'Future_Character' ]
		}) };
	};
	return () => requests;
};

test('loads the existing cache and refreshes the UI with latest scripts', async () => {
	storage.set(cacheKey, JSON.stringify(cached));
	assert.equal(logic.loadCached(), true);
	assert.deepEqual(logic.getScripts()[ 0 ].characterIDs, [ 'artist' ]);
	const requests = mockDatabase();
	const originalWarn = console.warn;
	console.warn = (...args) => warnings.push(args);
	let updates = 0;
	const unsubscribe = logic.subscribe(() => { updates++; });
	try {
		const refresh = logic.refresh();
		assert.equal(logic.refresh(), refresh);
		await refresh;
		assert.equal(requests(), 22);
		assert.equal(updates, 1);
		assert.equal(logic.getScripts().length, 11);
		assert.deepEqual(logic.getScripts()[ 0 ].characterIDs, [ 'empath', 'imp', 'futurecharacter' ]);
		assert.equal(logic.getScripts()[ 0 ].type, 'Teensyville');
		assert.deepEqual(JSON.parse(storage.get(cacheKey)).scripts[ 0 ].characterIDs, [ 'empath', 'imp', 'futurecharacter' ]);
		assert.ok(warnings.some(args => args[ 0 ].includes('unknown characters')));
	} finally {
		unsubscribe();
		console.warn = originalWarn;
	}
});

test('retains cached scripts when individual requests fail', async () => {
	storage.set(cacheKey, JSON.stringify(cached));
	logic.loadCached();
	mockDatabase(3);
	const originalWarn = console.warn;
	console.warn = (...args) => warnings.push(args);
	try {
		await logic.refresh();
		const saved = JSON.parse(storage.get(cacheKey)).scripts;
		assert.deepEqual(saved.find(script => script.id === 'cf').characterIDs, [ 'chef' ]);
		assert.equal(saved.length, 11);
		assert.ok(warnings.some(args => args[ 0 ].includes('Could not refresh Catfishing')));
	} finally {
		console.warn = originalWarn;
	}
});

test('keeps the cache unchanged when offline or all responses are invalid', async () => {
	storage.set(cacheKey, JSON.stringify(cached));
	logic.loadCached();
	const originalWarn = console.warn;
	console.warn = (...args) => warnings.push(args);
	try {
		globalThis.fetch = async () => { throw new Error('offline'); };
		await assert.rejects(logic.refresh(), /could not be fetched/);
		assert.deepEqual(JSON.parse(storage.get(cacheKey)), cached);
		assert.deepEqual(logic.getScripts()[ 0 ].characterIDs, [ 'artist' ]);
		globalThis.fetch = async () => ({ ok: true, json: async () => ({ latest_version: 'https://other.example/script' }) });
		await assert.rejects(logic.refresh(), /could not be fetched/);
		assert.deepEqual(JSON.parse(storage.get(cacheKey)), cached);
	} finally {
		console.warn = originalWarn;
	}
});
