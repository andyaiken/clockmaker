import * as stylex from '@stylexjs/stylex';
import { font, palette } from '../../tokens.stylex';
import type { ReactNode } from 'react';

interface Props {
	// label is a small uppercase heading for a group of items, eg a list section
	type?: 'body' | 'h1' | 'h2' | 'h3' | 'label' | 'dimmed';
	// Shows the text in red, eg for a count that's over its limit
	error?: boolean;
	children: ReactNode;
}

const styles = stylex.create({
	text: {
		color: palette.text,
		fontSize: font.base
	},
	body: {
		//
	},
	h1: {
		color: palette.textHeader,
		fontSize: font.xxl,
		fontWeight: '600'
	},
	h2: {
		color: palette.textHeader,
		fontSize: font.xl,
		fontWeight: '600'
	},
	h3: {
		color: palette.textHeader,
		fontSize: font.lg,
		fontWeight: '600'
	},
	label: {
		color: palette.textDimmed,
		fontSize: font.sm,
		fontWeight: '700',
		textTransform: 'uppercase',
		letterSpacing: '0.06em'
	},
	dimmed: {
		color: palette.textDimmed
	},
	error: {
		color: palette.textError
	}
});

export const Text = (props: Props) => {
	return (
		<div {...stylex.props(styles.text, styles[ props.type || 'body' ], props.error && styles.error)}>
			{props.children}
		</div>
	);
};
