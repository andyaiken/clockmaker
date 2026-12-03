import type { Alert, AlertCondition, AlertEvent, AlertSubject } from '../../../models/alert.ts';
import type { AlignmentType } from '../../../enums/alignment-type.ts';
import type { Character } from '../../../models/character.ts';
import { Chips } from '../../controls/chips.tsx';
import { Field } from './field.tsx';
import { FieldRow } from './field-row.tsx';
import { HomebrewCharacterLogic } from '../../../logic/homebrew-character-logic.ts';
import { HomebrewEditorLogic } from '../../../logic/homebrew-editor-logic.ts';
import { Multiline } from '../../controls/multiline.tsx';
import { PickerButton } from '../../controls/picker-button.tsx';
import type { RoleType } from '../../../enums/role-type.ts';
import { Segmented } from '../../controls/segmented.tsx';
import { Text } from '../../controls/text.tsx';
import { Utility } from '../../../utils/utility.ts';

export const AlertEditor = (props: { character: Character, alert: Alert, onChange: (alert: Alert) => void }) => {
	const a = props.alert;
	const update = (changes: Partial<Alert>) => props.onChange({ ...a, ...changes });
	// Only reminders placed on other players mark someone
	const reminders = HomebrewCharacterLogic.getReminders(props.character).filter(r => r.data.type === 'assigned');

	const getSubjectChoice = (subject: AlertSubject) => {
		switch (subject.type) {
			case 'is':
				return (
					<Field label='Type'>
						<Chips
							options={HomebrewEditorLogic.allTypes.map(t => ({ id: t, label: t, role: HomebrewEditorLogic.getTypeRole(t) }))}
							selectedIDs={[ subject.role ]}
							onToggle={id => update({ subject: { type: 'is', role: id as AlignmentType | RoleType } })}
						/>
					</Field>
				);
			case 'reminder':
				return (
					<Field label='Reminder'>
						{
							reminders.length > 0 ?
								<Segmented
									options={reminders.map(r => ({ id: r.id, label: r.label || 'Untitled' }))}
									selectedID={subject.modifierID}
									onChange={id => update({ subject: { type: 'reminder', modifierID: id } })}
								/>
								:
								<Text type='dimmed'>Add a reminder that goes on another player first.</Text>
						}
					</Field>
				);
			case 'character':
				return (
					<Field label='Character'>
						<div>
							<PickerButton
								label={subject.characterID ? HomebrewEditorLogic.getCharacterOptions().find(o => o.id === subject.characterID)?.label ?? subject.characterID : 'Choose a character'}
								title='Character'
								options={HomebrewEditorLogic.getCharacterOptions(props.character.id)}
								selectedID={subject.characterID || null}
								onChange={id => update({ subject: { type: 'character', characterID: id } })}
							/>
						</div>
					</Field>
				);
			default:
				return null;
		}
	};

	return (
		<>
			<Field label='When' hint='Any of these'>
				<Chips
					options={HomebrewEditorLogic.alertEvents.map(e => ({ id: e.event, label: e.label }))}
					selectedIDs={a.events}
					onToggle={id => update({ events: Utility.toggle(a.events, id as AlertEvent) })}
				/>
			</Field>
			<FieldRow>
				<Field label='Happens to'>
					<div>
						<PickerButton
							label={HomebrewEditorLogic.alertSubjectTypes.find(t => t.type === a.subject.type)?.label ?? ''}
							title='Happens to'
							options={HomebrewEditorLogic.alertSubjectTypes.map(t => ({ id: t.type, label: t.label }))}
							selectedID={a.subject.type}
							onChange={id => update({ subject: HomebrewEditorLogic.createAlertSubject(id as AlertSubject[ 'type' ], props.character) })}
						/>
					</div>
				</Field>
				<Field label='Only if'>
					<Segmented
						options={HomebrewEditorLogic.alertConditions.map(o => ({ id: o.id, label: o.label }))}
						selectedID={a.condition ?? 'always'}
						onChange={id => update({ condition: id === 'always' ? null : id as AlertCondition })}
					/>
				</Field>
			</FieldRow>
			{getSubjectChoice(a.subject)}
			<Field label='Message' hint='Shown to you when it happens, while this character is alive'>
				<Multiline value={a.text} placeholder='eg If the Mayor dies at night, another player might die instead' minRows={1} autoFocus={a.text === ''} onChange={text => update({ text: text.slice(0, HomebrewCharacterLogic.textLength) })} />
			</Field>
		</>
	);
};
