import { BelievesTheyAreEffect } from './effect-panel/believes-they-are-effect.tsx';
import { CanRegisterAsEffect } from './effect-panel/can-register-as-effect.tsx';
import type { Effect } from '../../../../../models/effect.ts';
import { EffectType } from '../../../../../enums/effect-type.ts';
import { HasSecretEffect } from './effect-panel/has-secret-effect.tsx';
import { HasTheAbilityOfEffect } from './effect-panel/has-the-ability-of-effect.tsx';
import { HasVoteModifiedEffect } from './effect-panel/has-vote-modified-effect.tsx';
import { HasWinConditionEffect } from './effect-panel/has-win-condition-effect.tsx';
import { IsDrunkEffect } from './effect-panel/is-drunk-effect.tsx';
import { IsMadAsEffect } from './effect-panel/is-mad-as-effect.tsx';
import { IsPoisonedEffect } from './effect-panel/is-poisoned-effect.tsx';
import { IsProtectedEffect } from './effect-panel/is-protected-effect.tsx';
import { IsWokenEffect } from './effect-panel/is-woken-effect.tsx';
import { KeepsAbilityEffect } from './effect-panel/keeps-ability-effect.tsx';

interface Props {
	effect: Effect;
}

// One thing a player modifier does to the player it's on; each effect type has its own renderer
export const EffectPanel = (props: Props) => {
	const effect = props.effect;
	switch (effect.type) {
		case EffectType.BelievesTheyAre:
			return <BelievesTheyAreEffect effect={effect} />;
		case EffectType.CanRegisterAs:
			return <CanRegisterAsEffect effect={effect} />;
		case EffectType.HasSecret:
			return <HasSecretEffect effect={effect} />;
		case EffectType.HasTheAbilityOf:
			return <HasTheAbilityOfEffect effect={effect} />;
		case EffectType.IsMadAs:
			return <IsMadAsEffect effect={effect} />;
		case EffectType.IsDrunk:
			return <IsDrunkEffect effect={effect} />;
		case EffectType.IsPoisoned:
			return <IsPoisonedEffect effect={effect} />;
		case EffectType.IsProtected:
			return <IsProtectedEffect effect={effect} />;
		case EffectType.HasVoteModified:
			return <HasVoteModifiedEffect effect={effect} />;
		case EffectType.HasWinCondition:
			return <HasWinConditionEffect effect={effect} />;
		case EffectType.IsWoken:
			return <IsWokenEffect effect={effect} />;
		case EffectType.KeepsAbility:
			return <KeepsAbilityEffect effect={effect} />;
	}
};
