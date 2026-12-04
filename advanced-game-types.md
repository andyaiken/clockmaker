# Advanced Game Types: Specification

This covers three game types: **Whale Buffet**, **Sushi Buffet**, and **Tor** (a switch within Sushi Buffet).

**One Night Ultimate Clocktower** turned out to be a script with Bootlegger rules rather than a game mode. Section 2 covers the two general improvements it needs.

Scoring and leaderboards are out of scope.

## Sources

- Whale Buffet: whalebuffet.com.
- Sushi Buffet and Tor: the Grimbits draft tool (grimbits.com/draft-buffet).

None of these are official Pandemonium Institute rules, and several details are unclear (see [Open questions](#open-questions)). In line with the app's principles, every rule below is automated where possible and can always be overridden by the Storyteller.

## What changes and what doesn't

| | Setup | Night 1 | Day 1 | After Day 1 |
|---|---|---|---|---|
| Standard | Bag, then seats | Normal | Nominations | Night 2… |
| Whale Buffet | **Deal types, then record each player's pick** | Normal | Normal | Normal |
| Sushi Buffet (+Tor) | **Deal types, then each player drafts** | Normal | Normal | Normal |

Once every seat has a character, the existing engine works unchanged in both modes:
- Alignment is stored per player and can differ from the character's role.
- The bag allows repeats.
- Night wakes, alerts and warnings are worked out from the characters in play, not from the script.
- The in-game jinx list uses the characters in play.

---

## ~~1. Shared foundation~~

### ~~1.1 Game mode~~

Built as specified. There are no saved games to migrate, so `mode` is always set and there is no `GameLogic.getMode`; code reads `game.mode`.

```ts
// src/enums/game-mode.ts
export enum GameMode {
	Standard = 'Standard',
	WhaleBuffet = 'Whale Buffet',
	SushiBuffet = 'Sushi Buffet'
}

// src/models/game.ts
export interface Game {
	...
	// How the players get their characters
	mode: GameMode;
	// Sushi Buffet only
	draft: DraftState | null;      // see §4
}
```

- ~~Add `GameLogic.getMode(game)`, which returns `game.mode ?? GameMode.Standard`. Nothing else should read `game.mode` directly.~~ Dropped: no saved games to migrate.
- ~~Re-racking (`SetupLogic.getReRackInfo`) keeps the mode and its options.~~

### ~~1.2 Setup page~~

~~`setup-page.tsx` currently has three steps: `players → script → bag`. Add a mode picker to the **players** step, as a Segmented control under the player-count Stepper. Choosing a mode changes the later steps:~~

| Mode | Script step | Third step |
|---|---|---|
| ~~Standard~~ | ~~As now~~ | ~~**Bag** (as now, plus count overrides, §2.1)~~ |
| ~~Whale Buffet~~ | ~~Script, **or "All characters"**~~ | ~~**Types** (§3.2)~~ |
| ~~Sushi Buffet~~ | ~~Script, **or "All characters"**~~ | ~~**Draft settings** (§4.2)~~ |

~~"All characters" is a pseudo-script built from `CharacterLogic.getCharacters()` (official plus homebrew, with no Travellers, Fabled or Loric). It shouldn't be saved in the script library; build it on the fly, e.g. `ScriptLogic.getAllCharactersScript()`. Filtering scripts by player count (`isScriptSuitable`) should not apply to it.~~

### ~~1.3 Dealt types~~

~~In the buffet modes, a seat gets a character type before it gets a character.~~

```ts
// src/models/player.ts
export interface Player {
	...
	// Buffet modes: the type this seat was dealt, before a character is picked; null otherwise
	dealtRole: RoleType | null;
}
```

- ~~`SetupLogic.dealTypes(game, counts)` randomly gives each seat a type, so that there are exactly `counts[role]` seats of each type.~~
  - ~~It sets alignment from the type with `CharacterLogic.getAlignment`, as `assignCharacter` does now.~~
- ~~In the setup phase, the grimoire shows a seat with a type but no character as a **blank token tinted by type**, labelled with the type.~~
- ~~The Storyteller can still change a seat's type by hand. This is the "break the rules" escape hatch.~~
- ~~`SetupLogic.isSetupComplete` must also require every seat to have a character.~~

### ~~1.4 Character data for buffets~~

~~The app's principle is that logic never names a specific character. All the rules that single out characters therefore go on the character model as data, and the homebrew editor gets a field for each.~~

```ts
// src/models/character.ts
export interface Character {
	...
	// How the ability is used, shown on draft options with Tor and in the script sidebar (§5)
	abilityStyle?: AbilityStyle;
	// Rules for player-picked modes
	buffet?: {
		// Can't be picked or offered at all (Whale Buffet: Atheist, Engineer, Pit-Hag)
		banned?: boolean;
		// Only a player dealt one of these types may pick it (eg the Summoner: Demon only)
		pickableBy?: RoleType[];
		// Can change someone's alignment (Ivory draft: Fang Gu, Mezepheles, Lord of Typhon,
		// Bounty Hunter, Goon, Cult Leader, Legion, Politician, Ogre)
		changesAlignment?: boolean;
		// Removed from the pool by default when Tor is on (Magician, Heretic, Poppy Grower, Zealot)
		torExcluded?: boolean;
	};
}
```

**Hidden characters** ~~(Drunk, Lunatic, Marionette) are worked out from existing data rather than flagged: a character is hidden if it has a `self` modifier with `setup: 'yes'` whose effects include `BelievesTheyAre`. Add `CharacterLogic.isHidden(character)`, and check that it picks out exactly those three. Hidden characters are never offered or picked directly.~~ ~~The Storyteller converts a pick into one (§3.4, §4.6). The player's own pick fills the hidden character's "believes they are" choice. In Standard games the bag step now asks for that choice (`BagChoices`, from modifiers marked `chooseCharacterInBag`). The buffet modes don't have a bag step, so the conversion must fill in the same `BelievesTheyAre` value directly.~~ Done in `DraftLogic.withBelief`.

> ~~Open: is Tor's exclusion list a property of the characters, or a preset list on the mode? A preset is easier to change if Grimbits changes theirs. Keeping it on the character follows the house principle. The choice above follows the principle.~~ Settled: it's on the characters (`buffet.torExcluded`).

### ~~1.5 Fixed seats and seating requirements~~

~~In the buffet modes, players are already sitting down when they get their characters, so the app can't seat them to satisfy a seating requirement (the Marionette next to the Demon, the Lord of Typhon's evil line). Instead:~~
- ~~`SeatingLogic` checks still run and show as **warnings** in the setup panel.~~
- ~~The Sushi Buffet draft uses them to limit what is offered or converted (§4.6).~~ They limit who can be converted (eg only the Demon's neighbours can become the Marionette). Offers aren't limited by seating.
- ~~`SeatingLogic.assignRandomly` is never used in these modes.~~

### ~~1.6 Help and screenshots~~

- ~~Add a "Game types" section to `src/data/help.ts`~~, covering ~~Whale Buffet~~, ~~Sushi Buffet~~ ~~and Tor~~.
- ~~Update `scripts/help-screenshots.mjs` for the new setup steps~~ ~~and the draft overlay~~.
- ~~Add the bag count overrides and "Also execute" to the existing help.~~

---

## ~~2. General improvements (instead of an ONUC mode)~~

~~One Night Ultimate Clocktower is not a game mode. It is a script with Bootlegger rules: "One Night Ultimate Carl" v5.2.4 by Ken Cheng (botcscripts.com script 1254). Most of it already works:~~
- ~~Importing the script reads its Bootlegger rules (`meta.bootlegger`).~~
- ~~The rules appear under Watch-outs in the phase panel.~~
- ~~The Bootlegger is suggested automatically.~~
- ~~Homebrew scripts can edit the rules.~~
- ~~The Storyteller can end the game at any point from the menu and set the winner on the post-game screen.~~

~~ONUC's rules are:~~
1. ~~There is always base 1 Outsider.~~
2. ~~Good wins if an evil Minion or Demon dies.~~
3. ~~Evil wins after Day 1.~~
4. ~~No private chats and no nominations.~~
5. ~~At the end of Day 1, all players choose who is executed. In a tie, all are executed.~~

~~Two of these the app can't handle today, and fixing each helps any script with Bootlegger rules.~~

### ~~2.1 Storyteller override of bag counts~~

~~The bag step currently refuses any add that would go over a type's count (`hasRoom` in `setup-page.tsx`). That means ONUC's "always 1 Outsider" can't be set up with 7, 10 or 13 players.~~

- ~~In the bag step, add an **Adjust the counts** toggle, off by default, so that changing the standard counts is always deliberate. Turning it on shows a Stepper for Outsiders, Minions and Demons. Townsfolk make up the rest, so the total always equals the player count. Turning it off clears the changes.~~
- ~~Store the changes as differences from the usual counts (`RoleCountChanges = Partial<Record<RoleType, number>>`, e.g. `{ Outsider: +1 }`). Apply them in `GameLogic.getRoleCounts` after the bag adjustments, so a Baron still adds its +2 on top. That way `hasRoom`, `fillBag`, `isBagReady` and `isRoleOverfull` all respect them.~~
- ~~While the toggle is on, each adjusted role shows its usual count, for example "Outsiders: 0 of 1 (usually 0)".~~
- ~~The changes are saved on the game (`Game.roleCountChanges`), so re-racking starts with them, and the toggle on.~~
- ~~Changing the player count clears the changes.~~

### ~~2.2 More than one execution in a day~~

~~A day now records `executedPlayerIDs: string[]`.~~ Old saves with `executedPlayerID` are still read through `DayLogic.getExecutedPlayerIDs`; with no saved games to migrate, that could go.

- ~~`DayLogic.execute` adds to the list, and ignores a player already executed today.~~
- ~~During the day, a living non-Traveller's panel has **Execute** (or **Also execute** once someone has been executed), with that player's execution alerts. Executing someone doesn't need a nomination.~~
- ~~`AnswerRule 'executed_character'` shows the characters of everyone executed (eg for the Undertaker).~~
- ~~The day footer, the log and the debrief list every executed player.~~

### 2.3 Not done

These are left to the Storyteller:
- **Win suggestions**: the app won't suggest a win when an evil Minion dies, or after Day 1. The Storyteller finishes the game from the menu.
- **Votes**: there's no vote tally without nominations. The Storyteller runs the vote at the table and executes the winners with the two actions above.

---

## ~~3. Whale Buffet~~

Differences from the spec as written: the Storyteller changes a seat's dealt type from the player's Edit panel rather than in Record Picks, which keeps the rows narrow enough for the sidebar. Bluffs leave out banned and hidden characters, since nobody can pick those and they'd give the bluff away. The Storyteller's Drunk reminder is a game-level modifier (`BuffetLogic.storytellerDrunkID`), shown on the seat as "ST" and removable from the player's panel. The Storyteller can take a character off the reconsidered list, so evil isn't told about it. A Poppy Grower still stops evil being told about reconsiderations, along with the rest of their info.

### ~~3.1 Rules~~

1. ~~The Storyteller deals each player a character type.~~
2. ~~On Night 1, each player chooses any character of their type to become.~~
3. ~~The Storyteller may ask a player to reconsider a choice they think will be unfun. **Evil learns which character(s) this happened for.**~~
4. ~~The Atheist, Engineer and Pit-Hag are banned. The Drunk, Lunatic and Marionette can't be chosen.~~
5. ~~Only a Demon may choose the Summoner. If they do, the summoned player chooses which Demon they become. The Summoner's own ability handles this in play, so it needs nothing new.~~
6. ~~If more than one player picks the same character, one or more of the extras might be drunk.~~
7. ~~The only setup effect that applies is the Bounty Hunter's.~~

### ~~3.2 Setup page: the Types step~~

- ~~Show the counts per type, defaulting to `GameLogic.getBaseRoleCounts(players)`. The Storyteller can change them with Steppers, as long as they add up to the player count.~~
- ~~**Bluffs**: chosen as now, from the pool's Townsfolk and Outsiders, or with "fill randomly". Because the picks aren't known yet, the Storyteller may want to replace bluffs after the picks (§3.3).~~
- ~~Fabled and Loric are chosen as now.~~
- ~~**Start**: creates the game with an empty bag, then calls `dealTypes`. In the Setup phase the Storyteller can swap seats' types around (§1.3).~~

### ~~3.3 Setup phase: recording picks~~

~~This replaces the bag section of `setup-section.tsx` for this mode.~~

- ~~Tapping a seat opens a **character chooser** limited to that seat's `dealtRole`, from the pool, excluding characters that are `buffet.banned`, hidden, or have a `buffet.pickableBy` that doesn't include the seat's type (rule 5).~~
  - ~~Picking sets `player.character`. Alignment stays as dealt.~~
  - ~~Characters already picked are still offered, marked "Picked by *name*".~~
- ~~**Ask to reconsider**: an action on a filled seat. It clears the pick, adds the rejected character ID to `game.reconsidered: string[]`, and logs "*name* was asked to reconsider *character*".~~
- ~~**Duplicates** (rule 6): when two or more seats have the same character, a setup watch-out appears: "*X* has been picked by *A* and *B*: one or more of the extras might be drunk". It offers to place a Storyteller **Drunk** reminder on each extra. That needs a generic game-level `PlayerModifier` in `game.modifiers`, carrying an `IsDrunk` effect, so drunkenness works through the existing engine.~~
- ~~**Bag adjustments are ignored** (rule 7). `getRoleCounts` is never called in this mode, and bag modifiers (Baron, Godfather and so on) show no prompts. **Setup reminders still apply**: the Bounty Hunter's Evil Townsfolk, the Fortune Teller's red herring and so on are placed through the existing `getUnplacedModifiers` and `autoPlaceModifiers` flow once every seat has a pick. Rule 7 follows without naming the Bounty Hunter.~~
- ~~**Bluff check**: once all picks are in, warn about any bluff that is now in play and offer to redraw it.~~
- ~~**Jinxes**: the setup panel shows jinxes between the picked characters, using the existing `CharacterLogic.getJinxes`.~~
- ~~**Begin game** is enabled when every seat has a character and the required setup reminders are placed.~~

### ~~3.4 Hidden characters~~

~~The Drunk, Lunatic and Marionette can't be picked. Whale Buffet doesn't say whether the Storyteller may make someone one of them. By default they don't appear. The Storyteller can still use the normal **change character** action in the player sidebar. See open question Q3.~~

### ~~3.5 Night 1: telling evil about reconsiderations~~

~~If `game.reconsidered` isn't empty, the Minion info and Demon info wakes (`night-logic.ts`, roughly lines 228–277) get an extra reveal item: "These characters were reconsidered", of type `characters`, listing `game.reconsidered`. This item is added in this mode even with fewer than 7 players, when the other evil info is skipped (Q4).~~

---

## ~~4. Sushi Buffet~~

Built. Differences from the spec as written:
- Offers are always of the seat's dealt type, as if *Don't mix types* were on, so there is no setting for it. Mixed offers wait on Q1.
- The draft order is changed with up and down buttons, not by dragging.
- Each seat's count changes are kept as explicit counts in `DraftState.counts`. Prompts wait in a queue, and the next seat can't draft until they're dealt with.
- If too few seats are left to meet the counts, the Storyteller can keep the types as dealt, instead of choosing seats to redraft.
- The Drunk and the Lunatic take an existing Outsider slot. A seat still to draft is re-dealt, so the counts stay the same. The Outsider count only goes up when no seat can be re-dealt. The Lunatic can only be marked on a good seat, so it never takes the Demon's slot.
- The Marionette can be any good drafted neighbour of the Demon, Townsfolk or Outsider, matching what it can believe it is.
- Bluffs are drawn with the Whale Buffet's bluff logic (good, not banned or hidden), not with `fillBag`.
- Closing the offer without a pick (Escape) keeps it open, to show again. The Storyteller can also withdraw it.

Sushi Buffet is a draft. The tablet goes from player to player. Each player is offered **3 characters**, may **mulligan** for fewer, and picks one. The Storyteller sees each pick and deals with whatever it triggers before the next player.

### ~~4.1 Rules~~

1. ~~Each seat's options come from the pool. Characters are not offered twice and an unpicked character doesn't come back, unless *Recycle* is on.~~
2. ~~Options are 3 characters. With *Don't mix types*, all three are the seat's dealt type.~~ Otherwise they are mixed (Q1).
3. ~~Mulligan schedules: **3 → 2 → 1** (two mulligans) or **3 → 1** (one).~~
4. ~~Banned and hidden characters are never offered (§1.4). The Drunk hides among the Townsfolk and the Lunatic among the Demons (§4.6).~~
5. ~~Setup effects **do** apply: a pick that changes the counts (Baron, Fang Gu, Vigormortis, Godfather, Balloonist, Hermit, Xaan, Kazali…) changes the types for the seats still to draft.~~
6. ~~The Storyteller can always reject a pick (redraft), skip a seat, or set a seat's character by hand.~~

### ~~4.2 Setup page: the Draft settings step~~

| Setting | Values | Default |
|---|---|---|
| ~~Counts per type~~ | ~~Steppers (as §3.2)~~ | ~~Base counts~~ |
| Don't mix types | on / off | **on** (see Q1); not a setting: always on |
| ~~Mulligans~~ | ~~3→2→1 / 3→1 / none~~ | ~~3→2→1~~ |
| ~~Recycle unchosen characters~~ | ~~on / off~~ | ~~off; suggested when the pool is small for the player count~~ |
| ~~Ivory draft (at most one `changesAlignment` character)~~ | ~~on / off~~ | ~~off~~ |
| ~~Jinxed pairs~~ | ~~Allow / Reduce (50% less likely) / Block~~ | ~~Reduce~~ |
| ~~Linked characters (eg Huntsman → Damsel, Choirboy → King)~~ | ~~Unlinked / Needs / Adds~~ | ~~Adds~~ |
| ~~Duplicates~~ | ~~None / Standard / More (≥25%) / Lots (≥40%)~~ | ~~None~~ |
| ~~Drunk~~ | ~~off / on~~ | ~~on, if the pool has one~~ |
| ~~Lunatic~~ | ~~off / on~~ | ~~on, if the pool has one~~ |
| ~~Marionette~~ | ~~off / on~~ | ~~on, if the pool has one~~ |
| ~~Tor~~ | ~~off / on (§5)~~ | ~~off~~ |

~~Fabled and Loric are chosen as now. Bluffs are generated after the draft (§4.7).~~

~~"Linked characters" doesn't name characters. It applies to every `AddCharacter` bag adjustment whose required character is in the pool:~~
- ~~**Unlinked**: ignored.~~
- ~~**Needs**: the character is only offered once its required character has been drafted.~~
- ~~**Adds**: drafting it reserves a seat still to draft for the required character, which the Storyteller confirms.~~

### ~~4.3 Draft state~~

Built in `src/models/draft.ts`. `DraftSeat` also has `open`, `pinnedIDs`, `skipped` and `allowRejected`. `DraftState` also has `counts`, `prompts` and `reserved` (the slots held for a Marionette-style hidden character).

```ts
// src/models/draft.ts
export interface DraftSettings { ... }    // the table above

export interface DraftOffer {
	characterIDs: string[];            // in the order shown
	mulligan: number;                  // 0 for the first offer
}

export interface DraftSeat {
	playerID: string;
	offers: DraftOffer[];              // every offer this seat saw, for the debrief
	pickedID: string | null;
	// Set when the Storyteller decides this seat is secretly something else (§4.6)
	hiddenAs: string | null;           // eg 'drunk'
}

export interface DraftState {
	settings: DraftSettings;
	order: string[];                   // player IDs in draft order
	seats: DraftSeat[];
	// Characters offered and not picked; back in the pool if Recycle is on
	rejectedIDs: string[];
}
```

### ~~4.4 Setup phase: the draft panel~~

~~This replaces the bag section of `setup-section.tsx`.~~ It's `draft-panel.tsx`, in the setup section's Draft step.

- ~~Shows the **draft order**: clockwise from seat 1 or `topSeat`, and the Storyteller can~~ ~~drag to~~ ~~reorder. The current seat is highlighted on the circle.~~ Reordered with up and down buttons.
- ~~The current seat's type is shown to the Storyteller only. The Storyteller can **rig** the seat by pinning one or more of its options.~~
- ~~**Show to player** opens a full-screen player overlay (reuse the reveal overlay's styling and its "for one player" mode):~~ `draft-overlay.tsx`
  - ~~"*Name*, choose your character". Three character cards, each with its name, token and ability text, and its ability style if Tor is on.~~
  - ~~**Mulligan** (if any are left) replaces the offer with a new, smaller one, for example "2 more choices".~~
  - ~~Tapping a card, then **Confirm**, makes the pick.~~
  - ~~The overlay then shows "Pass back to the Storyteller". The Storyteller has to tap to close it, so the next player can't see the previous pick.~~
- ~~The Storyteller then sees the pick and any **prompts** it triggers (§4.5). They can **Accept**, **Redraft** this seat (a new offer, with the rejected one added to `rejectedIDs`), or **Skip**.~~
- ~~Once every seat has a pick, the setup reminders flow takes over as in §3.3, followed by Begin game.~~
- ~~**Pool exhausted** (not enough characters of a type to make an offer): offer the Storyteller "Allow rejected characters" (offer from `rejectedIDs`) or "Skip this seat" (the Storyteller sets it by hand).~~

### ~~4.5 Generating options and handling picks~~

~~`DraftLogic.makeOffer(game, seat, size)` builds an offer:~~ It's `makeOffer(game, playerID)`, with the size from the mulligan schedule.

1. ~~**Candidates**: pool characters of the seat's type~~ (or any needed type if types are mixed), ~~minus:~~
   - ~~characters that are banned, hidden or `torExcluded`, unless the Storyteller has turned them back on (§5);~~
   - ~~characters already picked, unless Duplicates allows them (with Standard/More/Lots odds), or a Pope-style `AllowDuplicates` adjustment is in play;~~
   - ~~`rejectedIDs`, unless Recycle is on;~~
   - ~~with Ivory, `changesAlignment` characters if one has already been picked;~~
   - ~~with Linked = Needs, characters whose required character hasn't been picked;~~
   - ~~characters with a `pickableBy` that doesn't include the seat's type.~~
2. ~~**Jinxes**: for each candidate with a jinx against an already-picked character, Block removes it and Reduce halves its weight.~~
3. ~~Draw `size` characters without replacement, weighted. Pinned (rigged) characters always appear.~~
4. ~~If there are fewer candidates than `size`, offer what's left. If there are none, the pool is exhausted (§4.4).~~

~~When a pick is accepted:~~
- ~~`player.character` is set, alignment stays as dealt, and the pick is logged.~~
- ~~**Count changes**: if the picked character has bag adjustments, the Storyteller is prompted exactly as in the Standard bag step. For example, for the Baron: "+2 Outsiders: Apply / Skip"; for the Godfather: "−1 / +1 Outsider".~~ ~~`GameLogic.getRoleCounts(players, pickedSoFar)` is recalculated.~~ The prompts change `DraftState.counts` directly.
  - ~~The seats still to draft are **re-dealt** to meet the new counts, changing as few seats as possible.~~
  - ~~If the counts can't be met because too few seats are left to draft, the Storyteller~~ ~~picks seats to redraft or skips the change~~. The panel warns, and the Storyteller can keep the types as dealt.
  - ~~Characters that set a count (`SetRoleCount`, such as Xaan and Kazali) prompt for the number.~~
  - ~~Characters that replace a role (`ReplaceRole`) are handled the same way.~~
- ~~**Linked = Adds**: reserve a seat still to draft for the required character. The Storyteller confirms which one, and that seat is set directly, without an offer.~~

### ~~4.6 Hidden characters during the draft~~

~~All three are driven by the generic `isHidden` rule and the character's own `BelievesTheyAre` effect types, not by naming characters:~~ See `DraftLogic.getHiddenFlow`.

- ~~**Drunk** (its effect's types are Townsfolk): after the Townsfolk picks, or at any point, the Storyteller may choose one drafted Townsfolk to be secretly the Drunk.~~
  - ~~That seat's character becomes the Drunk, with `BelievesTheyAre` set to their pick.~~
  - ~~The Outsider count goes up by one and a Townsfolk seat is used up. The re-deal rules (§4.5) apply.~~ The Drunk takes an existing Outsider slot: a seat still to draft is re-dealt, and the count only goes up if none can be.
- ~~**Lunatic** (believes it's a Demon): the Storyteller marks a seat still to draft as the Lunatic, which needs an Outsider slot.~~
  - ~~That seat is offered Demons as though it were the Demon.~~
  - ~~Its pick becomes the Lunatic's `BelievesTheyAre`.~~
  - ~~The real Demon seat drafts as normal.~~
- ~~**Marionette** (believes it's a Townsfolk, and must neighbour the Demon): if enabled, one Minion slot is reserved and an extra Townsfolk seat drafts in its place.~~
  - ~~Once the Demon is drafted, the Storyteller chooses one of the Demon's good neighbours who drafted a Townsfolk to be the Marionette.~~ A Townsfolk or an Outsider. The Storyteller releases the slot by hand.
  - ~~That seat's character becomes the Marionette, with `BelievesTheyAre` set to the pick, and its alignment becomes evil.~~
  - ~~If no neighbour qualifies, the slot goes back to being an ordinary Minion slot to draft.~~

### ~~4.7 After the draft~~

- ~~**Bluffs**: generated from Townsfolk and Outsiders not in play (in-play characters only if Duplicates is on),~~ ~~using the existing `fillBag` bluff logic~~. ~~The Storyteller can edit them.~~ Drawn with `BuffetLogic.fillBluffs`, with Draw again in the panel and the usual bluff editing.
- ~~**Debrief**: `DebriefLogic` gains a "Draft" section listing each seat's offers, mulligans and pick, and any hidden conversion.~~

---

## ~~5. Tor~~

Built. Differences from the spec as written: the settings are `DraftSettings.tor` and `torIncludedIDs` (the left-out characters put back). Tor also keeps the left-out characters out of the bluffs. The styles are given to the official Townsfolk, Outsiders, Minions, Demons and Travellers; Fabled and Loric have none. The style shows after the name in script rows (the script sidebar and browse), on the role line of character panels, and as a pill on draft cards. Q5 still stands: every value was tagged by hand from the ability text and should be checked against Grimbits.

~~A switch in the Sushi Buffet draft settings. Turning it on does two things.~~

1. ~~**Changes the pool**: characters marked `buffet.torExcluded` (Magician, Heretic, Poppy Grower, Zealot) are removed, and the draft settings list them so the Storyteller can turn each back on. A note suggests also removing the Princess and Golem. That's only advice, so no data flag.~~
2. ~~**Shows ability styles**: each draft card shows its character's `abilityStyle`.~~

```ts
// src/enums/ability-style.ts
export enum AbilityStyle {
	FirstNight = 'First Night',
	EachNight = 'Each Night',
	EachNightStar = 'Each Night*',
	OncePerGame = 'Once per Game',
	Day = 'Day',
	PublicStatement = 'Public Statement',
	Triggered = 'Triggered',
	Passive = 'Passive'
}
```

- ~~Fill in `abilityStyle` for every official character in `src/data/characters/*.ts`, and add it to the homebrew character editor.~~
- ~~Some styles can be worked out as a first pass. `EachNight` and `EachNightStar` show up in the ability text and in `wakesOtherNights`. `FirstNight` is a first-night wake with no later ones. The rest need tagging by hand,~~ and every value should be checked.
- ~~Show the style elsewhere too: in the script sidebar and on browse/character cards. It costs nothing extra once the data exists.~~

---

## 6. Open questions

| # | Question | Default in this spec |
|---|---|---|
| Q1 | Sushi Buffet without *Don't mix types*: how are mixed offers built, and how do types end up in the right numbers? | Implement *Don't mix types* only at first; add mixed offers once the Grimbits behaviour is understood |
| ~~Q2~~ | ~~Whale Buffet: is the pool every character, or the Whale Buffet script JSON?~~ | ~~The Storyteller chooses, with "All characters" as the default~~ |
| Q3 | Whale Buffet: can the Storyteller make players the Drunk, Lunatic or Marionette? | No built-in flow; manual change only |
| ~~Q4~~ | ~~Whale Buffet: how does evil learn about reconsiderations (when, and for games under 7)?~~ | ~~Added to the Night 1 Minion and Demon info, always~~ |
| Q5 | Ability style categories: what exact set does Grimbits use? | The set in §5, to be checked |
| Q6 | Duplicate odds "Standard": what's the formula? | Every candidate, duplicates included, equally likely (built this way) |

## 7. Suggested order of work

1. ~~**General improvements**: bag count overrides (§2.1), and more than one execution per day, with loading of old saves (§2.2). This is enough to run ONUC as a script.~~
2. ~~**Foundation**: `GameMode`, `Game.mode`, `getMode`, the setup-page mode picker, the "All characters" pool, `dealtRole` and `dealTypes`, the `buffet` character data with the homebrew editor fields, `isHidden`, and seating checks as warnings.~~
3. ~~**Whale Buffet**: the Types step, recording picks, reconsiderations and the evil info, duplicates with the Drunk reminder, the bluff check.~~
4. ~~**Sushi Buffet**: draft settings, `DraftState`, the player overlay, `makeOffer`, mulligans, count changes with re-dealing, linked characters, the hidden-character flows, the debrief section.~~
5. ~~**Tor**: `AbilityStyle` data for every character, the pool preset, labels on cards and in the sidebar.~~
