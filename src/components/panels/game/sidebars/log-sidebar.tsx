import * as stylex from '@stylexjs/stylex';
import { font, palette, space } from '../../../../tokens.stylex';
import { Button } from '../../../controls/button';
import type { Game } from '../../../../models/game';
import { History } from 'lucide-react';
import { HistoryLogic } from '../../../../logic/history-logic';
import { PhaseLogic } from '../../../../logic/phase-logic';
import { Text } from '../../../controls/text';
import { Utility } from '../../../../utils/utility';

interface Props {
	game: Game;
	onLookBackChange: (key: string | null) => void;
}

const styles = stylex.create({
	logTab: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.lg
	},
	group: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.xs
	},
	heading: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: space.sm
	},
	entry: {
		display: 'flex',
		alignItems: 'baseline',
		gap: space.md
	},
	time: {
		flex: '0 0 auto',
		fontSize: font.xs,
		color: palette.textDimmed,
		fontVariantNumeric: 'tabular-nums'
	}
});

export const LogSidebar = (props: Props) => {
	const groups = PhaseLogic.getLogGroups(props.game);
	const currentKey = HistoryLogic.getPhaseKey(props.game.phase);
	const snapshotKeys = new Set(HistoryLogic.getSnapshots(props.game).map(snapshot => HistoryLogic.getPhaseKey(snapshot.phase)));

	return (
		<div {...stylex.props(styles.logTab)}>
			{
				groups.map((group, index) => {
					const key = HistoryLogic.getPhaseKey(group.entries[ 0 ].phase);
					const current = key === currentKey;
					const available = current || snapshotKeys.has(key);
					return (
						<div key={`${group.label}-${index}`} {...stylex.props(styles.group)}>
							<div {...stylex.props(styles.heading)}>
								<Text type='label'>{group.label}</Text>
								<Button
									type='quiet'
									icon={History}
									iconOnly={true}
									label={available ? (current ? `Show the current state of ${group.label}` : `Look back at the end of ${group.label}`) : `No snapshot available for ${group.label}`}
									disabled={!available}
									onClick={() => props.onLookBackChange(current ? null : key)}
								/>
							</div>
							{
								group.entries.map(entry => (
									<div key={entry.id} {...stylex.props(styles.entry)}>
										<span {...stylex.props(styles.time)}>{Utility.formatTime(entry.timestamp)}</span>
										<Text>{entry.text}</Text>
									</div>
								))
							}
						</div>
					);
				})
			}
			{groups.length === 0 ? <Text type='dimmed'>Nothing has happened yet.</Text> : null}
		</div>
	);
};
