import { DescriptionLogic } from '../../../../../../logic/description-logic.ts';
import type { EffectBelievesTheyAre } from '../../../../../../models/effect.ts';

interface Props {
	effect: EffectBelievesTheyAre;
}

export const BelievesTheyAreEffect = (props: Props) => {
	return <>{DescriptionLogic.describeEffect(props.effect)}</>;
};
