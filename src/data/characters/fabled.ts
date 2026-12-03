import type { Character } from '../../models/character';
import { Factory } from '../../logic/factory';
import { RoleType } from '../../enums/role-type';

export const Fabled: Character[] = [
	Factory.createCharacter({
		id: 'angel',
		role: RoleType.Fabled,
		modifiers: [
			Factory.createPlayerModifier({
				id: 'angel_protect',
				label: 'Protect',
				type: 'assigned',
				text: 'A new player the Angel protects.',
				max: null
			}),
			Factory.createPlayerModifier({
				id: 'angel_something_bad',
				label: 'Something bad',
				type: 'assigned',
				text: 'Most to blame for a new player dying.'
			})
		]
	}),
	Factory.createCharacter({
		id: 'buddhist',
		role: RoleType.Fabled
	}),
	Factory.createCharacter({
		id: 'deusexfiasco',
		role: RoleType.Fabled,
		modifiers: [
			Factory.createPlayerModifier({
				id: 'deus_ex_fiasco_whoopsie',
				label: 'Whoopsie',
				type: 'assigned',
				text: 'Affected by a Storyteller mistake that has since been corrected and owned up to publicly.',
				max: null
			})
		]
	}),
	Factory.createCharacter({
		id: 'djinn',
		role: RoleType.Fabled
	}),
	Factory.createCharacter({
		id: 'doomsayer',
		role: RoleType.Fabled,
		modifiers: [
			Factory.createPlayerModifier({
				id: 'doomsayer_used',
				label: 'Used',
				type: 'assigned',
				text: 'Has used their Doomsayer choice.',
				max: null
			})
		]
	}),
	Factory.createCharacter({
		id: 'duchess',
		role: RoleType.Fabled,
		modifiers: [
			Factory.createPlayerModifier({
				id: 'duchess_visitor',
				label: 'Visitor',
				type: 'assigned',
				text: 'Visited the Duchess today.',
				max: 3,
				effects: [
					Factory.createEffectIsWoken({
						id: 'duchess_visitor_woken',
						nights: 'other',
						repeats: true,
						show: [
							Factory.createShowPlayerNumber({
								id: 'duchess_visitor_woken_number',
								text: 'Visitors who are evil',
								note: 'How many visitors are evil; the visitor with the False info token gets a false number'
							})
						]
					})
				]
			}),
			Factory.createPlayerModifier({
				id: 'duchess_false_info',
				label: 'False info',
				type: 'assigned',
				text: 'The visitor who gets false information.'
			})
		]
	}),
	Factory.createCharacter({
		id: 'ferryman',
		role: RoleType.Fabled
	}),
	Factory.createCharacter({
		id: 'fibbin',
		role: RoleType.Fabled,
		modifiers: [
			Factory.createPlayerModifier({
				id: 'fibbin_no_ability',
				label: 'No ability',
				type: 'self',
				text: 'The Fibbin has used their ability.'
			})
		]
	}),
	Factory.createCharacter({
		id: 'fiddler',
		role: RoleType.Fabled
	}),
	Factory.createCharacter({
		id: 'hellslibrarian',
		role: RoleType.Fabled,
		modifiers: [
			Factory.createPlayerModifier({
				id: 'hells_librarian_something_bad',
				label: 'Something bad',
				type: 'assigned',
				text: 'Talked when the Storyteller asked for silence.',
				max: null
			})
		]
	}),
	Factory.createCharacter({
		id: 'revolutionary',
		role: RoleType.Fabled,
		modifiers: [
			Factory.createSeatingModifier({
				id: 'revolutionary_seating',
				label: '',
				text: 'Two neighbouring players are the same alignment',
				requirements: [
					Factory.createSeatingRequirementNeighboursSameAlignment({ modifierID: 'revolutionary_setup' })
				]
			}),
			Factory.createPlayerModifier({
				id: 'revolutionary_setup',
				label: 'Same alignment',
				type: 'assigned',
				setup: 'yes',
				text: 'Two neighbouring players of the same alignment, announced to everyone.',
				max: 2
			}),
			Factory.createPlayerModifier({
				id: 'revolutionary_used',
				label: 'Used',
				type: 'assigned',
				text: 'The Revolutionary player who has registered falsely.'
			})
		]
	}),
	Factory.createCharacter({
		id: 'sentinel',
		role: RoleType.Fabled,
		modifiers: [
			Factory.createBagModifier({
				id: 'sentinel_mod',
				label: '',
				text: '+1 or -1 Outsider',
				adjustments: [
					Factory.createBagAdjustmentChangeRoleCount({
						role: RoleType.Outsider,
						options: [ -1, 0, 1 ]
					})
				]
			})
		]
	}),
	Factory.createCharacter({
		id: 'spiritofivory',
		role: RoleType.Fabled,
		modifiers: [
			Factory.createPlayerModifier({
				id: 'spirit_of_ivory_no_extra_evil',
				label: 'No extra evil',
				type: 'self',
				text: 'There can be no more extra evil players.'
			})
		]
	}),
	Factory.createCharacter({
		id: 'toymaker',
		role: RoleType.Fabled,
		modifiers: [
			Factory.createPlayerModifier({
				id: 'toymaker_final_night_no_attack',
				label: 'Final night: no attack',
				type: 'self',
				text: 'The Demon must choose not to attack tonight.'
			})
		]
	})
];
