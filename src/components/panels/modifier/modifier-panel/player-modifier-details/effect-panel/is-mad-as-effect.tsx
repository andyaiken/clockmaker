import { DescriptionLogic } from '../../../../../../logic/description-logic.ts';
import type { EffectIsMadAs } from '../../../../../../models/effect.ts';

interface Props {
	effect: EffectIsMadAs;
}

export const IsMadAsEffect = (props: Props) => {
	return <>{DescriptionLogic.describeEffect(props.effect)}</>;
};
