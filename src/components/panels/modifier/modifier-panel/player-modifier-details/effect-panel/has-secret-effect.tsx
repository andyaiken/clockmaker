import { DescriptionLogic } from '../../../../../../logic/description-logic.ts';
import type { EffectHasSecret } from '../../../../../../models/effect.ts';

interface Props {
	effect: EffectHasSecret;
}

export const HasSecretEffect = (props: Props) => {
	return <>{DescriptionLogic.describeEffect(props.effect)}</>;
};
