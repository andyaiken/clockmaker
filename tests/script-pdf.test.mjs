import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

let server;
let pdfLogic;
let characterLogic;

before(async () => {
	server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
	({ ScriptPDFLogic: pdfLogic } = await server.ssrLoadModule('/src/logic/script-pdf-logic.ts'));
	({ CharacterLogic: characterLogic } = await server.ssrLoadModule('/src/logic/character-logic.ts'));
});

after(async () => {
	await server.close();
});

test('includes each character\'s bag and seating modifier on the script sheet', () => {
	const character = {
		id: 'pdf-modifier-test',
		name: 'PDF Modifier Test',
		role: 'Townsfolk',
		ability: 'A test ability.',
		wakesFirstNight: [],
		wakesOtherNights: [],
		modifiers: [
			{ type: 'Bag Modifier', id: 'bag', label: '', data: { text: '+1 Outsider', adjustments: [] } },
			{ type: 'Seating Modifier', id: 'seating', label: '', data: { text: 'Sits beside the Demon', requirements: [] } },
			{ type: 'Player Modifier', id: 'player', label: 'Test reminder', data: { text: 'Reminder', effects: [] } }
		],
		jinxes: [],
		isHomebrew: true
	};
	characterLogic.setHomebrew([ character ]);

	const { bytes } = pdfLogic.getExport({
		id: 'pdf-modifier-test',
		name: 'PDF Modifier Test',
		type: 'Ravenswood Bluff',
		source: 'Homebrew',
		characterIDs: [ character.id ]
	});
	const content = new TextDecoder().decode(bytes);

	assert.ok(content.includes('Bag: +1 Outsider'));
	assert.ok(content.includes('Seating: Sits beside the Demon'));
	assert.ok(!content.includes('Test reminder'));
});

test('uses descriptive fallbacks when bag or seating display text is blank', () => {
	const character = {
		id: 'pdf-modifier-fallback-test',
		name: 'PDF Modifier Fallback Test',
		role: 'Townsfolk',
		ability: 'A test ability.',
		wakesFirstNight: [],
		wakesOtherNights: [],
		modifiers: [
			{ type: 'Bag Modifier', id: 'bag', label: '', data: { text: '', adjustments: [] } },
			{ type: 'Bag Modifier', id: 'bag-adjustment', label: '', data: { text: '', adjustments: [ { type: 'Change Role Count', data: { role: 'Outsider', options: [ 1 ] } } ] } },
			{ type: 'Seating Modifier', id: 'seating', label: '', data: { text: '', requirements: [] } },
			{ type: 'Seating Modifier', id: 'seating-requirement', label: '', data: { text: '', requirements: [ { type: 'Neighbours', data: { types: [ 'Demon' ] } } ] } }
		],
		jinxes: [],
		isHomebrew: true
	};
	characterLogic.setHomebrew([ character ]);

	const { bytes } = pdfLogic.getExport({
		id: 'pdf-modifier-fallback-test',
		name: 'PDF Modifier Fallback Test',
		type: 'Ravenswood Bluff',
		source: 'Homebrew',
		characterIDs: [ character.id ]
	});
	const content = new TextDecoder().decode(bytes);

	assert.ok(content.includes('The Storyteller adjusts the bag by hand'));
	assert.ok(content.includes('+1 Outsiders'));
	assert.ok(content.includes('Seating: The Storyteller arranges'));
	assert.ok(content.includes('Sits next to a Demon player'));
});
