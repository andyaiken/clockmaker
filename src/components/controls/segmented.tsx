import * as stylex from '@stylexjs/stylex';
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { font, palette, radius, shadow, size, space } from '../../tokens.stylex';
import { Ellipsis } from 'lucide-react';
import { PickerButton } from './picker-button';

interface Option {
	id: string;
	label: ReactNode;
}

interface Props {
	options: Option[];
	selectedID: string | null;
	// Stretches the control to fill its container, with equal-width segments
	block?: boolean;
	// Keeps a longer set on one row, scrolling it or moving options that do not fit into a menu
	overflow?: 'scroll' | 'menu';
	// Read out by VoiceOver, eg 'Alignment'
	label?: string;
	onChange: (id: string) => void;
}

const styles = stylex.create({
	overflowRow: {
		position: 'relative',
		display: 'flex',
		alignItems: 'center',
		gap: space.xs,
		width: '100%',
		minWidth: 0
	},
	overflowMain: {
		flex: '1 1 0',
		minWidth: 0
	},
	measure: {
		position: 'absolute',
		left: 0,
		top: 0,
		display: 'flex',
		width: 'max-content',
		maxWidth: 'none',
		flexWrap: 'nowrap',
		visibility: 'hidden',
		pointerEvents: 'none'
	},
	measureTrigger: {
		position: 'absolute',
		width: size.control,
		visibility: 'hidden',
		pointerEvents: 'none'
	},
	segmented: {
		display: 'inline-flex',
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: space.xxs,
		padding: '3px',
		borderRadius: `calc(${radius.medium} + 3px)`,
		backgroundColor: palette.backgroundDark,
		maxWidth: '100%',
		alignSelf: 'flex-start'
	},
	block: {
		display: 'flex',
		width: '100%',
		alignSelf: 'stretch',
		flexWrap: 'nowrap'
	},
	scrollable: {
		display: 'flex',
		width: '100%',
		alignSelf: 'stretch',
		flexWrap: 'nowrap',
		overflowX: 'auto',
		scrollbarWidth: 'thin'
	},
	segment: {
		appearance: 'none',
		margin: 0,
		minHeight: `calc(${size.control} - 6px)`,
		padding: `${space.xxs} ${space.lg}`,
		borderWidth: 0,
		borderRadius: radius.medium,
		backgroundColor: {
			'default': 'transparent',
			':hover': { 'default': null, '@media (hover: hover)': palette.controlFaceHighlight }
		},
		color: palette.text,
		fontFamily: 'inherit',
		fontSize: font.md,
		whiteSpace: 'nowrap',
		cursor: 'pointer',
		outline: {
			'default': 'none',
			':focus-visible': `2px solid ${palette.controlBorderHighlight}`
		},
		outlineOffset: '1px',
		transition: {
			'default': 'background-color 200ms ease',
			'@media (prefers-reduced-motion: reduce)': 'none'
		}
	},
	segmentBlock: {
		flex: '1 1 0',
		minWidth: 0,
		paddingLeft: space.xs,
		paddingRight: space.xs,
		overflow: 'hidden',
		textOverflow: 'ellipsis'
	},
	segmentScrollable: {
		flexShrink: 0
	},
	selected: {
		backgroundColor: {
			'default': palette.controlFace,
			':hover': { 'default': null, '@media (hover: hover)': palette.controlFace }
		},
		color: palette.textHighlight,
		fontWeight: '600',
		boxShadow: shadow.low,
		cursor: 'default'
	}
});

