import * as stylex from '@stylexjs/stylex';
import { font, palette, space } from '../../../tokens.stylex';
import type { ReactNode } from 'react';

interface Props {
	items: ReactNode[];
}

const styles = stylex.create({
	list: {
		margin: 0,
		paddingLeft: space.xl,
		fontSize: font.sm,
		color: palette.text,
		display: 'flex',
		flexDirection: 'column',
		gap: space.xxs
	}
});

// A bulleted list of a modifier's details
export const DetailList = (props: Props) => {
	if (props.items.length === 0) {
		return null;
	}

	return (
		<ul {...stylex.props(styles.list)}>
			{props.items.map((item, n) => <li key={n}>{item}</li>)}
		</ul>
	);
};
