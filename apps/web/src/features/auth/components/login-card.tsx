import { RichMessage } from '@app/components/RichMessage';
import { MacroMarkTile } from '@app/features/onboarding/components/macro-mark-icon';
import { OnboardingShell } from '@app/features/onboarding/components/onboarding-shell';
import { t } from '@app/lib/i18n';
import { type JSX, Show } from 'solid-js';

/** The centered sign-in card, framed and styled like onboarding's slides. */
export function LoginCard(props: {
  /** The header yields to the on-screen keyboard on phones. */
  compact: boolean;
  /** The agent signup page names what it creates. */
  agentSignup?: boolean;
  children: JSX.Element;
}) {
  return (
    <OnboardingShell>
      <div class="mx-auto flex w-full max-w-sm flex-col items-center text-center">
        <Show when={!props.compact}>
          <MacroMarkTile />
          <h1
            tabindex="-1"
            class="mt-8 font-[Roboto_Slab_Variable] text-[30px] font-[315] leading-[1.2] tracking-[-.025em] outline-none [text-wrap:balance] sm:text-[36px]"
          >
            {props.agentSignup ? t('auth.agentTitle') : t('auth.welcome')}
          </h1>
          <p class="mt-4 font-[Inter_Variable] text-sm leading-6 text-ink-muted sm:text-[15px]">
            {props.agentSignup ? t('auth.agentIntro') : t('auth.tagline')}
          </p>
          <Show when={props.agentSignup}>
            <p class="mt-2 font-[Inter_Variable] text-sm leading-6 text-ink-muted sm:text-[15px]">
              {t('auth.agentPlan')}
            </p>
          </Show>
        </Show>
        <div
          class={props.compact ? 'w-full text-left' : 'mt-9 w-full text-left'}
        >
          {props.children}
        </div>
        <p class="mt-8 text-xs leading-5 text-ink-extra-muted [text-wrap:balance]">
          <RichMessage
            message={t('auth.legal')}
            tags={{
              terms: (text) => (
                <a
                  href="/terms"
                  class="underline underline-offset-2 hover:text-ink-muted"
                >
                  {text}
                </a>
              ),
              privacy: (text) => (
                <a
                  href="/privacy"
                  class="underline underline-offset-2 hover:text-ink-muted"
                >
                  {text}
                </a>
              ),
            }}
          />
        </p>
      </div>
    </OnboardingShell>
  );
}
