import * as stylex from '@stylexjs/stylex';
import { BookMarked } from 'lucide-react';
import type { Character } from '../../../models/character';
import { CharacterListPanel } from './character-list-panel';
import { CharacterLogic } from '../../../logic/character-logic';
import { ExternalLinkButton } from '../../controls/external-link-button';
import { JinxListPanel } from './jinx-list-panel';
import { RoleType } from '../../../enums/role-type';
import { RuleListPanel } from './rule-list-panel';
import type { Script } from '../../../models/script';
import { ScriptLogic } from '../../../logic/script-logic';
import { SectionHeading } from '../../controls/section-heading';
import { Text } from '../../controls/text';
import { space } from '../../../tokens.stylex';

interface Props {
	script: Script;
	characters: Character[];
	jinxCharacters: Character[];
	monogramScope?: Character[];
}

const styles = stylex.create({
	content: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.xl
	},
	title: {
		display: 'flex',
		flexDirection: 'row',
		alignItems: 'baseline',
		justifyContent: 'space-between',
		gap: space.md
	},
	section: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.xxs
	}
});

export const ScriptPanel = (props: Props) => {
	const almanac = ScriptLogic.getAlmanacLink(props.script);

	return (
		<div {...stylex.props(styles.content)}>
			<div {...stylex.props(styles.title)}>
				<Text type='h1'>{props.script.name}</Text>
				{almanac ? <ExternalLinkButton url={almanac} icon={BookMarked} description='Almanac' /> : null}
			</div>
			<CharacterListPanel
				characters={props.characters}
				roles={[ ...ScriptLogic.scriptRoles, RoleType.Fabled, RoleType.Loric ]}
				monogramScope={props.monogramScope}
			/>
			{
				ScriptLogic.getRules(props.script).length > 0 ?
					<div {...stylex.props(styles.section)}>
						<SectionHeading>Custom rules</SectionHeading>
						<RuleListPanel script={props.script} />
					</div>
					: null
			}
			{
				CharacterLogic.getJinxes(props.jinxCharacters).length > 0 ?
					<div {...stylex.props(styles.section)}>
						<SectionHeading>Jinxes</SectionHeading>
						<JinxListPanel characters={props.jinxCharacters} />
					</div>
					: null
			}
		</div>
	);
};
