import type { AlignmentType } from '../../../enums/alignment-type';
import { Chips } from '../../controls/chips';
import { HomebrewEditorLogic } from '../../../logic/homebrew-editor-logic';
import type { RoleType } from '../../../enums/role-type';
import { Utility } from '../../../utils/utility';

// Good, Evil and the roles, any number of them; none chosen means anyone
export const TypeChips = (props: { types: (AlignmentType | RoleType)[], options?: (AlignmentType | RoleType)[], onChange: (types: (AlignmentType | RoleType)[]) => void }) => {
	return (
		<Chips
			options={(props.options ?? HomebrewEditorLogic.allTypes).map(t => ({ id: t, label: t, role: HomebrewEditorLogic.getTypeRole(t) }))}
			selectedIDs={props.types}
			onToggle={id => props.onChange(Utility.toggle(props.types, id as AlignmentType | RoleType))}
		/>
	);
};
