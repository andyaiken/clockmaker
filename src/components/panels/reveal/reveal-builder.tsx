import * as stylex from '@stylexjs/stylex';
import type { Reveal, RevealItem } from '../../../models/reveal';
import { Button } from '../../controls/button';
import { Callout } from '../../controls/callout';
import type { Game } from '../../../models/game';
import type { Player } from '../../../models/player';
import { RevealItemEditor } from './reveal-item-editor';
import { RevealLogic } from '../../../logic/reveal-logic';
import { Segmented } from '../../controls/segmented';
import { Sheet } from '../../controls/sheet';
import { ShowPlayerType } from '../../../enums/show-player-type';
import { Spacer } from '../../controls/spacer';
import { Text } from '../../controls/text';
import { WarningLogic } from '../../../logic/warning-logic';
import { useState } from 'react';

interface Props {
	game: Game;
	player?: Player;
	title: string;
	onClose: () => void;
	onShow: (reveal: Reveal) => void;
}

const styles = stylex.create({
	content: {
		height: '400px',
		overflowX: 'hidden',
		overflowY: 'auto'
	}
});

export const RevealBuilder = (props: Props) => {
	const [ selectedType, setSelectedType ] = useState<ShowPlayerType>(RevealLogic.adHocTypes[0]);
	const [ drafts, setDrafts ] = useState<Partial<Record<ShowPlayerType, RevealItem>>>(() => {
		const type = RevealLogic.adHocTypes[0];
		const item = RevealLogic.createAdHocItem(type, props.game, props.player ?? null);
		if (!item) {
			throw new Error(`Cannot create a reveal for ${type}`);
		}
		return { [type]: item };
	});
	const item = drafts[selectedType];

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
		<Sheet
			title={`${props.title} · ${RevealLogic.getTypeLabel(selectedType)}`}
			wide={true}
			onClose={props.onClose}
			footer={item ? <Button type='primary' label='Show' onClick={() => props.onShow({ items: [ item ], playerID: props.player ? props.player.id : null })} /> : null}
		>
			<div {...stylex.props(styles.content)}>
				<Spacer>
					{props.player ? WarningLogic.getWarnings(props.game, props.player).map(w => <Callout key={w} type='warning'><Text>{w}</Text></Callout>) : null}
					<Segmented
						label='Choose what to show'
						options={RevealLogic.adHocTypes.map(type => ({ id: type, label: RevealLogic.getTypeLabel(type) }))}
						selectedID={selectedType}
						overflow='menu'
						onChange={selectType}
					/>
					{
						item ?
							<RevealItemEditor
								game={props.game}
								item={item}
								onChange={updated => setDrafts(current => ({ ...current, [selectedType]: updated }))}
							/>
							: null
					}
				</Spacer>
			</div>
		</Sheet>
	);
};
