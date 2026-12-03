import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { space } from '../../tokens.stylex';

interface Props {
	orientation?: 'horizontal' | 'vertical';
	children?: ReactNode;
}

const styles = stylex.create({
	spacer: {
		display: 'flex',
		gap: space.md
	},
	horizontal: {
		flexDirection: 'row',
		flexWrap: 'wrap'
	},
	vertical: {
		flexDirection: 'column'
	}
});

export const Spacer = (props: Props) => {
	return (
		<div {...stylex.props(styles.spacer, props.orientation === 'horizontal' ? styles.horizontal : styles.vertical)}>
			{props.children}
		</div>
	);
};
