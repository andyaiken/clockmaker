import { CharacterLogic } from '../../../../../logic/character-logic.ts';
import { Expander } from '../../../../controls/expander.tsx';
import type { Game } from '../../../../../models/game.ts';
import { GameLogic } from '../../../../../logic/game-logic.ts';
import { JinxListPanel } from '../../../script/jinx-list-panel.tsx';
import { PhaseType } from '../../../../../enums/phase-type.ts';
import { RuleListPanel } from '../../../script/rule-list-panel.tsx';
import { ScriptLogic } from '../../../../../logic/script-logic.ts';
import { Spacer } from '../../../../controls/spacer.tsx';
import { Text } from '../../../../controls/text.tsx';
import { WinLogic } from '../../../../../logic/win-logic.ts';

interface Props {
	game: Game;
}

// Custom rules, win conditions and jinxes in play: things to keep in mind all game, pinned to the top of the phase panel
export const WatchOuts = (props: Props) => {
	const conditions = props.game.phase.type === PhaseType.Setup ? [] : WinLogic.getWinConditions(props.game);
	const characters = GameLogic.getCharactersInPlay(props.game);
	const jinxes = CharacterLogic.getJinxes(characters);
	const rules = ScriptLogic.getRules(props.game.script);

	if ((rules.length === 0) && (conditions.length === 0) && (jinxes.length === 0)) {
		return null;
	}

	const summary = [
		rules.length > 0 ? `${rules.length} custom ${rules.length === 1 ? 'rule' : 'rules'}` : null,
		conditions.length > 0 ? `${conditions.length} win ${conditions.length === 1 ? 'condition' : 'conditions'}` : null,
		jinxes.length > 0 ? `${jinxes.length} ${jinxes.length === 1 ? 'jinx' : 'jinxes'}` : null
	].filter(Boolean).join(', ');

	return (
		<Expander label='Watch-outs' secondary={summary}>
			<Spacer>
				{
					rules.length > 0 ?
						<Spacer>
							<Text type='h3'>Custom rules</Text>
							<RuleListPanel script={props.game.script} />
						</Spacer>
						: null
				}
				{
					conditions.length > 0 ?
						<Spacer>
							<Text type='h3'>Win conditions in play</Text>
							{
								conditions.map(c => (
									<Text key={c.key}>
										{c.character.name}{c.owner ? ` (${c.owner.name})` : ''}: {c.text}
										{c.placedOn.length > 0 ? ` On: ${c.placedOn.map(p => p.name).join(', ')}.` : ''}
									</Text>
								))
							}
						</Spacer>
						: null
				}
				{
					jinxes.length > 0 ?
						<Spacer>
							<Text type='h3'>Jinxes in play</Text>
							<JinxListPanel characters={characters} />
						</Spacer>
						: null
				}
			</Spacer>
		</Expander>
	);
};
