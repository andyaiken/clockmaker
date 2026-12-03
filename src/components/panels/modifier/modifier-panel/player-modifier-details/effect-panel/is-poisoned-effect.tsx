import { DescriptionLogic } from '../../../../../../logic/description-logic.ts';
import type { EffectIsPoisoned } from '../../../../../../models/effect.ts';

interface Props {
	effect: EffectIsPoisoned;
}

export const IsPoisonedEffect = (props: Props) => {
	return <>{DescriptionLogic.describeEffect(props.effect)}</>;
};
