import * as stylex from '@stylexjs/stylex';
import { type ReactNode, useEffect, useState } from 'react';
import { font, palette, space } from '../tokens.stylex';
import { Button } from './controls/button';
import { OfficialDataLogic } from '../logic/official-data-logic';
import { RefreshCw } from 'lucide-react';
import { ThirdPartyDataLogic } from '../logic/third-party-data-logic';

interface Props {
	// Whether the official data was already filled in from the cache before the app rendered
	cached: boolean;
	children: ReactNode;
}

const styles = stylex.create({
	page: {
		position: 'fixed',
		inset: 0,
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		justifyContent: 'center',
		gap: space.lg,
		padding: space.xl,
		textAlign: 'center',
		backgroundColor: palette.background,
		color: palette.text,
		fontSize: font.base
	},
	message: {
		maxWidth: '32rem'
	}
});

// Holds back the app until the official game data has been loaded. With a cached copy the app opens straight away
// and the data is refreshed quietly; the first time, it waits for the download and offers a retry if that fails.
// The third-party scripts are fetched at the same time, but the app runs without them, so they never hold it up.
export const OfficialDataGate = (props: Props) => {
	const [ state, setState ] = useState<'loading' | 'ready' | 'error'>(props.cached ? 'ready' : 'loading');
	const [ attempt, setAttempt ] = useState(0);

	useEffect(() => {
		let current = true;
		ThirdPartyDataLogic.refresh().catch(error => {
			console.warn('Could not refresh third-party scripts.', error);
		});
		OfficialDataLogic.refresh()
			.then(() => {
				if (current) {
					setState('ready');
				}
			})
			.catch(() => {
				// With a cached copy, carry on with it
				if (current && !props.cached) {
					setState('error');
				}
			});
		return () => {
			current = false;
		};
	}, [ attempt, props.cached ]);

	switch (state) {
		case 'ready':
			return props.children;
		case 'loading':
			return (
				<div {...stylex.props(styles.page)}>
					<div {...stylex.props(styles.message)}>Loading official game data…</div>
				</div>
			);
		case 'error':
			return (
				<div {...stylex.props(styles.page)}>
					<div {...stylex.props(styles.message)}>
						Grimwright couldn't get the official character data it needs to start, including the night order. Check your connection and try again. Once loaded, the data is cached for offline use.
					</div>
					<Button
						type='primary'
						label='Try again'
						icon={RefreshCw}
						onClick={() => {
							setState('loading');
							setAttempt(a => a + 1);
						}}
					/>
				</div>
			);
	}
};
