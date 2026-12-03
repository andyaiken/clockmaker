import * as stylex from '@stylexjs/stylex';
import { palette, radius, shadow, space } from '../../tokens.stylex';
import type { ReactNode } from 'react';

interface Props {
	children: ReactNode;
}

const styles = stylex.create({
	group: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.sm,
		padding: space.lg,
		borderRadius: radius.large,
		backgroundColor: palette.controlFace,
		boxShadow: shadow.low
	}
});

// A card that holds one section, eg a nomination or the Setup steps
export const Group = (props: Props) => {
	return (
		<section {...stylex.props(styles.group)}>
			{props.children}
		</section>
	);
};
