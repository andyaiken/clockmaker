import * as stylex from '@stylexjs/stylex';
import { Button } from '../../../../controls/button.tsx';
import type { Game } from '../../../../../models/game.ts';
import { Group } from '../../../../controls/group.tsx';
import { PhaseLogic } from '../../../../../logic/phase-logic.ts';
import type { Reveal } from '../../../../../models/reveal.ts';
import { RevealBuilder } from '../../../reveal/reveal-builder.tsx';
import { Toggle } from '../../../../controls/toggle.tsx';
import { WinLogic } from '../../../../../logic/win-logic.ts';
import { space } from '../../../../../tokens.stylex.ts';
import { useState } from 'react';

interface Props {
	game: Game;
	number: number;
	suggestion: ReturnType<typeof WinLogic.getSuggestedResult>;
	onChange: (game: Game) => void;
	onShowReveal: (reveal: Reveal) => void;
}

const styles = stylex.create({
	actions: {
		display: 'flex',
		alignItems: 'center',
		gap: space.sm
	},
	endButton: {
		flex: '1 1 0%',
		minWidth: 0
	}
});

export const NightFooter = (props: Props) => {
	const [ showRevealBuilder, setShowRevealBuilder ] = useState<boolean>(false);

	return (
		<>
			{showRevealBuilder ? <Group><RevealBuilder game={props.game} onShow={props.onShowReveal} /></Group> : null}
			<div {...stylex.props(styles.actions)}>
				<Toggle label='Reveal' checked={showRevealBuilder} onChange={setShowRevealBuilder} />
				<div {...stylex.props(styles.endButton)}>
					<Button
						type={props.suggestion ? 'default' : 'primary'}
						block={true}
						label={`End Night ${props.number}`}
						onClick={() => props.onChange(PhaseLogic.endNight(props.game))}
					/>
				</div>
			</div>
		</>
	);
};
