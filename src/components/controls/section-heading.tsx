import * as stylex from '@stylexjs/stylex';
import { font, palette, space } from '../../tokens.stylex';
import type { ReactNode } from 'react';
import { Text } from './text';

interface Props {
	// Extra text beside the heading, eg '13 of 13'
	note?: string | null;
	// Shows the heading in red, eg for a count that's over its limit
	error?: boolean;
	align?: 'left' | 'right';
	placement?: 'above' | 'below';
	children: ReactNode;
}

const styles = stylex.create({
	heading: {
		display: 'flex',
		alignItems: 'baseline',
		gap: space.md
	},
	right: {
		justifyContent: 'flex-end',
		textAlign: 'right'
	},
	above: {
		padding: `0 ${space.md} ${space.xs} ${space.md}`,
		borderBottomWidth: '1px',
		borderBottomStyle: 'solid',
		borderBottomColor: palette.controlBorder,
		marginBottom: space.xs
	},
	below: {
		padding: `${space.xs} ${space.md} 0 ${space.md}`,
		borderTopWidth: '1px',
		borderTopStyle: 'solid',
		borderTopColor: palette.controlBorder,
		marginTop: space.xs
	},
	note: {
		fontSize: font.sm,
		color: palette.textDimmed
	},
	error: {
		color: palette.textError
	}
});

// A small uppercase heading with a rule beneath it, for a section of a longer list such as a script sheet
export const SectionHeading = (props: Props) => {
	return (
		<div {...stylex.props(styles.heading, props.align === 'right' && styles.right, props.placement === 'below' ? styles.below : styles.above)}>
			<Text type='label' error={props.error}>{props.children}</Text>
			{props.note ? <span {...stylex.props(styles.note, props.error && styles.error)}>{props.note}</span> : null}
		</div>
	);
};
