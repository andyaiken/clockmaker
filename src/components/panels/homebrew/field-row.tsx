import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { styles } from './field.styles';

// Fields side by side, wrapping when there isn't room
export const FieldRow = (props: { children: ReactNode }) => {
	return <div {...stylex.props(styles.row)}>{props.children}</div>;
};
