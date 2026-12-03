import * as stylex from '@stylexjs/stylex';
import { font, palette, radius, size, space } from '../../tokens.stylex';
import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

interface Props {
	options: { id: string, label: ReactNode }[];
	selectedID: string | null;
	// 'grid' fits columns to wide spaces; 'compact-grid' uses two columns for short labels
	layout?: 'column' | 'grid' | 'compact-grid';
	onChange: (id: string) => void;
}

const styles = stylex.create({
	list: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.sm
	},
	grid: {
		display: 'grid',
		gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
		gap: space.sm
	},
	compactGrid: {
		display: 'grid',
		gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
		gap: space.sm
	},
	row: {
		appearance: 'none',
		margin: 0,
		minHeight: size.control,
		padding: `${space.sm} ${space.md}`,
		display: 'flex',
		flexDirection: 'row',
		alignItems: 'center',
		gap: space.md,
		borderWidth: '1px',
		borderStyle: 'solid',
		borderColor: palette.controlBorder,
		borderRadius: radius.medium,
		backgroundColor: {
			'default': palette.controlFace,
			':hover': { 'default': null, '@media (hover: hover)': palette.controlFaceHighlight },
			':active': palette.controlFaceHighlight
		},
		color: palette.text,
		fontFamily: 'inherit',
		fontSize: font.base,
		textAlign: 'left',
		cursor: 'pointer',
		outline: {
			'default': 'none',
			':focus-visible': `2px solid ${palette.controlBorderHighlight}`
		},
		outlineOffset: '2px'
	},
	selected: {
		borderColor: palette.controlBorderSelected,
		backgroundColor: {
			'default': palette.controlFaceHighlight,
			':hover': { 'default': null, '@media (hover: hover)': palette.controlFaceHighlight }
		},
		cursor: 'default'
	},
	content: {
		flex: '1 1 auto',
		minWidth: 0
	},
	check: {
		flexShrink: 0,
		color: palette.textHighlight
	}
});

// A list of rows to pick one from, for choices that need more than a word, like scripts
export const ListPicker = (props: Props) => {
	return (
		<div role='radiogroup' {...stylex.props(props.layout === 'grid' ? styles.grid : props.layout === 'compact-grid' ? styles.compactGrid : styles.list)}>
			{props.options.map(o => {
				const selected = props.selectedID === o.id;
				return (
					<button
						type='button'
						role='radio'
						aria-checked={selected}
						key={o.id}
						{...stylex.props(styles.row, selected && styles.selected)}
						onClick={() => {
							if (!selected) {
								props.onChange(o.id);
							}
						}}
					>
						<div {...stylex.props(styles.content)}>{o.label}</div>
						{selected ? <Check size={20} strokeWidth={2.5} aria-hidden='true' {...stylex.props(styles.check)} /> : null}
					</button>
				);
			})}
		</div>
	);
};
