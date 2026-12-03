import * as stylex from '@stylexjs/stylex';
import { type ReactNode, useEffect, useRef } from 'react';
import { font, palette, radius, shadow, space } from '../../tokens.stylex';
import { Button } from './button';
import { X } from 'lucide-react';

interface Props {
	title: string;
	children: ReactNode;
	footer?: ReactNode;
	wide?: boolean;
	onClose: () => void;
}

const styles = stylex.create({
	backdrop: {
		position: 'fixed',
		inset: 0,
		zIndex: 90,
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		padding: space.huge,
		backgroundColor: 'rgb(0 0 0 / 0.35)',
		animationName: {
			'default': stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } }),
			'@media (prefers-reduced-motion: reduce)': 'none'
		},
		animationDuration: '200ms'
	},
	sheet: {
		width: 'min(680px, 100%)',
		maxHeight: '100%',
		display: 'flex',
		flexDirection: 'column',
		borderRadius: radius.xlarge,
		backgroundColor: palette.background,
		color: palette.text,
		boxShadow: shadow.modal,
		overflow: 'hidden',
		outline: 'none',
		animationName: {
			'default': stylex.keyframes({
				from: { opacity: 0, transform: 'translateY(24px)' },
				to: { opacity: 1, transform: 'translateY(0)' }
			}),
			'@media (prefers-reduced-motion: reduce)': 'none'
		},
		animationDuration: '350ms',
		animationTimingFunction: 'cubic-bezier(0.2, 0.8, 0.2, 1)'
	},
	wide: {
		width: 'min(870px, 100%)'
	},
	header: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: space.md,
		padding: `${space.sm} ${space.sm} ${space.sm} ${space.xl}`,
		borderBottomWidth: '1px',
		borderBottomStyle: 'solid',
		borderBottomColor: palette.controlBorder
	},
	title: {
		margin: 0,
		fontSize: font.xl,
		fontWeight: '600'
	},
	body: {
		flex: '1 1 auto',
		overflowY: 'auto',
		padding: space.xl
	},
	footer: {
		display: 'flex',
		justifyContent: 'flex-end',
		gap: space.sm,
		padding: `${space.sm} ${space.xl}`,
		borderTopWidth: '1px',
		borderTopStyle: 'solid',
		borderTopColor: palette.controlBorder
	}
});

// A panel over the page for something that's needed now and then, like the script or the log; tapping outside or Escape closes it
export const Sheet = (props: Props) => {
	const sheetRef = useRef<HTMLDivElement>(null);
	// The latest handler, so the sheet sets itself up once however often its parent re-renders
	const onCloseRef = useRef(props.onClose);
	onCloseRef.current = props.onClose;
	const onClose = () => onCloseRef.current();

	useEffect(() => {
		const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		sheetRef.current?.focus();
		const onKeyDown = (e: KeyboardEvent) => {
			if (sheetRef.current?.closest('[inert]')) {
				return;
			}
			if ((e.key === 'Escape') && !sheetRef.current?.querySelector('[role=dialog]')) {
				onCloseRef.current();
			}
			if ((e.key === 'Tab') && sheetRef.current) {
				const sheet = sheetRef.current;
				const focusable = Array.from(sheet.querySelectorAll<HTMLElement>(
					'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
				)).filter(element => element.tabIndex >= 0 && !element.closest('[inert]') && element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden');
				const first = focusable[0];
				const last = focusable[focusable.length - 1];
				if (!first || !last) {
					e.preventDefault();
					sheet.focus();
				} else if (e.shiftKey && (document.activeElement === first || document.activeElement === sheet || !sheet.contains(document.activeElement))) {
					e.preventDefault();
					last.focus();
				} else if (!e.shiftKey && (document.activeElement === last || !sheet.contains(document.activeElement))) {
					e.preventDefault();
					first.focus();
				}
			}
		};
		document.addEventListener('keydown', onKeyDown);
		return () => {
			document.removeEventListener('keydown', onKeyDown);
			previous?.focus();
		};
	}, []);

	return (
		<div {...stylex.props(styles.backdrop)} onClick={onClose}>
			<div
				ref={sheetRef}
				role='dialog'
				aria-modal='true'
				aria-label={props.title}
				tabIndex={-1}
				{...stylex.props(styles.sheet, props.wide && styles.wide)}
				onClick={e => e.stopPropagation()}
			>
				<div {...stylex.props(styles.header)}>
					<h2 {...stylex.props(styles.title)}>{props.title}</h2>
					<Button type='quiet' icon={X} iconOnly={true} label='Close' onClick={onClose} />
				</div>
				<div {...stylex.props(styles.body)}>
					{props.children}
				</div>
				{props.footer ? <footer {...stylex.props(styles.footer)}>{props.footer}</footer> : null}
			</div>
		</div>
	);
};
