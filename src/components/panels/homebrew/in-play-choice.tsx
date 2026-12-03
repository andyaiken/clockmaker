import { Segmented } from '../../controls/segmented';

// Characters in play, out of play, or either
export const InPlayChoice = (props: { inPlay: boolean | null, onChange: (inPlay: boolean | null) => void }) => {
	return (
		<Segmented
			label='In play'
			options={[ { id: 'any', label: 'Any' }, { id: 'in', label: 'In play' }, { id: 'out', label: 'Not in play' } ]}
			selectedID={props.inPlay === null ? 'any' : props.inPlay ? 'in' : 'out'}
			onChange={id => props.onChange(id === 'any' ? null : id === 'in')}
		/>
	);
};
