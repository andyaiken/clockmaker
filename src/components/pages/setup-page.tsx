import * as stylex from '@stylexjs/stylex';
import { type BagChoices, type ReRackInfo, SetupLogic } from '../../logic/setup-logic';
import { ChevronLeft, ChevronRight, Dices, type LucideIcon, Play, ScrollText, ShoppingBag, Users } from 'lucide-react';
import { NightRail, type RailItem } from '../panels/game/sidebars/night-sidebar/night-rail';
import { font, palette, radius, space } from '../../tokens.stylex';
import { useMemo, useState } from 'react';
import { Button } from '../controls/button';
import { Callout } from '../controls/callout';
import type { Character } from '../../models/character';
import { CharacterLogic } from '../../logic/character-logic';
import { CharacterRow } from '../panels/character-row';
import { Chips } from '../controls/chips';
import { ColourLogic } from '../../logic/colour-logic';
import { ConfirmButton } from '../controls/confirm-button';
import { Divider } from '../controls/divider';
import { Expander } from '../controls/expander';
import { GameLogic } from '../../logic/game-logic';
import { JinxListPanel } from '../panels/script/jinx-list-panel';
import { ListPicker } from '../controls/list-picker';
import { ListPickerLabel } from '../controls/list-picker-label';
import { ModifierPanel } from '../panels/modifier/modifier-panel';
import { PageHeader } from '../controls/page-header';
import type { RoleCountChanges } from '../../models/game';
import { RoleType } from '../../enums/role-type';
import { RuleListPanel } from '../panels/script/rule-list-panel';
import type { Script } from '../../models/script';
import { ScriptLogic } from '../../logic/script-logic';
import { SearchBox } from '../controls/search-box';
import { Segmented } from '../controls/segmented';
import { Spacer } from '../controls/spacer';
import { Stepper } from '../controls/stepper';
import { Text } from '../controls/text';
import { Toggle } from '../controls/toggle';
import { Utility } from '../../utils/utility';

interface Props {
	setupInfo: ReRackInfo | null;
	scripts: Script[];
	onStart: (players: number, script: Script, bagIDs: string[], bluffIDs: string[], otherCharacterIDs: string[], bagChoices: BagChoices, roleCountChanges: RoleCountChanges) => void;
	onCancel: () => void;
	// Starting replaces the saved game, so it asks first
	replacesGame: boolean;
}

type Step = 'players' | 'script' | 'bag';

const steps: { id: Step, title: string, icon: LucideIcon }[] = [
	{ id: 'players', title: 'Players', icon: Users },
	{ id: 'script', title: 'Script', icon: ScrollText },
	{ id: 'bag', title: 'Bag', icon: ShoppingBag }
];

const bagRoles = [ RoleType.Townsfolk, RoleType.Outsider, RoleType.Minion, RoleType.Demon ];
// The roles whose counts the Storyteller can change; Townsfolk make up the rest
const adjustableRoles = [ RoleType.Outsider, RoleType.Minion, RoleType.Demon ];

const styles = stylex.create({
	setupPage: {
		height: '100%',
		width: '100%',
		display: 'flex',
		flexDirection: 'column',
		overflow: 'hidden',
		padding: `${space.lg} ${space.xl} ${space.xl} ${space.xl}`,
		gap: space.lg,
		backgroundColor: palette.background,
		color: palette.text
	},
	summary: {
		display: 'flex',
		alignItems: 'center',
		flexWrap: 'wrap',
		gap: `${space.sm} ${space.xxl}`
	},
	fact: {
		display: 'flex',
		flexDirection: 'column'
	},
	factLabel: {
		fontSize: font.xs,
		color: palette.textDimmed
	},
	scriptGroup: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.sm
	},
	dots: {
		display: 'flex',
		flexWrap: 'wrap',
		gap: space.xs,
		alignItems: 'center',
		minHeight: '16px'
	},
	dot: {
		width: '12px',
		height: '12px',
		borderRadius: '50%',
		borderWidth: '2px',
		borderStyle: 'solid'
	},
	// The three steps share out a rail of modest width, rather than stretching across the whole page
	steps: {
		width: '100%',
		maxWidth: '560px',
		margin: '0 auto'
	},
	body: {
		flex: '1 1 0',
		minHeight: 0,
		overflowY: 'auto'
	},
	centred: {
		maxWidth: '760px',
		margin: '0 auto',
		display: 'flex',
		flexDirection: 'column',
		gap: space.lg
	},
	playerCount: {
		display: 'flex',
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: '10px'
	},
	columns: {
		height: '100%',
		display: 'flex',
		flexDirection: 'row',
		gap: space.lg
	},
	column: {
		flex: '1 1 0',
		minWidth: 0,
		overflowY: 'auto',
		display: 'flex',
		flexDirection: 'column',
		gap: space.md,
		padding: space.md,
		borderRadius: radius.large,
		backgroundColor: palette.backgroundDark
	},
	group: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.xs
	},
	bagChoice: {
		display: 'flex',
		flexDirection: 'column',
		gap: space.sm,
		padding: `0 ${space.md} ${space.sm} calc(40px + ${space.md} + ${space.md})`
	},
	countRow: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: space.md,
		padding: `0 ${space.md}`
	},
	groupHeading: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: space.md,
		padding: `0 ${space.md}`
	},
	error: {
		color: palette.textError
	},
	unavailable: {
		opacity: 0.45
	}
});

