import { Field } from './field.tsx';
import { HomebrewEditorLogic } from '../../../logic/homebrew-editor-logic.ts';
import type { RoleType } from '../../../enums/role-type.ts';
import { Segmented } from '../../controls/segmented.tsx';

export const RoleChoice = (props: { role: RoleType, onChange: (role: RoleType) => void }) => {
	return (
		<Field label='Role'>
			<Segmented options={HomebrewEditorLogic.bagRoles.map(r => ({ id: r, label: r }))} selectedID={props.role} onChange={id => props.onChange(id as RoleType)} />
		</Field>
	);
};
