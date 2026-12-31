import { formatLocale, t } from '@app/lib/i18n';
import { PLAN_ACTIVE_ROUTINES, type PlanTier } from '../../paywall/plans';

const activeRoutines = (tier: PlanTier) =>
  Number(PLAN_ACTIVE_ROUTINES[tier].replaceAll(',', '')).toLocaleString(
    formatLocale()
  );

/**
 * Feature comparison shown below the unchanged trial offer. Phones show the
 * same copy in a table that scrolls sideways.
 */
export const planComparison = (): {
  feature: string;
  values: Record<PlanTier, string>;
}[] => [
  {
    feature: t('setupPlan.aiUsage'),
    values: {
      free: t('setupPlan.usageFree'),
      premium: t('setupPlan.usagePro'),
      business: t('setupPlan.usageBusiness'),
      max: t('setupPlan.usageMax'),
    },
  },
  {
    feature: t('setupPlan.emailAccounts'),
    values: {
      free: t('setupPlan.upToTwo'),
      premium: t('setupPlan.unlimited'),
      business: t('setupPlan.unlimited'),
      max: t('setupPlan.unlimited'),
    },
  },
  {
    feature: t('setupPlan.aiModels'),
    values: {
      free: 'Gemini 4 Hydrogen',
      premium: t('setupPlan.allModels'),
      business: t('setupPlan.allModels'),
      max: t('setupPlan.allModels'),
    },
  },
  {
    feature: t('setupPlan.activeRoutines'),
    values: {
      free: activeRoutines('free'),
      premium: activeRoutines('premium'),
      business: activeRoutines('business'),
      max: activeRoutines('max'),
    },
  },
  {
    feature: t('setupPlan.storage'),
    values: {
      free: '5 GB',
      premium: '100 GB',
      business: '500 GB',
      max: '1 TB',
    },
  },
  {
    feature: t('setupPlan.calls'),
    values: {
      free: t('setupPlan.notIncluded'),
      premium: t('setupPlan.included'),
      business: t('setupPlan.included'),
      max: t('setupPlan.included'),
    },
  },
  {
    feature: t('setupPlan.security'),
    values: {
      free: t('setupPlan.notIncluded'),
      premium: t('setupPlan.notIncluded'),
      business: t('setupPlan.included'),
      max: t('setupPlan.included'),
    },
  },
  {
    feature: t('setupPlan.support'),
    values: {
      free: t('setupPlan.selfServe'),
      premium: t('setupPlan.selfServe'),
      business: t('setupPlan.whiteGlove'),
      max: t('setupPlan.whiteGlove'),
    },
  },
];
