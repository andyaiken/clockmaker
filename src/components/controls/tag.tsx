import * as stylex from '@stylexjs/stylex';
import { font, palette, radius, space } from '../../tokens.stylex';
import type { ReactNode } from 'react';

interface Props {
	children: ReactNode;
}

const styles = stylex.create({
	tag: {
		display: 'inline-flex',
		alignItems: 'center',
		width: 'fit-content',
		borderRadius: radius.pill,
		backgroundColor: palette.backgroundDark,
		color: palette.textDimmed,
		fontSize: font.sm,
		fontWeight: '500',
		lineHeight: '18px',
		padding: `${space.xxs} ${space.md}`,
		whiteSpace: 'nowrap'
	}
});

// A small pill for a label, eg a script's type
export const Tag = (props: Props) => {
	return (
		<span {...stylex.props(styles.tag)}>
			{props.children}
		</span>
	);
};
