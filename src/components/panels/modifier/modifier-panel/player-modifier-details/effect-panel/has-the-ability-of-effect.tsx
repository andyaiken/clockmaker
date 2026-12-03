import { DescriptionLogic } from '../../../../../../logic/description-logic.ts';
import type { EffectHasTheAbilityOf } from '../../../../../../models/effect.ts';

interface Props {
	effect: EffectHasTheAbilityOf;
}

export const HasTheAbilityOfEffect = (props: Props) => {
	return <>{DescriptionLogic.describeEffect(props.effect)}</>;
};
