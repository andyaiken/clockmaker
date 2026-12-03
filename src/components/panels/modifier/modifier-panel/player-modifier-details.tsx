import { DescriptionLogic } from '../../../../logic/description-logic.ts';
import { DetailList } from '../detail-list.tsx';
import { EffectPanel } from './player-modifier-details/effect-panel.tsx';
import type { PlayerModifier } from '../../../../models/modifier.ts';

interface Props {
	modifier: PlayerModifier;
}

// Who a player modifier can go on, when, for how long, and what it does
export const PlayerModifierDetails = (props: Props) => {
	return (
		<DetailList
			items={[
				...DescriptionLogic.describePlayerModifier(props.modifier),
				...props.modifier.data.effects.map(e => <EffectPanel key={e.id} effect={e} />)
			]}
		/>
	);
};
