import { App } from './components/app';
import { OfficialDataGate } from './components/official-data-gate';
import { OfficialDataLogic } from './logic/official-data-logic';
import { StrictMode } from 'react';
import { ThirdPartyDataLogic } from './logic/third-party-data-logic';
import { createRoot } from 'react-dom/client';

import './index.scss';

// Fill in the official characters and the third-party scripts from the cached data before anything renders,
// so the app opens straight away when it has been run before
const cached = OfficialDataLogic.loadCached();
ThirdPartyDataLogic.loadCached();

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<OfficialDataGate cached={cached}>
			<App />
		</OfficialDataGate>
	</StrictMode>
);
