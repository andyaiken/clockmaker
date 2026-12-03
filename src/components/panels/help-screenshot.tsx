import * as stylex from '@stylexjs/stylex';
import { palette, radius, shadow, space } from '../../tokens.stylex';
import { useState } from 'react';

const styles = stylex.create({
	button: {
		appearance: 'none',
		margin: 0,
		padding: 0,
		borderWidth: 0,
		backgroundColor: 'transparent',
		cursor: 'zoom-in',
		outline: {
			'default': 'none',
			':focus-visible': `3px solid ${palette.controlBorderHighlight}`
		},
		borderRadius: radius.medium
	},
	enlarged: {
		position: 'fixed',
		inset: 0,
		zIndex: 100,
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		padding: space.xxl,
		backgroundColor: 'rgb(0 0 0 / 0.7)',
		cursor: 'zoom-out'
	},
	enlargedImage: {
		maxWidth: '100%',
		maxHeight: '100%',
		borderRadius: radius.large,
		boxShadow: shadow.modal
	},
	image: {
		display: 'block',
		width: '100%',
		height: 'auto',
		borderRadius: radius.medium,
		borderWidth: '1px',
		borderStyle: 'solid',
		borderColor: palette.controlBorder,
		boxShadow: shadow.medium
	}
});

// Screenshots are optional: a topic whose picture is missing just shows its text
// Tapping one opens it full size; tapping again closes it
export const HelpScreenshot = (props: { id: string, alt: string }) => {
	const [ failed, setFailed ] = useState(false);
	const [ enlarged, setEnlarged ] = useState(false);
	const src = `${import.meta.env.BASE_URL}help/${props.id}.jpg`;
	if (failed) {
		return null;
	}
	return (
		<>
			<button type='button' aria-label={`${props.alt}: show full size`} {...stylex.props(styles.button)} onClick={() => setEnlarged(true)}>
				<img src={src} alt={props.alt} {...stylex.props(styles.image)} onError={() => setFailed(true)} />
			</button>
			{
				enlarged ?
					<div role='dialog' aria-label={props.alt} {...stylex.props(styles.enlarged)} onClick={() => setEnlarged(false)}>
						<img src={src} alt={props.alt} {...stylex.props(styles.enlargedImage)} />
					</div>
					: null
			}
		</>
	);
};
