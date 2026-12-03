import { DescriptionLogic } from '../../../../../../logic/description-logic.ts';
import type { EffectKeepsAbility } from '../../../../../../models/effect.ts';

interface Props {
	effect: EffectKeepsAbility;
}

export const KeepsAbilityEffect = (props: Props) => {
	return <>{DescriptionLogic.describeEffect(props.effect)}</>;
};
