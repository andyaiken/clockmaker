import type { Character } from '../../../models/character.ts';
import { EffectList } from './effect-list.tsx';
import { Field } from './field.tsx';
import { FieldRow } from './field-row.tsx';
import { HomebrewCharacterLogic } from '../../../logic/homebrew-character-logic.ts';
import { Multiline } from '../../controls/multiline.tsx';
import type { PlayerModifier } from '../../../models/modifier.ts';
import { Segmented } from '../../controls/segmented.tsx';
import { Stepper } from '../../controls/stepper.tsx';
import { TextBox } from '../../controls/textbox.tsx';
import { Toggle } from '../../controls/toggle.tsx';
import { TypeChips } from './type-chips.tsx';

export const ReminderEditor = (props: { character: Character, reminder: PlayerModifier, onChange: (reminder: PlayerModifier) => void }) => {
	const r = props.reminder;
	const data = r.data;
	const update = (changes: Partial<PlayerModifier[ 'data' ]>) => props.onChange({ ...r, data: { ...data, ...changes } });
	const types = data.restrictions.filter(t => t !== 'not_self');
	const notSelf = data.restrictions.includes('not_self');

	return (
		<>
			<FieldRow>
				<Field label='Reminder'>
					<TextBox value={r.label} placeholder='eg Poisoned' maxLength={HomebrewCharacterLogic.nameLength} autoFocus={r.label === ''} onChange={label => props.onChange({ ...r, label: label })} />
				</Field>
				<Field label='Goes on'>
					<Segmented
						options={[ { id: 'self', label: 'This character' }, { id: 'assigned', label: 'Another player' } ]}
						selectedID={data.type}
						onChange={id => update({ type: id as 'self' | 'assigned' })}
					/>
				</Field>
			</FieldRow>
			<Field label='What it means'>
				<Multiline value={data.text} placeholder='eg Poisoned by the Lamplighter until dusk' minRows={1} onChange={text => update({ text: text.slice(0, HomebrewCharacterLogic.textLength) })} />
			</Field>
			{
				data.type === 'assigned' ?
					<>
						<Field label='Who it can go on' hint='None chosen means anyone'>
							<TypeChips types={types} onChange={value => update({ restrictions: notSelf ? [ ...value, 'not_self' ] : value })} />
						</Field>
						<FieldRow>
							<Toggle label='Not on this character' checked={notSelf} onChange={value => update({ restrictions: value ? [ ...types, 'not_self' ] : types })} />
							<Toggle label='Any number of players' checked={data.max === null} onChange={value => update({ max: value ? null : 1 })} />
							{data.max !== null ? <Stepper label='Most players' value={data.max} min={1} max={10} onChange={value => update({ max: value })} /> : null}
						</FieldRow>
					</>
					: null
			}
			<FieldRow>
				<Field label='Placed'>
					<Segmented
						options={[ { id: 'no', label: 'During the game' }, { id: 'optional', label: 'May be in setup' }, { id: 'yes', label: 'In setup' } ]}
						selectedID={data.setup}
						onChange={id => update({ setup: id as 'yes' | 'no' | 'optional' })}
					/>
				</Field>
				<Field label='Removed'>
					<Segmented
						options={[ { id: 'never', label: 'By you' }, { id: 'dawn', label: 'At dawn' }, { id: 'dusk', label: 'At dusk' } ]}
						selectedID={data.expires}
						onChange={id => update({ expires: id as 'never' | 'dawn' | 'dusk' })}
					/>
				</Field>
			</FieldRow>
			<Field label='Effects on the player'>
				<EffectList character={props.character} effects={data.effects} onChange={effects => update({ effects: effects })} />
			</Field>
		</>
	);
};
