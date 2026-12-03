import { Field } from './field.tsx';
import { HomebrewEditorLogic } from '../../../logic/homebrew-editor-logic.ts';
import { TextBox } from '../../controls/textbox.tsx';
import { useState } from 'react';

export const NumbersField = (props: { label: string, hint: string, numbers: number[], signed: boolean, onChange: (numbers: number[]) => void }) => {
	const [ text, setText ] = useState(HomebrewEditorLogic.formatNumbers(props.numbers, props.signed));
	return (
		<Field label={props.label} hint={props.hint}>
			<TextBox
				value={text}
				placeholder={props.signed ? 'eg +1, -1' : 'eg 1, 2, 3'}
				maxLength={40}
				onChange={value => {
					setText(value);
					const numbers = HomebrewEditorLogic.parseNumbers(value);
					if (numbers.length > 0) {
						props.onChange(numbers);
					}
				}}
			/>
		</Field>
	);
};
