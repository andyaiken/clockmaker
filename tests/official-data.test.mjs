import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

let server;
let logic;

before(async () => {
	server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
	({ OfficialDataLogic: logic } = await server.ssrLoadModule('/src/logic/official-data-logic.ts'));
});

after(async () => {
	await server.close();
});

test('strips a trailing bracketed note from fetched official abilities', async () => {
	const originalFetch = globalThis.fetch;
	globalThis.fetch = async url => {
		if (url.endsWith('/roles.json')) {
			return { ok: true, json: async () => [
				{ id: 'test-role', name: 'Test Role', ability: 'Gets information. [Reminder text]' },
				{ id: 'other-role', name: 'Other Role', ability: 'Keeps [brackets] within the ability.' }
			] };
		}
		if (url.endsWith('/jinxes.json')) {
			return { ok: true, json: async () => [] };
		}
		return { ok: true, json: async () => ({ firstNight: [ 'test-role' ], otherNight: [ 'test-role' ] }) };
	};

	try {
		const data = await logic.fetchData();
		assert.equal(data.roles[ 0 ].ability, 'Gets information.');
		assert.equal(data.roles[ 1 ].ability, 'Keeps [brackets] within the ability.');
	} finally {
		globalThis.fetch = originalFetch;
	}
});
