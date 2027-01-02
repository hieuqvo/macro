import { t } from '@app/lib/i18n';
import type { BillingInterval } from '@service-auth/generated/schemas/billingInterval';

/** API tier identifiers remain stable; `premium` is displayed as Pro. */
export type PlanTier = 'free' | 'premium' | 'business' | 'max';
/** Pro is bought and run by the customer; Business and Max get onboarding and
 * a contact from the Macro team. */
export type PlanService = 'self-serve' | 'white-glove';
export type Plan = {
  tier: PlanTier;
  name: string;
  /** Month-to-month price per seat, dollars. */
  price: number;
  /** Price per seat per month when billed annually; absent for plans not
   * sold annually. */
  annualPrice?: number;
  service?: PlanService;
  highlighted: boolean;
};

/** The interval a plan's checkout starts on: annual where it is sold. */
export function defaultInterval(tier: PaidPlanTier): BillingInterval {
  return PLAN_BY_TIER[tier].annualPrice === undefined ? 'month' : 'year';
}

/** Whether `tier` can be bought at `interval`. Pro is monthly only. */
export function soldAt(tier: PaidPlanTier, interval: BillingInterval): boolean {
  return interval === 'month' || PLAN_BY_TIER[tier].annualPrice !== undefined;
}

/** A plan's price per seat per month at `interval`, dollars. */
export function planPriceAt(tier: PlanTier, interval: BillingInterval): number {
  const plan = PLAN_BY_TIER[tier];
  if (interval === 'year' && plan.annualPrice !== undefined) {
    return plan.annualPrice;
  }
  return plan.price;
}

/** Plans cheapest first, so a move to a later one is an upgrade. */
const PLAN_ORDER: readonly PlanTier[] = ['free', 'premium', 'business', 'max'];

/** Whether moving from `from` to `to` is an upgrade (charged now) rather
 * than a downgrade (at renewal). */
export function isUpgrade(from: PlanTier, to: PlanTier): boolean {
  return PLAN_ORDER.indexOf(to) > PLAN_ORDER.indexOf(from);
}

/**
 * Included AI per seat per period in cents at provider cost, by tier. The
 * backend owns these numbers; read them from the plan catalog with
 * `useIncludedAiCentsByTier` (`@queries/auth`) rather than hard-coding them.
 * Empty until the catalog has loaded.
 */
export type IncludedAiCentsByTier = Partial<Record<PlanTier, number>>;

