import type { BagAdjustment } from '../../../models/bag-adjustment.ts';
import { BagAdjustmentType } from '../../../enums/bag-adjustment-type.ts';
import { CharacterChoice } from './character-choice.tsx';
import { Field } from './field.tsx';
import { FieldRow } from './field-row.tsx';
import { HomebrewEditorLogic } from '../../../logic/homebrew-editor-logic.ts';
import { NumbersField } from './numbers-field.tsx';
import { RoleChoice } from './role-choice.tsx';
import type { RoleType } from '../../../enums/role-type.ts';
import { Stepper } from '../../controls/stepper.tsx';
import { Toggle } from '../../controls/toggle.tsx';
import { TypeChips } from './type-chips.tsx';

export const AdjustmentEditor = (props: { adjustment: BagAdjustment, onChange: (adjustment: BagAdjustment) => void }) => {
	const a = props.adjustment;
	const update = (data: BagAdjustment[ 'data' ]) => props.onChange({ ...a, data: data } as BagAdjustment);

	switch (a.type) {
		case BagAdjustmentType.ChangeRoleCount:
			return (
				<>
					<RoleChoice role={a.data.role} onChange={role => update({ ...a.data, role: role })} />
					<FieldRow>
						<Toggle label='You choose the change' checked={a.data.options === null} onChange={value => update({ ...a.data, options: value ? null : [ 1 ] })} />
						{a.data.options !== null ? <NumbersField label='By' hint='One or more, for you to choose from' numbers={a.data.options} signed={true} onChange={options => update({ ...a.data, options: options })} /> : null}
					</FieldRow>
				</>
			);
		case BagAdjustmentType.SetRoleCount:
			return (
				<>
					<RoleChoice role={a.data.role} onChange={role => update({ ...a.data, role: role })} />
					<FieldRow>
						<Toggle label='You choose how many' checked={a.data.count === null} onChange={value => update({ ...a.data, count: value ? null : 0 })} />
						{a.data.count !== null ? <Stepper label='How many' value={a.data.count} min={0} max={15} onChange={value => update({ ...a.data, count: value })} /> : null}
					</FieldRow>
				</>
			);
		case BagAdjustmentType.AddCharacter:
			return (
				<>
					<CharacterChoice characterID={a.data.characterID} onChange={id => update({ ...a.data, characterID: id })} />
					<FieldRow>
						<Toggle label='As most of the players' checked={a.data.copies === 'majority'} onChange={value => update({ ...a.data, copies: value ? 'majority' : [ 1 ] })} />
						{a.data.copies !== 'majority' ? <NumbersField label='Copies' hint='One or more, for you to choose from' numbers={a.data.copies} signed={false} onChange={copies => update({ ...a.data, copies: copies })} /> : null}
					</FieldRow>
				</>
			);
		case BagAdjustmentType.ReplaceRole:
			return (
				<>
					<RoleChoice role={a.data.role} onChange={role => update({ ...a.data, role: role })} />
					<CharacterChoice characterID={a.data.characterID} onChange={id => update({ ...a.data, characterID: id })} />
				</>
			);
		case BagAdjustmentType.AllowDuplicates:
			return (
				<>
					<Field label='These tokens may be swapped'>
						<TypeChips types={a.data.replace} options={HomebrewEditorLogic.bagRoles} onChange={types => update({ ...a.data, replace: types as RoleType[] })} />
					</Field>
					<Field label='For duplicates of in-play'>
						<TypeChips types={a.data.copy} options={HomebrewEditorLogic.bagRoles} onChange={types => update({ ...a.data, copy: types as RoleType[] })} />
					</Field>
				</>
			);
	}
};
