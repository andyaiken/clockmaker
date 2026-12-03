import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { styles } from './field.styles';

// A labelled control in an editor, with an optional line of help under it
export const Field = (props: { label: string, hint?: string, children: ReactNode }) => {
	return (
		<div {...stylex.props(styles.field)}>
			<div {...stylex.props(styles.label)}>{props.label}</div>
			{props.children}
			{props.hint ? <div {...stylex.props(styles.hint)}>{props.hint}</div> : null}
		</div>
	);
};
