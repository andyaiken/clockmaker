// Refreshes public/scripts.json, the third-party scripts the app loads at startup, from the script database
// at botcscripts.com.
//
//   npm run update:scripts           update every script that has a databaseID
//   npm run update:scripts ngj cf    update only these scripts
//   npm run update:scripts --check   say what would change, and write nothing
//
// Each script's databaseID is the number in its page's address: https://www.botcscripts.com/script/13273 is 13273.
// The database is asked for that script's latest version, so a script the author has since updated comes down
// with its new characters. The ID, name and author in public/scripts.json are Grimwright's own and are left alone
// (the database has 'Lunar Eclipse v1.6', where the app says 'Lunar Eclipse'); a difference is reported instead.
//
// Characters the app doesn't have are left out and listed at the end: that script would be short a character,
// so add the character before taking the new version. Nothing is committed: review the changes and commit
// them yourself; pushing to main both deploys the app and updates the copy the installed apps fetch.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'public', 'scripts.json');
const api = 'https://www.botcscripts.com/api';

const args = process.argv.slice(2);
const check = args.includes('--check');
const only = args.filter(a => !a.startsWith('--'));

// The script types the app knows, by the database's name for them
const types = { Full: 'Ravenswood Bluff', Teensyville: 'Teensyville' };

const get = async url => {
	const response = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'grimwright-update-scripts' } });
	if (!response.ok) {
		throw new Error(`${url}: ${response.status} ${response.statusText}`);
	}
	return response.json();
};

// Every character ID in the app's character data, in the order the data lists them, so a script's characters
// can be checked and put in the app's own order
const getKnownCharacterIDs = () => {
	const files = [ 'townsfolk', 'outsiders', 'minions', 'demons', 'travellers', 'fabled', 'lorics' ];
	return files.flatMap(name => {
		const text = readFileSync(path.join(root, 'src', 'data', 'characters', `${name}.ts`), 'utf8');
		return [ ...text.matchAll(/createCharacter\(\{\s*id: '([^']+)'/g) ].map(m => m[ 1 ]);
	});
};

const known = getKnownCharacterIDs();

// The characters of a script in the database's JSON: each entry is an ID, or an object with one ('_meta' is the
// script's own details). Characters the app doesn't have are reported rather than quietly dropped.
const readCharacters = content => {
	const ids = (Array.isArray(content) ? content : [])
		.map(entry => typeof entry === 'string' ? entry : (entry && typeof entry.id === 'string' ? entry.id : null))
		.filter(id => (id !== null) && (id !== '_meta'))
		.map(id => id.toLowerCase().replace(/[^a-z0-9]/g, ''))
		.filter((id, n, all) => all.indexOf(id) === n);
	return {
		characterIDs: ids.filter(id => known.includes(id)).sort((a, b) => known.indexOf(a) - known.indexOf(b)),
		missing: ids.filter(id => !known.includes(id))
	};
};

const data = JSON.parse(readFileSync(file, 'utf8'));
const scripts = Array.isArray(data.scripts) ? data.scripts : [];
const changes = [];
const notes = [];

for (const script of scripts) {
	if (!script.databaseID || ((only.length > 0) && !only.includes(script.id))) {
		continue;
	}

	const entry = await get(`${api}/script_ids/${script.databaseID}/?format=json`);
	if (!entry.latest_version) {
		notes.push(`${script.name}: the database has no version of script ${script.databaseID}`);
		continue;
	}
	const version = await get(entry.latest_version);
	const { characterIDs, missing } = readCharacters(version.content);
	const type = types[ version.script_type ] ?? script.type;

	if (entry.name !== script.name) {
		notes.push(`${script.name}: the database calls this script '${entry.name}'`);
	}
	if ((version.author ?? '') !== (script.author ?? '')) {
		notes.push(`${script.name}: the database credits '${version.author}', where the app credits '${script.author}'`);
	}
	if (missing.length > 0) {
		notes.push(`${script.name} v${version.version}: left out ${missing.join(', ')} (not in the app's characters)`);
	}

	const before = JSON.stringify([ script.version ?? '', script.type, script.characterIDs ]);
	const after = JSON.stringify([ version.version, type, characterIDs ]);
	if (before === after) {
		continue;
	}

	const added = characterIDs.filter(id => !(script.characterIDs ?? []).includes(id));
	const removed = (script.characterIDs ?? []).filter(id => !characterIDs.includes(id));
	changes.push([
		`${script.name}: ${script.version ? `v${script.version}` : 'no version'} -> v${version.version}`,
		added.length > 0 ? `  added: ${added.join(', ')}` : null,
		removed.length > 0 ? `  removed: ${removed.join(', ')}` : null,
		type !== script.type ? `  type: ${script.type} -> ${type}` : null
	].filter(line => line !== null).join('\n'));

	script.version = version.version;
	script.type = type;
	script.characterIDs = characterIDs;
}

console.log(changes.length > 0 ? changes.join('\n') : 'Every script is already up to date.');
if (notes.length > 0) {
	console.log(`\nWorth a look:\n${notes.map(n => `  ${n}`).join('\n')}`);
}

if ((changes.length > 0) && !check) {
	writeFileSync(file, `${JSON.stringify(data, null, '\t')}\n`);
	console.log(`\nWritten to ${path.relative(root, file)}`);
}
