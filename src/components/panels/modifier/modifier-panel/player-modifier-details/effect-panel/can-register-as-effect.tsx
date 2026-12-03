import { DescriptionLogic } from '../../../../../../logic/description-logic.ts';
import type { EffectCanRegisterAs } from '../../../../../../models/effect.ts';

interface Props {
	effect: EffectCanRegisterAs;
}

export const CanRegisterAsEffect = (props: Props) => {
	return <>{DescriptionLogic.describeEffect(props.effect)}</>;
};
