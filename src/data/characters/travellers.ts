import { AbilityStyle } from '../../enums/ability-style';
import { AlignmentType } from '../../enums/alignment-type';
import type { Character } from '../../models/character';
import { Factory } from '../../logic/factory';
import { RoleType } from '../../enums/role-type';

export const Travellers: Character[] = [
	Factory.createCharacter({
		id: 'apprentice',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.FirstNight,
		wakesFirstNight: [
			Factory.createShowPlayerCharacter({
				id: 'apprentice_first_1',
				text: 'You have the ability of the',
				note: 'The character whose ability the Apprentice gains'
			})
		],
		modifiers: [
			Factory.createPlayerModifier({
				id: 'apprentice_is_the_apprentice',
				label: 'Is the Apprentice',
				type: 'self',
				text: 'The Apprentice has a Townsfolk ability if good, or a Minion ability if evil.',
				effects: [
					Factory.createEffectHasTheAbilityOf({
						id: 'apprentice_is_the_apprentice_ability',
						types: [ RoleType.Townsfolk, RoleType.Minion ],
						inPlay: null
					})
				]
			})
		]
	}),
	Factory.createCharacter({
		id: 'barista',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.EachNight,
		wakesFirstNight: [
			Factory.createShowPlayerStorytellerAction({
				id: 'barista_first_1',
				action: 'Choose a player and one of the Barista\'s two effects.'
			})
		],
		wakesOtherNights: [
			Factory.createShowPlayerStorytellerAction({
				id: 'barista_other_1',
				action: 'Choose a player and one of the Barista\'s two effects.'
			})
		],
		modifiers: [
			Factory.createPlayerModifier({
				id: 'barista_sober_and_healthy',
				label: 'Sober & healthy',
				type: 'assigned',
				text: 'Sober, healthy and gets true information until dusk.',
				effects: [
					Factory.createEffectIsWoken({
						id: 'barista_sober_and_healthy_woken',
						nights: 'all',
						repeats: true,
						show: [
							Factory.createShowPlayerPrompt({
								id: 'barista_sober_and_healthy_woken_prompt',
								text: 'Until dusk, you are sober and healthy and get true information.'
							})
						]
					})
				]
			}),
			Factory.createPlayerModifier({
				id: 'barista_ability_twice',
				label: 'Ability twice',
				type: 'assigned',
				text: 'Their ability works twice until dusk.',
				effects: [
					Factory.createEffectIsWoken({
						id: 'barista_ability_twice_woken',
						nights: 'all',
						repeats: true,
						show: [
							Factory.createShowPlayerPrompt({
								id: 'barista_ability_twice_woken_prompt',
								text: 'Until dusk, your ability works twice.'
							})
						]
					})
				]
			})
		]
	}),
	Factory.createCharacter({
		id: 'beggar',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.Passive,
		modifiers: [
			Factory.createPlayerModifier({
				id: 'beggar_needs_vote_token',
				label: 'Needs vote token',
				type: 'self',
				text: 'The Beggar needs a vote token from a dead player to vote.',
				effects: [
					Factory.createEffectHasVoteModified({
						id: 'beggar_needs_vote_token_vote',
						text: 'Needs a vote token from a dead player to vote.'
					})
				]
			})
		]
	}),
	Factory.createCharacter({
		id: 'bishop',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.Passive,
		modifiers: [
			Factory.createPlayerModifier({
				id: 'bishop_nominate_good',
				label: 'Nominate good',
				type: 'assigned',
				text: 'A good player who must be nominated today.',
				restrictions: [ AlignmentType.Good ]
			}),
			Factory.createPlayerModifier({
				id: 'bishop_nominate_evil',
				label: 'Nominate evil',
				type: 'assigned',
				text: 'An evil player who must be nominated today.',
				restrictions: [ AlignmentType.Evil ]
			})
		]
	}),
	Factory.createCharacter({
		id: 'bonecollector',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.OncePerGame,
		wakesOtherNights: [
			Factory.createShowPlayerUseAbility({ id: 'bone_collector_other_use' }),
			Factory.createShowPlayerChoosePlayers({
				id: 'bone_collector_other_1',
				outcome: { modifierID: 'bone_collector_has_ability', action: 'place' },
				text: 'Choose a dead player',
				note: 'Once per game',
				min: 1,
				max: 1,
				restrictions: [ 'dead' ]
			})
		],
		modifiers: [
			Factory.createPlayerModifier({
				id: 'bone_collector_has_ability',
				label: 'Has ability',
				type: 'assigned',
				expires: 'dusk',
				text: 'A dead player who has regained their ability until dusk.',
				effects: [
					Factory.createEffectKeepsAbility({ id: 'bone_collector_has_ability_keeps' })
				]
			}),
			Factory.createPlayerModifier({
				id: 'bone_collector_no_ability',
				label: 'No ability',
				type: 'self',
				text: 'The Bone Collector has used their ability.'
			})
		]
	}),
	Factory.createCharacter({
		id: 'bureaucrat',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.EachNight,
		wakesFirstNight: [
			Factory.createShowPlayerChoosePlayers({
				id: 'bureaucrat_first_1',
				outcome: { modifierID: 'bureaucrat_3_votes', action: 'place' },
				text: 'Choose a player other than yourself',
				min: 1,
				max: 1,
				restrictions: [ 'not_self' ]
			})
		],
		wakesOtherNights: [
			Factory.createShowPlayerChoosePlayers({
				id: 'bureaucrat_other_1',
				outcome: { modifierID: 'bureaucrat_3_votes', action: 'place' },
				text: 'Choose a player other than yourself',
				min: 1,
				max: 1,
				restrictions: [ 'not_self' ]
			})
		],
		modifiers: [
			Factory.createPlayerModifier({
				id: 'bureaucrat_3_votes',
				label: '3 votes',
				type: 'assigned',
				text: 'Their vote counts as three votes tomorrow.',
				restrictions: [ 'not_self' ],
				effects: [
					Factory.createEffectHasVoteModified({
						id: 'bureaucrat_3_votes_vote',
						text: 'Vote counts as three votes.'
					})
				]
			})
		]
	}),
	Factory.createCharacter({
		id: 'butcher',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.Day
	}),
	Factory.createCharacter({
		id: 'cacklejack',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.Day,
		wakesOtherNights: [
			Factory.createShowPlayerStorytellerAction({
				id: 'cacklejack_other_1',
				action: 'Change the character of a player other than the one the Cacklejack chose; wake them and show their new character.'
			})
		],
		modifiers: [
			Factory.createPlayerModifier({
				id: 'cacklejack_chosen',
				label: 'Chosen',
				type: 'assigned',
				text: 'Chosen by the Cacklejack: a different player changes character tonight.'
			})
		]
	}),
	Factory.createCharacter({
		id: 'deviant',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.Passive
	}),
	Factory.createCharacter({
		id: 'gangster',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.Day
	}),
	Factory.createCharacter({
		id: 'gnome',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.Passive,
		alerts: [
			Factory.createAlert({
				id: 'gnome_amigo',
				events: [ 'nominated' ],
				subject: { type: 'reminder', modifierID: 'gnome_amigo' },
				text: 'This player is the Gnome\'s amigo: the Gnome may kill whoever nominated them.'
			})
		],
		modifiers: [
			Factory.createPlayerModifier({
				id: 'gnome_amigo',
				label: 'Amigo',
				type: 'assigned',
				text: 'A player who shares the Gnome\'s alignment, made known to everyone.'
			})
		]
	}),
	Factory.createCharacter({
		id: 'gunslinger',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.Day
	}),
	Factory.createCharacter({
		id: 'harlot',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.EachNightStar,
		wakesOtherNights: [
			Factory.createShowPlayerChoosePlayers({
				id: 'harlot_other_1',
				text: 'Choose a living player',
				min: 1,
				max: 1,
				restrictions: [ 'alive' ]
			}),
			Factory.createShowPlayerCharacter({
				id: 'harlot_other_2',
				text: 'They are the',
				note: 'That player\'s character, if they agree'
			})
		],
		modifiers: [
			Factory.createPlayerModifier({
				id: 'harlot_dead',
				label: 'Dead',
				type: 'assigned',
				text: 'Killed by the Harlot.',
				max: 2
			})
		]
	}),
	Factory.createCharacter({
		id: 'judge',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.OncePerGame,
		modifiers: [
			Factory.createPlayerModifier({
				id: 'judge_no_ability',
				label: 'No ability',
				type: 'self',
				text: 'The Judge has used their ability.'
			})
		]
	}),
	Factory.createCharacter({
		id: 'matron',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.Day
	}),
	Factory.createCharacter({
		id: 'scapegoat',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.Passive,
		alerts: [
			Factory.createAlert({
				id: 'scapegoat_ally',
				events: [ 'execution' ],
				subject: { type: 'ally' },
				text: 'If a player of the Scapegoat\'s alignment is executed, the Scapegoat might be executed instead.'
			})
		]
	}),
	Factory.createCharacter({
		id: 'thief',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.EachNight,
		wakesFirstNight: [
			Factory.createShowPlayerChoosePlayers({
				id: 'thief_first_1',
				text: 'Choose a player other than yourself',
				outcome: { modifierID: 'thief_negative_vote', action: 'place' },
				min: 1,
				max: 1,
				restrictions: [ 'not_self' ]
			})
		],
		wakesOtherNights: [
			Factory.createShowPlayerChoosePlayers({
				id: 'thief_other_1',
				text: 'Choose a player other than yourself',
				outcome: { modifierID: 'thief_negative_vote', action: 'place' },
				min: 1,
				max: 1,
				restrictions: [ 'not_self' ]
			})
		],
		modifiers: [
			Factory.createPlayerModifier({
				id: 'thief_negative_vote',
				label: 'Negative vote',
				type: 'assigned',
				expires: 'dusk',
				text: 'Their vote counts negatively tomorrow.',
				restrictions: [ 'not_self' ],
				effects: [
					Factory.createEffectHasVoteModified({
						id: 'thief_negative_vote_vote',
						text: 'Vote counts negatively.'
					})
				]
			})
		]
	}),
	Factory.createCharacter({
		id: 'voudon',
		role: RoleType.Traveller,
		abilityStyle: AbilityStyle.Passive,
		modifiers: [
			Factory.createPlayerModifier({
				id: 'voudon_voting',
				label: 'Voting',
				type: 'self',
				text: 'Only the Voudon and the dead can vote; they need no vote token, and no majority is needed.',
				effects: [
					Factory.createEffectHasVoteModified({
						id: 'voudon_voting_vote',
						text: 'Only the Voudon and the dead can vote, without vote tokens; no majority is needed.'
					})
				]
			})
		]
	})
];
