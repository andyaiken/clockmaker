import * as stylex from '@stylexjs/stylex';
import { font, palette, radius, size, space } from '../../tokens.stylex';
import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { Text } from './text';

interface Props {
	label: string;
	secondary?: string;
	startOpen?: boolean;
	children: ReactNode;
}

const styles = stylex.create({
	header: {
		width: '100%',
		minHeight: size.control,
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: space.md,
		borderWidth: '1px',
		borderStyle: 'solid',
		borderColor: palette.controlBorder,
		backgroundColor: {
			'default': palette.controlFace,
			':hover': { 'default': null, '@media (hover: hover)': palette.controlFaceHighlight },
			':active': palette.controlFaceHighlight
		},
		appearance: 'none',
		margin: 0,
		borderRadius: radius.medium,
		fontFamily: 'inherit',
		outline: {
			'default': 'none',
			':focus-visible': `2px solid ${palette.controlBorderHighlight}`
		},
		outlineOffset: '2px',
		color: palette.text,
		padding: `${space.sm} ${space.md}`,
		fontSize: font.base,
		textAlign: 'left',
		cursor: 'pointer',
		transition: {
			'default': 'border-radius 200ms ease',
			'@media (prefers-reduced-motion: reduce)': 'none'
		}
	},
	// The label and its secondary text sit side by side, and wrap tightly onto a second line when they don't fit
	titles: {
		display: 'flex',
		flexWrap: 'wrap',
		alignItems: 'baseline',
		columnGap: space.sm,
		rowGap: space.xxs
	},
	// When open, the header's bottom corners square off to join the content below
	headerOpen: {
		borderBottomLeftRadius: 0,
		borderBottomRightRadius: 0
	},
	// Hovering the header highlights the whole outline, header and content together
	borderHighlight: {
		borderColor: palette.controlBorderHighlight
	},
	indicator: {
		width: '8px',
		height: '8px',
		flexShrink: 0,
		borderWidth: '0',
		borderRightWidth: '2px',
		borderBottomWidth: '2px',
		borderStyle: 'solid',
		borderColor: palette.text,
		transform: 'rotate(45deg)',
		transition: {
			'default': 'transform 200ms ease',
			'@media (prefers-reduced-motion: reduce)': 'none'
		}
	},
	indicatorOpen: {
		transform: 'rotate(225deg)'
	},
	content: {
		display: 'grid',
		gridTemplateRows: '0fr',
		transition: {
			'default': 'grid-template-rows 200ms ease',
			'@media (prefers-reduced-motion: reduce)': 'none'
		}
	},
	contentOpen: {
		gridTemplateRows: '1fr'
	},
	contentInner: {
		minHeight: 0,
		overflow: 'hidden'
	},
	contentBody: {
		borderWidth: '1px',
		borderStyle: 'solid',
		// The header's bottom border separates the two
		borderTopWidth: 0,
		borderColor: palette.controlBorder,
		borderBottomLeftRadius: '10px',
		borderBottomRightRadius: '10px',
		backgroundColor: palette.controlFace,
		padding: space.md
	}
});

export const Expander = (props: Props) => {
	const [ open, setOpen ] = useState(props.startOpen ?? false);
	// Only a mouse hovers; a touch shouldn't leave the outline highlighted
	const [ hovered, setHovered ] = useState(false);
	const contentID = useId();

	return (
		<div>
			<button
				type='button'
				aria-expanded={open}
				aria-controls={contentID}
				{...stylex.props(styles.header, open && styles.headerOpen, hovered && styles.borderHighlight)}
				onClick={() => setOpen(previous => !previous)}
				onPointerEnter={e => setHovered(e.pointerType === 'mouse')}
				onPointerLeave={() => setHovered(false)}
			>
				<div {...stylex.props(styles.titles)}>
					<Text>{props.label}</Text>
					{
						props.secondary ?
							<Text type='dimmed'>{props.secondary}</Text>
							: null
					}
				</div>
				<span aria-hidden='true' {...stylex.props(styles.indicator, open && styles.indicatorOpen)} />
			</button>
			<div id={contentID} inert={!open} {...stylex.props(styles.content, open && styles.contentOpen)}>
				<div {...stylex.props(styles.contentInner)}>
					<div {...stylex.props(styles.contentBody, hovered && styles.borderHighlight)}>
						{props.children}
					</div>
				</div>
			</div>
		</div>
	);
};
