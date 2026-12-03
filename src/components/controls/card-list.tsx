import * as stylex from '@stylexjs/stylex';
import { ArrowDown, ArrowUp, ChevronDown, Trash2 } from 'lucide-react';
import { font, palette, radius, shadow, space } from '../../tokens.stylex';
import { Button } from './button';
import type { ReactNode } from 'react';
import { Text } from './text';

export interface CardListItem {
	id: string;
	// A short label above the title, eg the kind of item
	eyebrow?: string;
	// What the item does, in a line
	title: string;
	// eg the text shown to the player
	subtitle?: string;
	// The item's editor, shown when it's open
	content: ReactNode;
}

interface Props {
	items: CardListItem[];
	// The item that's open; one at a time, so the list stays short
	openID: string | null;
	onOpen: (id: string | null) => void;
	// Leave out for lists whose order doesn't matter
	onMove?: (index: number, direction: -1 | 1) => void;
	onRemove: (index: number) => void;
	// Read out by VoiceOver for the remove button, eg 'Remove step'
	removeLabel: string;
	emptyText?: string;
}

const styles = stylex.create({
	list: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.sm
	},
	card: {
		borderWidth: '1px',
		borderStyle: 'solid',
		borderColor: palette.controlBorder,
		borderRadius: radius.large,
		backgroundColor: palette.controlFace,
		overflow: 'hidden'
	},
	open: {
		borderColor: palette.controlBorderHighlight,
		boxShadow: shadow.medium
	},
	header: {
		appearance: 'none',
		width: '100%',
		margin: 0,
		padding: `${space.md} ${space.lg} ${space.md} ${space.lg}`,
		display: 'flex',
		flexDirection: 'row',
		alignItems: 'center',
		gap: space.md,
		borderWidth: 0,
		backgroundColor: {
			'default': 'transparent',
			':hover': { 'default': null, '@media (hover: hover)': palette.controlFaceHighlight }
		},
		color: palette.text,
		fontFamily: 'inherit',
		textAlign: 'left',
		cursor: 'pointer'
	},
	text: {
		flex: '1 1 auto',
		minWidth: 0,
		display: 'flex',
		flexDirection: 'column',
		gap: space.xxs
	},
	title: {
		fontSize: font.base,
		fontWeight: '600',
		lineHeight: 1.3
	},
	subtitle: {
		fontSize: font.sm,
		color: palette.textDimmed,
		whiteSpace: 'nowrap',
		overflow: 'hidden',
		textOverflow: 'ellipsis'
	},
	chevron: {
		flexShrink: 0,
		color: palette.textDimmed,
		transition: 'transform 0.15s ease'
	},
	chevronOpen: {
		transform: 'rotate(180deg)'
	},
	body: {
		padding: `${space.xs} ${space.lg} ${space.lg}`,
		display: 'flex',
		flexDirection: 'column',
		gap: space.lg
	},
	footer: {
		display: 'flex',
		flexDirection: 'row',
		justifyContent: 'flex-end',
		gap: space.xs,
		paddingTop: space.md,
		borderTopWidth: '1px',
		borderTopStyle: 'solid',
		borderTopColor: palette.controlBorder
	},
	empty: {
		padding: `${space.lg} ${space.lg}`,
		borderWidth: '1px',
		borderStyle: 'dashed',
		borderColor: palette.controlBorder,
		borderRadius: radius.large,
		fontSize: font.md,
		color: palette.textDimmed
	}
});

// A list of cards, each showing what an item does in a line; tap one to open its editor in place
export const CardList = (props: Props) => {
	if (props.items.length === 0) {
		return props.emptyText ? <div {...stylex.props(styles.empty)}>{props.emptyText}</div> : null;
	}

	return (
		<div {...stylex.props(styles.list)}>
			{
				props.items.map((item, index) => {
					const open = item.id === props.openID;
					return (
						<div key={item.id} {...stylex.props(styles.card, open && styles.open)}>
							<button type='button' aria-expanded={open} {...stylex.props(styles.header)} onClick={() => props.onOpen(open ? null : item.id)}>
								<div {...stylex.props(styles.text)}>
									{item.eyebrow ? <Text type='label'>{item.eyebrow}</Text> : null}
									<div {...stylex.props(styles.title)}>{item.title}</div>
									{/* An open card's editor shows the subtitle's text itself */}
									{item.subtitle && !open ? <div {...stylex.props(styles.subtitle)}>{item.subtitle}</div> : null}
								</div>
								<ChevronDown size={20} aria-hidden='true' {...stylex.props(styles.chevron, open && styles.chevronOpen)} />
							</button>
							{
								open ?
									<div {...stylex.props(styles.body)}>
										{item.content}
										<div {...stylex.props(styles.footer)}>
											{
												props.onMove ?
													<>
														<Button type='quiet' icon={ArrowUp} iconOnly={true} label='Move up' disabled={index === 0} onClick={() => props.onMove?.(index, -1)} />
														<Button type='quiet' icon={ArrowDown} iconOnly={true} label='Move down' disabled={index === props.items.length - 1} onClick={() => props.onMove?.(index, 1)} />
													</>
													: null
											}
											<Button type='quiet' icon={Trash2} label={props.removeLabel} onClick={() => props.onRemove(index)} />
										</div>
									</div>
									: null
							}
						</div>
					);
				})
			}
		</div>
	);
};
