import * as stylex from '@stylexjs/stylex';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Button } from './button';
import { ChevronDown } from 'lucide-react';
import { ListPicker } from './list-picker';
import type { LucideIcon } from 'lucide-react';
import { Popover } from './popover';

interface Props {
	// What the button says, eg the current choice
	label: string;
	// Read out by VoiceOver when the list opens
	title: string;
	type?: 'default' | 'quiet';
	icon?: LucideIcon;
	iconOnly?: boolean;
	options: { id: string, label: ReactNode }[];
	selectedID: string | null;
	disabled?: boolean;
	layout?: 'column' | 'compact-grid';
	onChange: (id: string) => void;
}

const styles = stylex.create({
	list: {
		width: 'min(300px, calc(100vw - 56px))',
		maxHeight: '360px',
		overflowY: 'auto'
	}
});

// A button that opens a list to choose from, for lists too long to show on the page
export const PickerButton = (props: Props) => {
	const [ open, setOpen ] = useState<boolean>(false);
	const close = useCallback(() => setOpen(false), []);
	const list = useRef<HTMLDivElement>(null);

	// Opens with the current choice in view
	useEffect(() => {
		if (open) {
			list.current?.querySelector('[aria-checked="true"]')?.scrollIntoView({ block: 'center' });
		}
	}, [ open ]);

	return (
		<Popover
			open={open}
			label={props.title}
			anchor={<Button type={props.type} icon={props.icon ?? ChevronDown} iconOnly={props.iconOnly} label={props.label} disabled={props.disabled} onClick={() => setOpen(value => !value)} />}
			onClose={close}
		>
			<div ref={list} {...stylex.props(styles.list)}>
				<ListPicker
					options={props.options}
					selectedID={props.selectedID}
					layout={props.layout}
					onChange={id => {
						setOpen(false);
						props.onChange(id);
					}}
				/>
			</div>
		</Popover>
	);
};
