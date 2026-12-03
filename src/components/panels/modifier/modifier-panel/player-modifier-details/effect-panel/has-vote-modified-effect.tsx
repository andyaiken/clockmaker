import { DescriptionLogic } from '../../../../../../logic/description-logic.ts';
import type { EffectHasVoteModified } from '../../../../../../models/effect.ts';

interface Props {
	effect: EffectHasVoteModified;
}

export const HasVoteModifiedEffect = (props: Props) => {
	return <>{DescriptionLogic.describeEffect(props.effect)}</>;
};