/** "$20" for whole dollars, "$12.50" otherwise; undefined while unknown. */
export function formatPlanPrice(cents: number | undefined): string | undefined {
  if (cents === undefined) return undefined;
  const dollars = cents / 100;
  return Number.isInteger(dollars)
    ? `$${dollars.toLocaleString()}`
    : `$${dollars.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
}
/** Tiers that correspond to real Stripe products. Excludes 'free'. */
export type PaidPlanTier = Exclude<PlanTier, 'free'>;

const UPGRADE_PLANS: Record<PlanTier, readonly PaidPlanTier[]> = {
  free: ['premium', 'business', 'max'],
  premium: ['business', 'max'],
  business: ['max'],
  max: [],
};

/** The paywall offers only tiers above the current plan. */
export function getUpgradePlans(tier: PlanTier): readonly PaidPlanTier[] {
  return UPGRADE_PLANS[tier];
}

const FREE_PLAN = {
  tier: 'free',
  name: 'Free',
  price: 0,
  highlighted: false,
} as const satisfies Plan;

const PREMIUM_PLAN = {
  tier: 'premium',
  name: 'Pro',
  price: 40,
  service: 'self-serve',
  highlighted: true,
} as const satisfies Plan;

const BUSINESS_PLAN = {
  tier: 'business',
  name: 'Business',
  price: 90,
  annualPrice: 80,
  service: 'white-glove',
  highlighted: false,
} as const satisfies Plan;

const MAX_PLAN = {
  tier: 'max',
  name: 'Max',
  price: 220,
  annualPrice: 200,
  service: 'white-glove',
  highlighted: false,
} as const satisfies Plan;

export const PLANS = [
  FREE_PLAN,
  PREMIUM_PLAN,
  BUSINESS_PLAN,
  MAX_PLAN,
] as const satisfies Plan[];

export const PLAN_BY_TIER: Record<PlanTier, Plan> = {
  free: FREE_PLAN,
  premium: PREMIUM_PLAN,
  business: BUSINESS_PLAN,
  max: MAX_PLAN,
};

/** Older checkout services still use the API tier's old display name. */
export function billingMessage(message: string): string {
  return message.replace(/\bPremium\b/g, PLAN_BY_TIER.premium.name);
}

interface PlanFeature {
  label: string;
  values: Record<PlanTier, string>;
  /** Shown only where AI usage billing applies. */
  aiUsageBilling?: boolean;
}

/** Product copy for included usage, relative to Pro rather than dollar allowances. */
export const PLAN_USAGE_LABELS: Record<PlanTier, string> = {
  get free() {
    return t('plans.usageFree');
  },
  get premium() {
    return t('plans.usagePro');
  },
  get business() {
    return t('plans.usageBusiness');
  },
  get max() {
    return t('plans.usageMax');
  },
};

/** Routines each plan keeps active at once; mirrors `RoutineLimit::for_plan` in `crates/ai/routines/scheduled_action`. */
export const PLAN_ACTIVE_ROUTINES: Record<PlanTier, string> = {
  free: '10',
  premium: '1,000',
  business: '3,000',
  max: '10,000',
};

const activeRoutines = (tier: PlanTier) =>
  t('plans.activeRoutinesCount', {
    count: Number(PLAN_ACTIVE_ROUTINES[tier].replaceAll(',', '')),
  });

const PLAN_BENEFITS: Record<PlanTier, (usage: string | undefined) => string[]> =
  {
    free: (usage) => [
      t('plans.haikuAccess'),
      ...(usage ? [usage] : []),
      t('plans.mcpAccess'),
      activeRoutines('free'),
      t('plans.twoEmailAccounts'),
      t('plans.storage5'),
    ],
    premium: (usage) => [
      t('plans.allAgents'),
      t('plans.allModels'),
      ...(usage ? [usage] : []),
      activeRoutines('premium'),
      t('plans.unlimitedEmail'),
      t('plans.storage100'),
    ],
    business: () => [
      t('plans.everythingPro'),
      t('plans.threeTimes'),
      activeRoutines('business'),
      t('plans.security'),
      t('plans.annual'),
      t('plans.onboardingSupport'),
    ],
    max: () => [
      t('plans.everythingBusiness'),
      t('plans.tenTimes'),
      activeRoutines('max'),
      t('plans.storageTb'),
    ],
  };

/** Shared Billing/paywall bullets; only Free and Pro usage labels require the flag. */
export function planBenefits(
  tier: PlanTier,
  aiUsageBilling: boolean
): string[] {
  return PLAN_BENEFITS[tier](
    aiUsageBilling ? PLAN_USAGE_LABELS[tier] : undefined
  );
}

const PLAN_FEATURE_ROWS: PlanFeature[] = [
  {
    get label() {
      return t('plans.aiAgent');
    },
    values: {
      free: 'Haiku',
      get premium() {
        return t('plans.allModels');
      },
      get business() {
        return t('plans.allModels');
      },
      get max() {
        return t('plans.allModels');
      },
    },
  },
  {
    get label() {
      return t('plans.beyondIncluded');
    },
    aiUsageBilling: true,
    values: {
      get free() {
        return t('plans.upgradeToContinue');
      },
      get premium() {
        return t('plans.creditsOrUsage');
      },
      get business() {
        return t('plans.creditsOrUsage');
      },
      get max() {
        return t('plans.creditsOrUsage');
      },
    },
  },
  {
    get label() {
      return t('plans.activeRoutines');
    },
    values: PLAN_ACTIVE_ROUTINES,
  },
  {
    get label() {
      return t('plans.onboarding');
    },
    values: {
      get free() {
        return t('plans.selfServe');
      },
      get premium() {
        return t('plans.selfServe');
      },
      get business() {
        return t('plans.whiteGlove');
      },
      get max() {
        return t('plans.whiteGlove');
      },
    },
  },
  {
    get label() {
      return t('plans.storage');
    },
    values: {
      free: '5 GB',
      premium: '100 GB',
      business: '500 GB',
      max: '1 TB',
    },
  },
];

/** AI usage rows appear only while usage billing is enabled. */
export function planFeatures(aiUsageBilling: boolean): PlanFeature[] {
  return [
    {
      label: t('plans.aiUsage'),
      values: PLAN_USAGE_LABELS,
      aiUsageBilling: true,
    },
    ...PLAN_FEATURE_ROWS,
  ].filter((row) => !row.aiUsageBilling || aiUsageBilling);
}