// A row of mutually exclusive choices, for short sets like Good / Evil
export const Segmented = (props: Props) => {
	const rowRef = useRef<HTMLDivElement>(null);
	const measureRef = useRef<HTMLDivElement>(null);
	const triggerSizeRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLDivElement>(null);
	const pendingFocus = useRef<'overflow' | 'segments' | null>(null);
	const [ visibleCount, setVisibleCount ] = useState(props.options.length);

	useLayoutEffect(() => {
		const row = rowRef.current;
		const measure = measureRef.current;
		const triggerSize = triggerSizeRef.current;
		if (props.overflow !== 'menu' || !row || !measure || !triggerSize) {
			return;
		}

		const update = () => {
			const children = Array.from(measure.querySelectorAll<HTMLButtonElement>('button'));
			const measureStyle = getComputedStyle(measure);
			const padding = parseFloat(measureStyle.paddingLeft) + parseFloat(measureStyle.paddingRight);
			const gap = parseFloat(measureStyle.columnGap);
			const widths = children.map(child => child.getBoundingClientRect().width);
			const fullWidth = padding + widths.reduce((sum, width) => sum + width, 0) + Math.max(0, widths.length - 1) * gap;
			const needsTrigger = fullWidth > row.clientWidth;
			const rowGap = parseFloat(getComputedStyle(row).columnGap);
			const available = row.clientWidth - (needsTrigger ? triggerSize.getBoundingClientRect().width + rowGap : 0);
			let used = padding;
			let count = 0;
			for (const width of widths) {
				const next = used + (count > 0 ? gap : 0) + width;
				if (next > available) {
					break;
				}
				used = next;
				count++;
			}
			const focused = document.activeElement;
			const focusedID = focused instanceof HTMLElement && row.contains(focused) ? focused.dataset.segmentId : undefined;
			const focusedIndex = props.options.findIndex(option => option.id === focusedID);
			if (focusedIndex >= count && focusedIndex >= 0) {
				pendingFocus.current = 'overflow';
			} else if (!needsTrigger && triggerRef.current?.contains(focused)) {
				pendingFocus.current = 'segments';
			}
			setVisibleCount(current => current === count ? current : count);
		};

		update();
		const observer = new ResizeObserver(update);
		observer.observe(row);
		observer.observe(measure);
		return () => observer.disconnect();
	}, [ props.overflow, props.options, props.selectedID ]);

	useLayoutEffect(() => {
		if (pendingFocus.current === 'overflow') {
			triggerRef.current?.querySelector('button')?.focus();
		} else if (pendingFocus.current === 'segments') {
			rowRef.current?.querySelector<HTMLButtonElement>('[role=radio][aria-checked=true], [role=radio][tabindex="0"]')?.focus();
		}
		pendingFocus.current = null;
	}, [ visibleCount ]);

	const visibleOptions = props.overflow === 'menu' ? props.options.slice(0, visibleCount) : props.options;
	const menuOptions = props.overflow === 'menu' ? [ ...props.options.slice(visibleCount) ] : [];
	const visibleSelectedID = visibleOptions.some(option => option.id === props.selectedID) ? props.selectedID : null;
	const menuSelected = menuOptions.find(option => option.id === props.selectedID);
	const singleRow = props.overflow !== undefined;

	const segments = (
		<div
			role='radiogroup'
			aria-label={props.label}
			{...stylex.props(styles.segmented, props.block && styles.block, singleRow && styles.scrollable)}
			onKeyDown={event => {
				if (!singleRow || ![ 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown' ].includes(event.key)) {
					return;
				}
				const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role=radio]'));
				const index = buttons.findIndex(button => button === document.activeElement);
				if (index < 0) {
					return;
				}
				const direction = (event.key === 'ArrowLeft' || event.key === 'ArrowUp') ? -1 : 1;
				const next = (index + direction + buttons.length) % buttons.length;
				event.preventDefault();
				buttons[next]?.focus();
				const option = visibleOptions[next];
				if (option && option.id !== props.selectedID) {
					props.onChange(option.id);
				}
			}}
		>
			{visibleOptions.map((o, index) => {
				const selected = props.selectedID === o.id;
				return (
					<button
						type='button'
						role='radio'
						aria-checked={selected}
						data-segment-id={o.id}
						tabIndex={singleRow ? (selected || (visibleSelectedID === null && index === 0) ? 0 : -1) : undefined}
						key={o.id}
						{...stylex.props(styles.segment, props.block && !singleRow && styles.segmentBlock, singleRow && styles.segmentScrollable, selected && styles.selected)}
						onClick={() => {
							if (!selected) {
								props.onChange(o.id);
							}
						}}
					>
						{o.label}
					</button>
				);
			})}
		</div>
	);

	if (props.overflow !== 'menu') {
		return segments;
	}

	return (
		<div ref={rowRef} {...stylex.props(styles.overflowRow)}>
			<div {...stylex.props(styles.overflowMain)}>{segments}</div>
			{menuOptions.length > 0 ?
				<div ref={triggerRef}>
					<PickerButton
						label={menuSelected ? `${menuSelected.label} selected` : ''}
						title=''
						icon={Ellipsis}
						iconOnly={true}
						options={menuOptions}
						selectedID={menuSelected?.id ?? null}
						onChange={props.onChange}
					/>
				</div>
				: null}
			<div ref={measureRef} aria-hidden='true' inert={true} {...stylex.props(styles.segmented, styles.measure)}>
				{props.options.map(option => (
					<button key={option.id} type='button' {...stylex.props(styles.segment, styles.segmentScrollable, option.id === props.selectedID && styles.selected)}>{option.label}</button>
				))}
			</div>
			<div ref={triggerSizeRef} aria-hidden='true' {...stylex.props(styles.measureTrigger)} />
		</div>
	);
};
