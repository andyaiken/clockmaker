import { Callout } from '../../controls/callout';
import type { Script } from '../../../models/script';
import { ScriptLogic } from '../../../logic/script-logic';
import { Spacer } from '../../controls/spacer';

interface Props {
	script: Script;
	// Where there's no heading, each rule says what it is, so it isn't mistaken for a jinx
	labelled?: boolean;
}

// The script's custom rules (the Bootlegger's rules)
export const RuleListPanel = (props: Props) => {
	return (
		<Spacer>
			{
				ScriptLogic
					.getRules(props.script)
					.map((r, n) => (
						<Callout key={n}>
							{props.labelled ? <><strong>Custom rule:</strong> {r}</> : r}
						</Callout>
					))
			}
		</Spacer>
	);
};
