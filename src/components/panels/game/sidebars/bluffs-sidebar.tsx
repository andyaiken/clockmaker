import { Center } from '../../../controls/center';
import { CharacterPanel } from '../../character-panel';
import { Divider } from '../../../controls/divider';
import type { Game } from '../../../../models/game';
import { Spacer } from '../../../controls/spacer';
import { Text } from '../../../controls/text';

interface Props {
	game: Game;
	onChange: (game: Game) => void;
}

// The Demon's bluffs, and any different ones other players were given (eg a Lunatic, or Minions with the Snitch)
export const BluffsSidebar = (props: Props) => {
	const demonIDs = props.game.bluffs.map(c => c.id).join(',');
	const others = props.game.players.filter(p => p.bluffs && (p.bluffs.map(c => c.id).join(',') !== demonIDs));

	return (
		<Spacer>
			{props.game.bluffs.length === 0 ? <Text type='dimmed'>No bluffs were chosen for this game.</Text> : null}
			{props.game.bluffs.map(c => <Center key={c.id}><CharacterPanel character={c} /></Center>)}
			{
				others.length > 0 ?
					<>
						<Divider />
						<Text type='h3'>Other bluffs</Text>
						{
							others.map(p => (
								<Text key={p.id}>
									{p.name} ({p.character?.name ?? 'no character'}): {(p.bluffs ?? []).map(c => c.name).join(', ') || 'none'}
								</Text>
							))
						}
					</>
					: null
			}
		</Spacer>
	);
};
