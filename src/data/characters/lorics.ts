import { AlignmentType } from '../../enums/alignment-type';
import type { Character } from '../../models/character';
import { Factory } from '../../logic/factory';
import { RoleType } from '../../enums/role-type';

export const Lorics: Character[] = [
	Factory.createCharacter({
		id: 'bigwig',
		role: RoleType.Loric
	}),
	Factory.createCharacter({
		id: 'bootlegger',
		role: RoleType.Loric
	}),
	Factory.createCharacter({
		id: 'gardener',
		role: RoleType.Loric
	}),
	Factory.createCharacter({
		id: 'godofug',
		role: RoleType.Loric,
		modifiers: [
			Factory.createPlayerModifier({
				id: 'god_of_ug_ug_hat',
				label: 'Ug hat',
				type: 'assigned',
				text: 'Wears the Ug hat: may only say one-syllable words, and their vote counts twice.',
				effects: [
					Factory.createEffectHasVoteModified({
						id: 'god_of_ug_ug_hat_vote',
						text: 'Vote counts twice.'
					})
				]
			})
		]
	}),
	Factory.createCharacter({
		id: 'hindu',
		role: RoleType.Loric,
		alerts: [
			Factory.createAlert({
				id: 'hindu_dies',
				events: [ 'night_death', 'day_death', 'execution' ],
				subject: { type: 'anyone' },
				text: 'If this is one of the first four deaths, the player comes back as a Traveller of the same alignment. If they are the Demon, good wins.'
			})
		],
		modifiers: [
			Factory.createPlayerModifier({
				id: 'hindu_reincarnated',
				label: 'Reincarnated',
				type: 'assigned',
				text: 'One of the first four players to die, back as a Traveller.',
				max: 4
			})
		]
	}),
	Factory.createCharacter({
		id: 'knaves',
		role: RoleType.Loric
	}),
	Factory.createCharacter({
		id: 'pope',
		role: RoleType.Loric,
		modifiers: [
			Factory.createBagModifier({
				id: 'pope_mod',
				label: '',
				text: 'Townsfolk may be duplicates of in-play Townsfolk or Outsiders',
				adjustments: [
					Factory.createBagAdjustmentAllowDuplicates({
						replace: [ RoleType.Townsfolk ],
						copy: [ RoleType.Townsfolk, RoleType.Outsider ]
					})
				]
			})
		]
	}),
	Factory.createCharacter({
		id: 'stormcatcher',
		role: RoleType.Loric,
		wakesFirstNight: [
			Factory.createShowPlayerStorytellerAction({
				id: 'storm_catcher_first_1',
				action: 'Wake each evil player in turn: show the favoured character and point to its player, or show that it is not in play.'
			})
		],
		modifiers: [
			Factory.createPlayerModifier({
				id: 'storm_catcher_safe',
				label: 'Safe',
				type: 'assigned',
				text: 'Has the Storm Catcher\'s named character: can only die by execution.',
				restrictions: [ AlignmentType.Good ],
				effects: [
					Factory.createEffectIsProtected({
						id: 'storm_catcher_safe_protected',
						fromExecution: false,
						fromMurder: true
					})
				]
			})
		]
	}),
	Factory.createCharacter({
		id: 'tor',
		role: RoleType.Loric
	}),
	Factory.createCharacter({
		id: 'ventriloquist',
		role: RoleType.Loric,
		alerts: [
			Factory.createAlert({
				id: 'ventriloquist_executed',
				events: [ 'execution' ],
				subject: { type: 'anyone' },
				text: 'If the nominee is “mad” as a character they haven\'t claimed before, they might survive.'
			})
		],
		modifiers: [
			Factory.createPlayerModifier({
				id: 'ventriloquist_mad',
				label: 'Mad',
				type: 'assigned',
				text: 'A nominee “mad” as a new character: might survive execution.',
				effects: [
					Factory.createEffectIsMadAs({ id: 'ventriloquist_mad_as' })
				]
			})
		]
	}),
	Factory.createCharacter({
		id: 'zenomancer',
		role: RoleType.Loric,
		modifiers: [
			Factory.createPlayerModifier({
				id: 'zenomancer_goal',
				label: 'Goal',
				type: 'assigned',
				text: 'Has a secret Zenomancer goal.',
				max: null
			})
		]
	})
];
