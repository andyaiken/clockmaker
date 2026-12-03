import type { Character } from '../../../models/character.ts';
import { Field } from './field.tsx';
import { HomebrewCharacterLogic } from '../../../logic/homebrew-character-logic.ts';
import { PickerButton } from '../../controls/picker-button.tsx';
import type { SeatingRequirement } from '../../../models/seating-requirement.ts';
import { SeatingRequirementType } from '../../../enums/seating-requirement-type.ts';
import { Text } from '../../controls/text.tsx';
import { Toggle } from '../../controls/toggle.tsx';
import { TypeChips } from './type-chips.tsx';

export const SeatingRequirementEditor = (props: { character: Character, requirement: SeatingRequirement, onChange: (requirement: SeatingRequirement) => void }) => {
	const r = props.requirement;
	const update = (data: SeatingRequirement[ 'data' ]) => props.onChange({ ...r, data: data } as SeatingRequirement);
	const reminders = HomebrewCharacterLogic.getReminders(props.character);

	switch (r.type) {
		case SeatingRequirementType.Neighbours:
			return (
				<Field label='Sits next to at least one'>
					<TypeChips types={r.data.types} onChange={types => update({ types: types })} />
				</Field>
			);
		case SeatingRequirementType.InLine:
			return (
				<>
					<Field label='Every one of these sits in one unbroken line'>
						<TypeChips types={r.data.types} onChange={types => update({ ...r.data, types: types })} />
					</Field>
					<Toggle label='This character isn&apos;t at either end' checked={r.data.ownerInMiddle} onChange={value => update({ ...r.data, ownerInMiddle: value })} />
				</>
			);
		case SeatingRequirementType.NeighboursSameAlignment:
			return reminders.length > 0
				? (
					<Field label='The pair is marked by' hint='Once it&apos;s on two players, they must be the pair'>
						<PickerButton
							label={reminders.find(m => m.id === r.data?.modifierID)?.label || 'Nothing'}
							title='The pair is marked by'
							options={[ { id: 'none', label: 'Nothing' }, ...reminders.map(m => ({ id: m.id, label: m.label || 'Untitled reminder' })) ]}
							selectedID={r.data?.modifierID ?? 'none'}
							onChange={id => update({ modifierID: id === 'none' ? null : id })}
						/>
					</Field>
				)
				: <Text type='dimmed'>Any two neighbours of the same alignment will do.</Text>;
	}
};
