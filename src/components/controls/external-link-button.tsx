import * as stylex from '@stylexjs/stylex';
import { ExternalLink, type LucideIcon } from 'lucide-react';
import { buttonStyles } from './button';
import { palette } from '../../tokens.stylex';

interface Props {
	url: string;
	icon?: LucideIcon;
	description?: string;
}

const styles = stylex.create({
	externalLink: {
		textDecoration: 'none',
		alignSelf: 'center',
		width: '32px',
		height: '32px',
		borderRadius: '50%',
		display: 'grid',
		placeItems: 'center',
		color: palette.textDimmed,
		backgroundColor: {
			'default': 'transparent',
			':hover': { 'default': null, '@media (hover: hover)': palette.controlFaceHighlight },
			':active': palette.controlFaceHighlight
		},
		opacity: {
			'default': 0.6,
			':hover': 1,
			':focus-visible': 1
		}
	}
});

export const ExternalLinkButton = (props: Props) => {
	const Icon = props.icon || ExternalLink;
	return (
		<a
			href={props.url}
			target='_blank'
			rel='noopener noreferrer'
			aria-label={props.description}
			title={props.description}
			{...stylex.props(styles.externalLink)}
		>
			<Icon size={18} strokeWidth={undefined} aria-hidden='true' {...stylex.props(buttonStyles.icon)} />
		</a>
	);
};