export const SetupPage = (props: Props) => {
	const setupInfo = props.setupInfo;
	const initialScript = setupInfo === null
		? null
		: props.scripts.find(s => s.id === setupInfo.scriptID) ?? null;
	const [ players, setPlayers ] = useState<number>(setupInfo?.playerNames.length ?? 8);
	const [ script, setScript ] = useState<Script | null>(() => initialScript ? Utility.copy(initialScript) : null);
	const [ bagIDs, setBagIDs ] = useState<string[]>([]);
	const [ bagChoices, setBagChoices ] = useState<BagChoices>([]);
	const [ bluffIDs, setBluffIDs ] = useState<string[]>([]);
	const [ otherIDs, setOtherIDs ] = useState<string[]>(setupInfo?.otherCharacterIDs ?? []);
	// Re-racking keeps the players and script, so it starts on the bag
	const [ step, setStep ] = useState<Step>(initialScript ? 'bag' : 'players');
	const [ pot, setPot ] = useState<'bag' | 'bluffs'>('bag');
	// A small game can use a full script too, but only if the Storyteller asks; not saved between setups
	const [ showFullScripts, setShowFullScripts ] = useState(false);
	const allowFullScripts = showFullScripts && SetupLogic.canOfferFullScripts(players);
	// Changing the usual character type counts has to be turned on first, so it's always deliberate; a re-rack keeps any changes
	const [ roleCountChanges, setRoleCountChanges ] = useState<RoleCountChanges>(setupInfo?.roleCountChanges ?? {});
	const [ adjustCounts, setAdjustCounts ] = useState(SetupLogic.hasRoleCountChanges(setupInfo?.roleCountChanges));

	// While re-racking with the script found, the player count and script are fixed
	const fixed = (setupInfo !== null) && (initialScript !== null);
	const bagCharacters = bagIDs.map(CharacterLogic.getCharacter);
	const others = otherIDs.map(CharacterLogic.getCharacter);
	const counts = GameLogic.getRoleCounts(players, bagCharacters, others, roleCountChanges);
	// The counts without the Storyteller's changes, to show what they would usually be
	const usualCounts = GameLogic.getRoleCounts(players, bagCharacters, others).counts;
	// Most characters go in once; some can go in more than once, eg the Village Idiot, Legion, or anything the Pope allows
	const getMaxCopies = (c: Character) => SetupLogic.getMaxCopies(players, c, bagCharacters, others);
	const scriptCharacters = useMemo(() => script ? ScriptLogic.getCharacters(script) : [], [ script ]);
	const monograms = useMemo(() => CharacterLogic.getMonograms(scriptCharacters), [ scriptCharacters ]);
	// Teensyville games have no bluffs, so there's nothing to add them to
	const bluffCount = SetupLogic.getBluffCount(players);
	const addTo = bluffCount > 0 ? pot : 'bag';

	// Hiding the full scripts drops one that was chosen, as it can no longer be seen
	const onShowFullScripts = (value: boolean) => {
		setShowFullScripts(value);
		if (!value && (script !== null) && !SetupLogic.isScriptSuitable(script, players)) {
			setScript(null);
			setBagIDs([]);
			setBagChoices([]);
			setBluffIDs([]);
		}
	};

	// Turning it off goes back to the usual counts
	const onAdjustCounts = (value: boolean) => {
		setAdjustCounts(value);
		if (!value) {
			setRoleCountChanges({});
		}
	};

	// Sets a role's count by changing how far it is from the usual count
	const onChangeCount = (role: RoleType, value: number) => {
		setRoleCountChanges(changes => ({ ...changes, [ role ]: (changes[ role ] ?? 0) + value - counts.counts[ role ] }));
	};

	const onSelectPlayers = (value: number) => {
		setPlayers(value);
		// The changes were made for the old player count
		setRoleCountChanges({});
		if ((script !== null) && !SetupLogic.isScriptSuitable(script, value, showFullScripts)) {
			setScript(null);
			setBagIDs([]);
			setBagChoices([]);
			setBluffIDs([]);
		}
	};

	const onSelectScript = (id: string) => {
		const s = props.scripts.find(s => s.id === id);
		setScript(s || null);
		setBagIDs([]);
		setBagChoices([]);
		setBluffIDs([]);
		if (s) {
			setOtherIDs(ids => ScriptLogic.addSuggestedOtherCharacters(s, ids));
		}
		if (s) {
			setStep('bag');
		}
	};

	// A role has room while fewer of its characters are in the bag than it needs; bluffs are good characters, up to three
	// (a duplicate can take another role's place, eg the Pope's, so the counts are worked out again with it in)
	const hasRoom = (c: Character) => {
		if (addTo === 'bluffs') {
			return SetupLogic.bluffRoles.includes(c.role) && (bluffIDs.length < bluffCount) && !bagIDs.includes(c.id);
		}
		const ids = [ ...bagIDs, c.id ];
		const after = GameLogic.getRoleCounts(players, ids.map(CharacterLogic.getCharacter), others, roleCountChanges).counts;
		return (ids.length <= players) && bagRoles.every(r => SetupLogic.getBagCharacters(scriptCharacters, ids, r).length <= Math.max(after[ r ], SetupLogic.getBagCharacters(scriptCharacters, bagIDs, r).length));
	};

	const onAdd = (c: Character) => {
		if (!hasRoom(c)) {
			return;
		}
		if (addTo === 'bag') {
			setBagIDs(ids => SetupLogic.addToBag(ids, c.id, getMaxCopies(c)));
		} else {
			setBluffIDs(ids => SetupLogic.addToBluffs(players, ids, c.id));
		}
	};

	// Each copy can have a different choice, so remove the one whose row was clicked
	const onRemoveBag = (index: number) => {
		setBagChoices(choices => bagIDs.map((_, n) => choices[n] ?? {}).filter((_, n) => n !== index));
		setBagIDs(ids => ids.filter((_, n) => n !== index));
	};

	// A dot per slot, filled in the role's colour as characters go in; extras beyond the slots show as errors
	const getDots = (filled: number, total: number, role: RoleType | null) => {
		const colour = role ? ColourLogic.roleColour(role) : palette.textDimmed;
		const count = Math.max(total, filled);
		return (
			<span role='img' {...stylex.props(styles.dots)} aria-label={`${filled} of ${total}`}>
				{
					Array.from({ length: count }, (_, i) => (
						<span
							key={i}
							{...stylex.props(styles.dot)}
							style={{ borderColor: i < total ? colour : palette.textError, backgroundColor: i < filled ? (i < total ? colour : palette.textError) : 'transparent' }}
						/>
					))
				}
			</span>
		);
	};

	const getRow = (c: Character, action: 'add' | 'included', onClick?: () => void, key: string = c.id, note?: string) => (
		<CharacterRow key={key} character={c} monogram={monograms.get(c.id) ?? CharacterLogic.getMonogram(c.name)} action={onClick ? action : null} note={note} onClick={onClick} />
	);

	const getSummary = () => (
		<div {...stylex.props(styles.summary)}>
			{
				bagRoles.map(r => (
					<div key={r} {...stylex.props(styles.fact)}>
						<span {...stylex.props(styles.factLabel)}>{CharacterLogic.getPlural(r)}</span>
						{getDots(SetupLogic.getBagCharacters(scriptCharacters, bagIDs, r).length, counts.counts[ r ], r)}
					</div>
				))
			}
			{
				bluffCount > 0 ?
					<div {...stylex.props(styles.fact)}>
						<span {...stylex.props(styles.factLabel)}>Bluffs</span>
						{getDots(bluffIDs.length, bluffCount, null)}
					</div>
					: null
			}
		</div>
	);

	const getPlayersStep = () => (
		<div {...stylex.props(styles.centred)}>
			{
				setupInfo ?
					<Callout>Re-racking for {setupInfo.playerNames.join(', ')}.</Callout>
					: null
			}
			{
				fixed ?
					null
					:
					<>
						<Text type='h2'>How many players?</Text>
						<div {...stylex.props(styles.playerCount)}>
							<Stepper label='Players' value={players} min={5} max={15} onChange={onSelectPlayers} />
							{getSummary()}
						</div>
						<Text type='dimmed'>You name the players and seat them once the game starts, so names can go round the table as people sit down.</Text>
						<div>
							<Button type='primary' icon={ChevronRight} label='Next: script' onClick={() => setStep('script')} />
						</div>
					</>
			}
		</div>
	);

	const [ search, setSearch ] = useState('');
	const searched = props.scripts.filter(s => ScriptLogic.matchesSearch(s, search));
	const scriptGroups = ScriptLogic.getGroups(SetupLogic.getScriptsForPlayers(searched, players));
	// Full scripts come after the Teensyville ones, so the usual choice stays first
	const fullScriptGroups = allowFullScripts
		? ScriptLogic.getGroups(SetupLogic.getScriptsForPlayers(searched, players, true).filter(s => !SetupLogic.isScriptSuitable(s, players)))
		: [];

	const getScriptGroups = (groups: { label: string, scripts: Script[] }[], prefix: string) => groups.map(g => (
		<section key={`${prefix}-${g.label}`} {...stylex.props(styles.scriptGroup)}>
			<Text type='label'>{g.label}</Text>
			<ListPicker
				layout='grid'
				options={g.scripts.map(s => ({ id: s.id, label: <ListPickerLabel title={s.name || 'Unnamed script'} subtitle={ScriptLogic.getSummary(s)} /> }))}
				selectedID={script ? script.id : null}
				onChange={onSelectScript}
			/>
		</section>
	));

	const getScriptStep = () => (
		<div {...stylex.props(styles.centred)}>
			{
				fixed ?
					<Callout>Re-racking keeps the script: {script?.name}.</Callout>
					:
					<>
						<Text type='h2'>Which script?</Text>
						<SearchBox value={search} label='Search scripts' placeholder='Search scripts' onChange={setSearch} />
						{
							(scriptGroups.length === 0) && (fullScriptGroups.length === 0) ?
								<Text type='dimmed'>
									{
										search.trim()
											? `No scripts match “${search.trim()}”`
											: SetupLogic.canOfferFullScripts(players) ? 'There are no scripts for 5 or 6 players yet.' : 'There are no scripts for this many players yet.'
									}
								</Text>
								: null
						}
						{getScriptGroups(scriptGroups, 'suited')}
						{
							SetupLogic.canOfferFullScripts(players) ?
								<Toggle
									label='Show full scripts'
									description='Scripts written for 7 or more players can be used in a smaller game too'
									checked={showFullScripts}
									onChange={onShowFullScripts}
								/>
								: null
						}
						{getScriptGroups(fullScriptGroups, 'full')}
						<div>
							<Button type='quiet' icon={ChevronLeft} label='Back: players' onClick={() => setStep('players')} />
						</div>
					</>
			}
		</div>
	);

	const getBagStep = () => {
		if (!script) {
			return <div {...stylex.props(styles.centred)}><Callout>Choose a script first.</Callout></div>;
		}

		return (
			<div {...stylex.props(styles.columns)}>
				<div {...stylex.props(styles.column)}>
					<div {...stylex.props(styles.groupHeading)}>
						<Text type='h3'>Characters</Text>
						{
							bluffCount > 0 ?
								<Segmented
									label='Add to'
									options={[ { id: 'bag', label: 'Add to bag' }, { id: 'bluffs', label: 'Add to bluffs' } ]}
									selectedID={pot}
									onChange={id => setPot(id as 'bag' | 'bluffs')}
								/>
								: null
						}
					</div>
					{
						bagRoles.map(r => {
							const list = SetupLogic.getAddableCharacters(scriptCharacters, r, bagIDs, bluffIDs, addTo === 'bag' ? getMaxCopies : () => 1);
							if (list.length === 0) {
								return null;
							}
							return (
								<section key={r} {...stylex.props(styles.group)}>
									<div {...stylex.props(styles.groupHeading)}><Text type='label'>{CharacterLogic.getPlural(r)}</Text></div>
									{
										list.map(c => {
											// A character that's already in shows how many copies are, so adding another is clearly a duplicate
											const inBag = SetupLogic.countCopies(bagIDs, c.id);
											const note = inBag > 0 ? `${inBag} in the bag` : undefined;
											return hasRoom(c) ?
												getRow(c, 'add', () => onAdd(c), c.id, note)
												: <div key={c.id} {...stylex.props(styles.unavailable)}>{getRow(c, 'add', undefined, c.id, note)}</div>;
										})
									}
								</section>
							);
						})
					}
				</div>
				<div {...stylex.props(styles.column)}>
					<div {...stylex.props(styles.groupHeading)}>
						<Text type='h3'>Chosen</Text>
						<Button
							icon={Dices}
							label='Fill the rest randomly'
							disabled={(bagIDs.length >= players) && (bluffIDs.length >= bluffCount)}
							onClick={() => {
								const filled = SetupLogic.fillBag(players, scriptCharacters, bagIDs, bluffIDs, others, bagChoices, roleCountChanges);
								setBagIDs(filled.bagIDs);
								setBluffIDs(filled.bluffIDs);
							}}
						/>
					</div>
					{script ? <RuleListPanel script={script} labelled={true} /> : null}
					{counts.modifiers.map(m => <Callout key={`${m.characterID}-${m.modifier.id}`}><ModifierPanel modifier={m.modifier} owner={CharacterLogic.getCharacter(m.characterID).name} /></Callout>)}
					<JinxListPanel
						characters={[
							...SetupLogic.getSelectedCharacters(scriptCharacters, [ ...bagIDs, ...bluffIDs ]),
							...SetupLogic.getSelectedCharacters(CharacterLogic.getFabledAndLoric(), otherIDs)
						]}
					/>
					<Toggle label='Adjust the counts' description='Change how many of each character type the bag needs' checked={adjustCounts} onChange={onAdjustCounts} />
					{
						adjustCounts ?
							adjustableRoles.map(r => (
								<div key={r} {...stylex.props(styles.countRow)}>
									<Text type='label'>{CharacterLogic.getPlural(r)}</Text>
									<Stepper label={CharacterLogic.getPlural(r)} value={counts.counts[ r ]} min={0} max={counts.counts[ r ] + counts.counts[ RoleType.Townsfolk ]} onChange={value => onChangeCount(r, value)} />
								</div>
							))
							: null
					}
					{
						bagRoles.map(r => {
							const count = counts.counts[ r ];
							const usual = usualCounts[ r ] !== count ? ` (usually ${usualCounts[ r ]})` : '';
							const list = bagCharacters.map((character, index) => ({ character, index })).filter(item => item.character.role === r);
							if ((count === 0) && (list.length === 0)) {
								return null;
							}
							const over = SetupLogic.isRoleOverfull(scriptCharacters, bagIDs, r, count);
							return (
								<section key={r} {...stylex.props(styles.group)}>
									<div {...stylex.props(styles.groupHeading)}>
										<Text type='label' error={over}>{CharacterLogic.getPlural(r)}: {list.length} of {count}{usual}</Text>
										{getDots(list.length, count, r)}
									</div>
									{list.map(({ character, index }) => (
										<div key={`${character.id}-${index}`}>
											{getRow(character, 'included', () => onRemoveBag(index))}
											{SetupLogic.getBagCharacterEffects(character).map(({ modifier, effect }) => {
												const options = SetupLogic.getBagChoiceOptions(scriptCharacters, bagIDs, otherIDs, effect);
												const selected = bagChoices[index]?.[effect.id] ?? '';
												const choice = options.find(c => c.id === selected);
												const secondary = choice?.name ?? (selected ? 'Choose again' : options.length === 0 ? 'No eligible characters' : 'Choice required');
												return (
													<section key={`${modifier.id}-${effect.id}`} {...stylex.props(styles.bagChoice)}>
														<Expander label='Choose character' secondary={secondary}>
															<Spacer>
																<Text>{modifier.data.text}</Text>
																{selected && !choice ? <Text type='dimmed'>The previous choice is no longer available. Choose again.</Text> : null}
																{options.length === 0 ? <Text type='dimmed'>No eligible characters on this script.</Text> : null}
																<Chips
																	options={options.map(c => ({ id: c.id, label: c.name, role: c.role }))}
																	selectedIDs={choice ? [ selected ] : []}
																	onToggle={id => setBagChoices(choices => bagIDs.map((_, n) => n === index
																		? { ...choices[n], [effect.id]: selected === id ? '' : id }
																		: choices[n] ?? {}))}
																/>
															</Spacer>
														</Expander>
													</section>
												);
											})}
										</div>
									))}
								</section>
							);
						})
					}
					{
						bluffCount > 0 ?
							<section {...stylex.props(styles.group)}>
								<div {...stylex.props(styles.groupHeading)}>
									<Text type='label'>Bluffs: {bluffIDs.length} of {bluffCount}</Text>
									{getDots(bluffIDs.length, bluffCount, null)}
								</div>
								{SetupLogic.getSelectedCharacters(scriptCharacters, bluffIDs).map(c => getRow(c, 'included', () => setBluffIDs(ids => SetupLogic.removeOne(ids, c.id))))}
							</section>
							: null
					}
					{/* Most games use no Fabled or Loric, so they're tucked away; a re-rack that carries some over starts open */}
					<Divider />
					<Expander label='Fabled and Loric' secondary={otherIDs.length > 0 ? `${otherIDs.length} chosen` : undefined} startOpen={otherIDs.length > 0}>
						<Chips
							options={CharacterLogic.getFabledAndLoric().map(c => ({ id: c.id, label: c.name, role: c.role }))}
							selectedIDs={otherIDs}
							onToggle={id => setOtherIDs(ids => Utility.toggle(ids, id))}
						/>
					</Expander>
				</div>
			</div>
		);
	};

	const canStart = (script !== null) && (bagIDs.length === players)
		&& SetupLogic.areBagChoicesComplete(scriptCharacters, bagCharacters, otherIDs, bagChoices);
	const start = () => props.onStart(players, script!, bagIDs, bluffIDs, otherIDs, bagChoices, roleCountChanges);

	// The rail shows each step's choice so far, ticking it off once it's made
	const done: Record<Step, boolean> = {
		players: fixed || (script !== null),
		script: script !== null,
		bag: canStart
	};
	const details: Record<Step, string> = {
		players: `${players} players`,
		script: script ? script.name : 'Not chosen',
		bag: script ? `${bagIDs.length} of ${players}` : 'After script'
	};
	const railItems: RailItem[] = steps.map(s => ({
		id: s.id,
		monogram: null,
		icon: s.icon,
		role: null,
		title: s.title,
		detail: details[ s.id ],
		complete: done[ s.id ]
	}));

	return (
		<div {...stylex.props(styles.setupPage)}>
			<PageHeader
				title='New Game'
				leading={{ label: 'Cancel', onClick: props.onCancel }}
				actions={
					props.replacesGame ?
						<ConfirmButton
							type='primary'
							icon={Play}
							label='Start'
							confirmLabel='Replace it'
							message='There is a game in progress. Starting this one replaces it.'
							disabled={!canStart}
							onConfirm={start}
						/>
						:
						<Button type='primary' icon={Play} label='Start' disabled={!canStart} onClick={start} />
				}
			/>
			<div {...stylex.props(styles.steps)}>
				<NightRail label='Setup steps' fill={true} items={railItems} selectedID={step} onSelect={id => setStep(id as Step)} />
			</div>
			<div {...stylex.props(styles.body)}>
				{step === 'players' ? getPlayersStep() : null}
				{step === 'script' ? getScriptStep() : null}
				{step === 'bag' ? getBagStep() : null}
			</div>
		</div>
	);
};
