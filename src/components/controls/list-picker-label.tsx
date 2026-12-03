import * as stylex from '@stylexjs/stylex';
import { font, palette, space } from '../../tokens.stylex';

const styles = stylex.create({
	rowText: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.xxs,
		minWidth: 0
	},
	rowTitle: {
		fontWeight: '600',
		lineHeight: 1.3
	},
	rowSubtitle: {
		color: palette.textDimmed,
		fontSize: font.sm,
		whiteSpace: 'nowrap',
		overflow: 'hidden',
		textOverflow: 'ellipsis'
	}
});

// The usual content of a row: a name, with a dimmed line of detail under it
export const ListPickerLabel = (props: { title: string, subtitle: string }) => {
	return (
		<div {...stylex.props(styles.rowText)}>
			<div {...stylex.props(styles.rowTitle)}>{props.title}</div>
			<div {...stylex.props(styles.rowSubtitle)}>{props.subtitle}</div>
		</div>
	);
};
