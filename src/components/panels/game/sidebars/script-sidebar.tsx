import * as stylex from '@stylexjs/stylex';
import type { Game } from '../../../../models/game';
import { GameLogic } from '../../../../logic/game-logic';
import { ScriptLogic } from '../../../../logic/script-logic';
import { ScriptPanel } from '../../script/script-panel';
import { space } from '../../../../tokens.stylex';

interface Props {
	game: Game;
}

const styles = stylex.create({
	scriptTab: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.xl
	}
});

// The game's script as a script sheet, with any Fabled and Loric in play, and its custom rules and jinxes when it has any
export const ScriptSidebar = (props: Props) => {
	const scriptCharacters = ScriptLogic.getCharacters(props.game.script);
	const available = GameLogic.getAvailableCharacters(props.game);
	// Monograms match the circle's: the script's characters first
	const scope = [ ...scriptCharacters, ...props.game.players.flatMap(p => p.character ? [ p.character ] : []), ...props.game.otherCharacters ];

	return (
		<div {...stylex.props(styles.scriptTab)}>
			<ScriptPanel
				script={props.game.script}
				characters={[ ...scriptCharacters, ...props.game.otherCharacters ]}
				jinxCharacters={available}
				monogramScope={scope}
			/>
		</div>
	);
};
