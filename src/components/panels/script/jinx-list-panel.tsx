import { Callout } from '../../controls/callout';
import type { Character } from '../../../models/character';
import { CharacterLogic } from '../../../logic/character-logic';
import { Spacer } from '../../controls/spacer';

interface Props {
	characters: Character[];
}

export const JinxListPanel = (props: Props) => {
	const jinxes = CharacterLogic.getJinxes(props.characters);
	if (jinxes.length === 0) {
		return null;
	}

	return (
		<Spacer>
			{
				jinxes.map(j => (
					<Callout key={`${j.character.id}-${j.other.id}`}>
						{j.character.name} and {j.other.name}: {j.text}
					</Callout>
				))
			}
		</Spacer>
	);
};
