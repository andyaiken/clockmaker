import { DescriptionLogic } from '../../../../../../logic/description-logic.ts';
import type { EffectIsDrunk } from '../../../../../../models/effect.ts';

interface Props {
	effect: EffectIsDrunk;
}

export const IsDrunkEffect = (props: Props) => {
	return <>{DescriptionLogic.describeEffect(props.effect)}</>;
};
