import { DescriptionLogic } from '../../../../../../logic/description-logic.ts';
import type { EffectHasWinCondition } from '../../../../../../models/effect.ts';

interface Props {
	effect: EffectHasWinCondition;
}

export const HasWinConditionEffect = (props: Props) => {
	return <>{DescriptionLogic.describeEffect(props.effect)}</>;
};
