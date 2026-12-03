import * as stylex from '@stylexjs/stylex';
import type { Reveal, RevealItem } from '../../../models/reveal';
import { Button } from '../../controls/button';
import { Callout } from '../../controls/callout';
import type { Game } from '../../../models/game';
import { PickerButton } from '../../controls/picker-button';
import type { Player } from '../../../models/player';
import { RevealItemEditor } from './reveal-item-editor';
import { RevealLogic } from '../../../logic/reveal-logic';
import { ShowPlayerType } from '../../../enums/show-player-type';
import { Spacer } from '../../controls/spacer';
import { Text } from '../../controls/text';
import { WarningLogic } from '../../../logic/warning-logic';
import { X } from 'lucide-react';
import { space } from '../../../tokens.stylex';
import { useState } from 'react';

interface Props {
	game: Game;
	player?: Player;
	onShow: (reveal: Reveal) => void;
}

const styles = stylex.create({
	header: {
		display: 'flex',
		flexWrap: 'wrap',
		alignItems: 'center',
		gap: space.xs
	},
	actions: {
		display: 'flex',
		gap: space.xs,
		marginLeft: 'auto'
	}
});

export const RevealBuilder = (props: Props) => {
	const [ selectedType, setSelectedType ] = useState<ShowPlayerType | null>(null);
	const [ drafts, setDrafts ] = useState<Partial<Record<ShowPlayerType, RevealItem>>>({});
	const item = selectedType ? drafts[selectedType] : undefined;

	const selectType = (id: string) => {
		const type = RevealLogic.adHocTypes.find(t => t === id);
		if (!type) {
			return;
		}
		if (!drafts[type]) {
			const newItem = RevealLogic.createAdHocItem(type, props.game, props.player ?? null);
			if (!newItem) {
				return;
			}
			setDrafts(current => ({ ...current, [type]: newItem }));
		}
		setSelectedType(type);
	};

	return (
		<Spacer>
			{props.player ? WarningLogic.getWarnings(props.game, props.player).map(w => <Callout key={w} type='warning'><Text>{w}</Text></Callout>) : null}
			<div {...stylex.props(styles.header)}>
				<PickerButton
					label={selectedType ? RevealLogic.getTypeLabel(selectedType) : 'Choose what to show'}
					title='Choose what to show'
					options={RevealLogic.adHocTypes.map(type => ({ id: type, label: RevealLogic.getTypeLabel(type) }))}
					selectedID={selectedType}
					layout='compact-grid'
					onChange={selectType}
				/>
				{
					item ?
						<div {...stylex.props(styles.actions)}>
							<Button type='primary' label='Show' onClick={() => props.onShow({ items: [ item ], playerID: props.player ? props.player.id : null })} />
							<Button
								type='quiet'
								icon={X}
								iconOnly={true}
								label='Cancel'
								onClick={() => {
									setSelectedType(null);
									setDrafts({});
								}}
							/>
						</div>
						: null
				}
			</div>
			{
				item && selectedType ?
					<RevealItemEditor
						game={props.game}
						item={item}
						onChange={updated => setDrafts(current => ({ ...current, [selectedType]: updated }))}
					/>
					: null
			}
		</Spacer>
	);
};
