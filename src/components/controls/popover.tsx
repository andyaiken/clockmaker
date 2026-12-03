import * as stylex from '@stylexjs/stylex';
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { palette, radius, shadow, space } from '../../tokens.stylex';

interface Props {
	open: boolean;
	// The control the popover points at; or, with no control, 'at' is where it opens, eg where a seat was held
	anchor?: ReactNode;
	at?: { x: number, y: number };
	// A list of actions: read out as a menu, with tighter padding for its rows of buttons
	menu?: boolean;
	// Read out by VoiceOver when the popover opens
	label: string;
	children: ReactNode;
	onClose: () => void;
}

const gap = 8;
const margin = 12;

const styles = stylex.create({
	anchor: {
		display: 'block'
	},
	popover: {
		position: 'fixed',
		zIndex: 100,
		width: 'max-content',
		maxWidth: '340px',
		padding: space.lg,
		borderRadius: radius.large,
		borderWidth: '1px',
		borderStyle: 'solid',
		borderColor: palette.controlBorder,
		backgroundColor: palette.controlFace,
		color: palette.text,
		boxShadow: shadow.high,
		outline: 'none',
		animationName: {
			'default': stylex.keyframes({
				from: { opacity: 0, transform: 'scale(0.96)' },
				to: { opacity: 1, transform: 'scale(1)' }
			}),
			'@media (prefers-reduced-motion: reduce)': 'none'
		},
		animationDuration: '200ms',
		animationTimingFunction: 'ease-out'
	},
	menu: {
		minWidth: '220px',
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'stretch',
		gap: space.xxs,
		padding: space.sm
	}
});

// A small panel that floats next to the control or point that opened it; tapping elsewhere or pressing Escape closes it
export const Popover = (props: Props) => {
	const anchorRef = useRef<HTMLDivElement>(null);
	const popoverRef = useRef<HTMLDivElement>(null);
	const [ position, setPosition ] = useState<{ top: number, left: number } | null>(null);
	const { open, onClose } = props;
	const atX = props.at?.x;
	const atY = props.at?.y;

	// Below the anchor if it fits, otherwise above; or just beside the point it opened at. Kept inside the window.
	useLayoutEffect(() => {
		if (!open || !popoverRef.current || (!anchorRef.current && (atX === undefined))) {
			setPosition(null);
			return;
		}

		const place = () => {
			if (!popoverRef.current) {
				return;
			}
			const p = popoverRef.current.getBoundingClientRect();
			const clampLeft = (left: number) => Math.min(Math.max(margin, left), window.innerWidth - p.width - margin);
			const clampTop = (top: number) => Math.min(Math.max(margin, top), window.innerHeight - p.height - margin);
			let top: number;
			let left: number;
			if ((atX !== undefined) && (atY !== undefined)) {
				// Just right of the finger, so it isn't hidden under it
				left = clampLeft(atX + margin);
				top = clampTop(atY - (gap * 2));
			} else if (anchorRef.current) {
				const a = anchorRef.current.getBoundingClientRect();
				const below = a.bottom + gap;
				top = (below + p.height + margin <= window.innerHeight) ? below : Math.max(margin, a.top - gap - p.height);
				left = clampLeft(a.left);
			} else {
				return;
			}
			setPosition(current => ((current?.top === top) && (current.left === left)) ? current : { top, left });
		};
		place();

		// Its content can change while it's open, eg a confirmation asked in place, so it's kept inside the window
		const observer = new ResizeObserver(place);
		observer.observe(popoverRef.current);
		return () => observer.disconnect();
	}, [ open, atX, atY ]);

	// Focus moves in once it's placed: while it's hidden for measuring, it can't take focus
	const placed = position !== null;
	useEffect(() => {
		if (open && placed) {
			popoverRef.current?.focus();
		}
	}, [ open, placed ]);

	useEffect(() => {
		if (!open) {
			return;
		}

		// A popover opened from inside this one (eg a confirmation in a menu) handles Escape and outside taps first
		const hasChild = () => !!popoverRef.current?.querySelector('[role=dialog]');
		const onPointerDown = (e: PointerEvent) => {
			const target = e.target as Node;
			if (!popoverRef.current?.contains(target) && !anchorRef.current?.contains(target)) {
				onClose();
			}
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if ((e.key === 'Escape') && !hasChild()) {
				onClose();
			}
		};

		// Wait for whatever opened it (eg a long press) to finish before listening for taps elsewhere
		const timer = window.setTimeout(() => document.addEventListener('pointerdown', onPointerDown), 0);
		document.addEventListener('keydown', onKeyDown);
		return () => {
			window.clearTimeout(timer);
			document.removeEventListener('pointerdown', onPointerDown);
			document.removeEventListener('keydown', onKeyDown);
		};
	}, [ open, onClose ]);

	return (
		<>
			{props.anchor !== undefined ? <div ref={anchorRef} {...stylex.props(styles.anchor)}>{props.anchor}</div> : null}
			{
				open ?
					<div
						ref={popoverRef}
						role={props.menu ? 'menu' : 'dialog'}
						aria-label={props.label}
						tabIndex={-1}
						{...stylex.props(styles.popover, props.menu && styles.menu)}
						// Measured first while hidden, then shown in place
						style={{ top: position?.top ?? 0, left: position?.left ?? 0, visibility: position ? 'visible' : 'hidden' }}
						onClick={e => e.stopPropagation()}
					>
						{props.children}
					</div>
					: null
			}
		</>
	);
};
