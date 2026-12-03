import { DescriptionLogic } from '../../../../logic/description-logic.ts';
import { DetailList } from '../detail-list.tsx';
import type { SeatingModifier } from '../../../../models/modifier.ts';

interface Props {
	modifier: SeatingModifier;
}

// Where players must sit for a seating modifier
export const SeatingModifierDetails = (props: Props) => {
	const requirements = props.modifier.data.requirements;
	return (
		<DetailList
			items={requirements.length > 0 ? requirements.map(DescriptionLogic.describeRequirement) : [ 'The Storyteller arranges the seats by hand' ]}
		/>
	);
};
