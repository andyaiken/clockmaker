import * as stylex from '@stylexjs/stylex';
import { Search, X } from 'lucide-react';
import { font, palette, radius, size, space } from '../../tokens.stylex';

interface Props {
	value: string;
	placeholder?: string;
	// What the box searches, for screen readers, eg 'Search scripts'
	label: string;
	onChange: (value: string) => void;
}

const styles = stylex.create({
	searchBox: {
		position: 'relative',
		display: 'flex',
		alignItems: 'center',
		width: '100%'
	},
	icon: {
		position: 'absolute',
		left: space.md,
		color: palette.textDimmed,
		pointerEvents: 'none'
	},
	input: {
		width: '100%',
		minHeight: size.control,
		margin: '0',
		borderWidth: '1px',
		borderStyle: 'solid',
		borderColor: {
			'default': palette.controlBorder,
			':hover': { 'default': null, '@media (hover: hover)': palette.controlBorderHighlight },
			':focus': palette.controlBorderHighlight
		},
		borderRadius: radius.small,
		outline: 'none',
		backgroundColor: palette.controlFace,
		color: palette.text,
		// Room for the magnifying glass on the left and the clear button on the right
		padding: `${space.xxs} 44px ${space.xxs} 40px`,
		fontSize: font.base,
		userSelect: 'text',
		appearance: 'none'
	},
	// The clear button replaces the browser's own
	noCancel: {
		'::-webkit-search-cancel-button': {
			appearance: 'none'
		}
	},
	clear: {
		position: 'absolute',
		right: space.xs,
		width: size.compact,
		height: size.compact,
		display: 'grid',
		placeItems: 'center',
		appearance: 'none',
		margin: 0,
		padding: 0,
		borderWidth: 0,
		borderRadius: radius.small,
		backgroundColor: 'transparent',
		color: palette.textDimmed,
		cursor: 'pointer'
	}
});

// A text box for filtering a list, with a button to clear it
export const SearchBox = (props: Props) => {
	return (
		<div role='search' {...stylex.props(styles.searchBox)}>
			<Search size={18} aria-hidden='true' {...stylex.props(styles.icon)} />
			<input
				{...stylex.props(styles.input, styles.noCancel)}
				type='search'
				aria-label={props.label}
				value={props.value}
				placeholder={props.placeholder}
				enterKeyHint='search'
				autoComplete='off'
				autoCorrect='off'
				spellCheck={false}
				onChange={event => props.onChange(event.target.value)}
				onKeyDown={event => {
					if (event.key === 'Escape') {
						props.onChange('');
					}
				}}
			/>
			{
				props.value ?
					<button type='button' aria-label='Clear search' {...stylex.props(styles.clear)} onClick={() => props.onChange('')}>
						<X size={18} aria-hidden='true' />
					</button>
					: null
			}
		</div>
	);
};
