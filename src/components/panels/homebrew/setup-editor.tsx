import * as stylex from '@stylexjs/stylex';
import type { BagModifier, SeatingModifier } from '../../../models/modifier.ts';
import { BagAdjustmentList } from './bag-adjustment-list.tsx';
import type { Character } from '../../../models/character.ts';
import { Field } from './field.tsx';
import { HomebrewEditorLogic } from '../../../logic/homebrew-editor-logic.ts';
import { ModifierType } from '../../../enums/modifier-type.ts';
import { SeatingRequirementList } from './seating-requirement-list.tsx';
import { TextBox } from '../../controls/textbox.tsx';
import { Toggle } from '../../controls/toggle.tsx';
import { space } from '../../../tokens.stylex.ts';

interface Props {
	character: Character;
	onChange: (character: Character) => void;
}

const styles = stylex.create({
	section: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.md
	}
});

// How the character changes the bag, and where players must sit
export const SetupEditor = (props: Props) => {
	const c = props.character;
	const bag = HomebrewEditorLogic.getBagModifier(c);
	const seating = HomebrewEditorLogic.getSeatingModifier(c);
	const setBag = (modifier: BagModifier | null) => props.onChange(HomebrewEditorLogic.setSetupModifier(c, ModifierType.BagModifier, modifier));
	const setSeating = (modifier: SeatingModifier | null) => props.onChange(HomebrewEditorLogic.setSetupModifier(c, ModifierType.SeatingModifier, modifier));

	return (
		<>
			<div {...stylex.props(styles.section)}>
				<Toggle
					label='Changes the bag'
					description='eg [+1 Outsider]'
					checked={bag !== null}
					onChange={value => setBag(value ? HomebrewEditorLogic.createBagModifier(c.id) : null)}
				/>
				{
					bag ?
						<>
							<Field label='On the script sheet' hint='The bag changes below are applied for you; leave them out to adjust the bag by hand'>
								<TextBox value={bag.data.text} placeholder='eg +1 Outsider' maxLength={60} onChange={text => setBag({ ...bag, data: { ...bag.data, text: text } })} />
							</Field>
							<BagAdjustmentList character={c} adjustments={bag.data.adjustments} onChange={adjustments => setBag({ ...bag, data: { ...bag.data, adjustments: adjustments } })} />
						</>
						: null
				}
			</div>
			<div {...stylex.props(styles.section)}>
				<Toggle
					label='Has a seating rule'
					description='eg sits next to the Demon'
					checked={seating !== null}
					onChange={value => setSeating(value ? HomebrewEditorLogic.createSeatingModifier(c.id) : null)}
				/>
				{
					seating ?
						<>
							<Field label='On the script sheet'>
								<TextBox value={seating.data.text} placeholder='eg Sits next to the Demon' maxLength={60} onChange={text => setSeating({ ...seating, data: { ...seating.data, text: text } })} />
							</Field>
							<SeatingRequirementList character={c} requirements={seating.data.requirements} onChange={requirements => setSeating({ ...seating, data: { ...seating.data, requirements: requirements } })} />
						</>
						: null
				}
			</div>
		</>
	);
};
