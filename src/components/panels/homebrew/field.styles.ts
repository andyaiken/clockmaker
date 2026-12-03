import * as stylex from '@stylexjs/stylex';
import { font, palette, space } from '../../../tokens.stylex';

export const styles = stylex.create({
	field: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.sm,
		minWidth: 0
	},
	label: {
		fontSize: font.sm,
		fontWeight: '600',
		color: palette.textDimmed
	},
	hint: {
		fontSize: font.sm,
		color: palette.textDimmed
	},
	row: {
		display: 'flex',
		flexDirection: 'row',
		flexWrap: 'wrap',
		alignItems: 'flex-start',
		gap: space.lg
	}
});
