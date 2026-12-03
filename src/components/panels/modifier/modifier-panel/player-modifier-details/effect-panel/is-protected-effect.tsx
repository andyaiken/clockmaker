import { DescriptionLogic } from '../../../../../../logic/description-logic.ts';
import type { EffectIsProtected } from '../../../../../../models/effect.ts';

interface Props {
	effect: EffectIsProtected;
}

export const IsProtectedEffect = (props: Props) => {
	return <>{DescriptionLogic.describeEffect(props.effect)}</>;
};
