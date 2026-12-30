import { type TranslationKey, t } from '@app/lib/i18n';
import { createSignal } from 'solid-js';

import type { SignupProvider, SignupStep } from '../core/signup-draft';
import { readSignupDraft, saveSignupDraft } from './flow-storage';

type OAuthSignupProvider = Exclude<SignupProvider, 'email_code'>;

const OPEN_FAILED = {
  google: 'signup.openGoogleFailed',
  microsoft: 'signup.openMicrosoftFailed',
} as const satisfies Record<OAuthSignupProvider, TranslationKey>;

/**
 * The signed-out slides. Only the step and accent cross the Google or
 * Microsoft sign-up redirect; the flow resumes at the work step once the account exists.
 */
export function createSignupJourney(options: { showingEmail: boolean }) {
  const draft = readSignupDraft();
  // The email form means this account will not come from a provider sign-up
  // (an emailed link, or the fallback after one failed), so nothing chains
  // into that provider's inbox consent once it exists.
  if (options.showingEmail && draft?.provider)
    saveSignupDraft({ ...draft, provider: undefined });
  const [step, setStep] = createSignal<SignupStep>(
    options.showingEmail ? 'work' : (draft?.step ?? 'welcome')
  );
  const [accent, setAccent] = createSignal(draft?.accent);
  const [connecting, setConnecting] = createSignal<OAuthSignupProvider>();
  const [failed, setFailed] = createSignal<OAuthSignupProvider>();
  const error = () => {
    const provider = failed();
    return provider && t(OPEN_FAILED[provider]);
  };

  /** Show `next`; moving between slides drops any pending sign-up. */
  const commit = (next: SignupStep) => {
    saveSignupDraft({ step: next, accent: accent() });
    setStep(next);
  };

  const connect = async (
    provider: OAuthSignupProvider,
    startSignup: () => Promise<void>
  ) => {
    if (connecting()) return;
    saveSignupDraft({
      step: 'work',
      accent: accent(),
      authenticating: true,
      provider,
    });
    setConnecting(provider);
    setFailed();
    try {
      await startSignup();
    } catch {
      setFailed(provider);
    } finally {
      setConnecting();
    }
  };

  return {
    step,
    accent,
    setAccent,
    commit,
    connecting,
    error,
    connect,
  };
}
