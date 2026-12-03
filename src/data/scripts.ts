import { Factory } from '../logic/factory';
import type { Script } from '../models/script';
import { ScriptType } from '../enums/script-type';

// Third-party scripts that come with the app; the official scripts are built from the official character data (see OfficialDataLogic)
export const scripts: Script[] = [
	Factory.createScript({
		id: 'ngj',
		name: 'No Greater Joy',
		type: ScriptType.Teensy,
		author: 'Steven Medway',
		characterIDs: [
			// Townsfolk
			'clockmaker',
			'investigator',
			'empath',
			'chambermaid',
			'artist',
			'sage',
			// Outsiders
			'drunk',
			'klutz',
			// Minions
			'scarletwoman',
			'baron',
			// Demons
			'imp'
		]
	}),
	Factory.createScript({
		id: 'cf',
		name: 'Catfishing',
		author: 'Emily',
		characterIDs: [
			// Townsfolk
			'chef',
			'investigator',
			'grandmother',
			'balloonist',
			'snakecharmer',
			'dreamer',
			'fortuneteller',
			'gambler',
			'savant',
			'philosopher',
			'cannibal',
			'amnesiac',
			'ravenkeeper',
			// Outsiders
			'lunatic',
			'drunk',
			'recluse',
			'sweetheart',
			'mutant',
			// Minions
			'godfather',
			'cerenovus',
			'pithag',
			'widow',
			// Demons
			'imp',
			'vigormortis',
			'fanggu',
			// Travellers
			'barista',
			'harlot',
			'bonecollector',
			'apprentice',
			'beggar'
		]
	}),
	Factory.createScript({
		id: 'ud',
		name: 'Uncertain Death',
		author: 'Matt',
		characterIDs: [
			// Townsfolk
			'clockmaker',
			'grandmother',
			'librarian',
			'empath',
			'fortuneteller',
			'exorcist',
			'flowergirl',
			'oracle',
			'undertaker',
			'artist',
			'slayer',
			'seamstress',
			'monk',
			// Outsiders
			'lunatic',
			'mutant',
			'sweetheart',
			'recluse',
			// Minions
			'godfather',
			'assassin',
			'scarletwoman',
			'marionette',
			// Demons
			'nodashii',
			'pukka'
		]
	}),
	Factory.createScript({
		id: 'ecp',
		name: 'Everyone Can Play',
		author: 'Ben Burns',
		characterIDs: [
			// Townsfolk
			'librarian',
			'clockmaker',
			'grandmother',
			'fortuneteller',
			'empath',
			'monk',
			'undertaker',
			'gambler',
			'artist',
			'slayer',
			'fool',
			'ravenkeeper',
			'mayor',
			// Outsiders
			'drunk',
			'recluse',
			'saint',
			'moonchild',
			// Minions
			'baron',
			'poisoner',
			'assassin',
			'devilsadvocate',
			'spy',
			'scarletwoman',
			// Demons
			'imp'
		]
	}),
	Factory.createScript({
		id: 'dhd',
		name: 'Dusk in the House of the Damned',
		author: 'Shade',
		characterIDs: [
			// Townsfolk
			'noble',
			'pixie',
			'general',
			'villageidiot',
			'king',
			'huntsman',
			'fisherman',
			'alchemist',
			'cannibal',
			'farmer',
			'choirboy',
			'magician',
			'poppygrower',
			// Outsiders
			'ogre',
			'lunatic',
			'damsel',
			'heretic',
			// Minions
			'harpy',
			'wizard',
			'goblin',
			'scarletwoman',
			// Demons
			'lilmonsta',
			'nodashii',
			'imp',
			'legion',
			// Travellers
			'bureaucrat',
			'deviant',
			// Fabled
			'sentinel'
		]
	}),
	Factory.createScript({
		id: 'h108',
		name: 'Half of the 108',
		author: 'Jack Broome',
		characterIDs: [
			// Townsfolk
			'washerwoman',
			'librarian',
			'investigator',
			'chef',
			'empath',
			'fortuneteller',
			'undertaker',
			'monk',
			'ravenkeeper',
			'virgin',
			'slayer',
			'soldier',
			'mayor',
			// Outsiders
			'butler',
			'drunk',
			'recluse',
			'saint',
			// Minions
			'poisoner',
			'spy',
			'baron',
			'scarletwoman',
			// Demons
			'legion',
			'imp',
			'vortox'
		]
	}),
	Factory.createScript({
		id: 'ec',
		name: 'Extension Cord',
		author: 'Viva La Sam',
		characterIDs: [
			// Townsfolk
			'investigator',
			'pixie',
			'empath',
			'mathematician',
			'dreamer',
			'oracle',
			'monk',
			'huntsman',
			'artist',
			'fisherman',
			'soldier',
			'cannibal',
			'ravenkeeper',
			// Outsiders
			'recluse',
			'barber',
			'mutant',
			'damsel',
			'puzzlemaster',
			// Minions
			'poisoner',
			'spy',
			'marionette',
			'boomdandy',
			'scarletwoman',
			// Demons
			'nodashii',
			// Travellers
			'bureaucrat',
			'butcher',
			'matron',
			'bonecollector',
			'bishop',
			// Fabled
			'sentinel'
		]
	}),
	Factory.createScript({
		id: 'hs',
		name: 'Hide and Seek',
		author: 'Narninian & Zaba',
		characterIDs: [
			// Townsfolk
			'noble',
			'librarian',
			'pixie',
			'preacher',
			'towncrier',
			'oracle',
			'undertaker',
			'dreamer',
			'seamstress',
			'artist',
			'huntsman',
			'ravenkeeper',
			'virgin',
			// Outsiders
			'damsel',
			'drunk',
			'mutant',
			'goon',
			// Minions
			'godfather',
			'mezepheles',
			'poisoner',
			'cerenovus',
			// Demons
			'pukka',
			'vigormortis',
			'imp',
			'ojo'
		]
	}),
	Factory.createScript({
		id: 'le',
		name: 'Lunar Eclipse',
		author: 'Ekin',
		characterIDs: [
			// Townsfolk
			'grandmother',
			'pixie',
			'sailor',
			'chambermaid',
			'mathematician',
			'innkeeper',
			'lycanthrope',
			'savant',
			'artist',
			'cannibal',
			'tealady',
			'mayor',
			'magician',
			// Outsiders
			'goon',
			'lunatic',
			'barber',
			'puzzlemaster',
			// Minions
			'godfather',
			'devilsadvocate',
			'spy',
			'assassin',
			'marionette',
			// Demons
			'nodashii',
			'zombuul',
			'vigormortis'
		]
	}),
	Factory.createScript({
		id: 'cot',
		name: 'Clocktower of Theseus',
		author: 'Andy Aiken',
		characterIDs: [
			// Townsfolk
			'investigator',
			'pixie',
			'bountyhunter',
			'snakecharmer',
			'dreamer',
			'fortuneteller',
			'undertaker',
			'engineer',
			'professor',
			'alchemist',
			'cannibal',
			'amnesiac',
			'magician',
			// Outsiders
			'lunatic',
			'recluse',
			'barber',
			'hatter',
			// Minions
			'mezepheles',
			'cerenovus',
			'pithag',
			'scarletwoman',
			// Demons
			'imp',
			'ojo',
			'kazali',
			'fanggu'
		]
	})
];
