import { CharacterLogic } from '../../../logic/character-logic.ts';
import { Field } from './field.tsx';
import { HomebrewEditorLogic } from '../../../logic/homebrew-editor-logic.ts';
import { PickerButton } from '../../controls/picker-button.tsx';

export const CharacterChoice = (props: { characterID: string, onChange: (id: string) => void }) => {
	return (
		<Field label='Character'>
			<PickerButton
				label={CharacterLogic.getName(props.characterID)}
				title='Character'
				options={HomebrewEditorLogic.getCharacterOptions()}
				selectedID={props.characterID}
				onChange={props.onChange}
			/>
		</Field>
	);
};
