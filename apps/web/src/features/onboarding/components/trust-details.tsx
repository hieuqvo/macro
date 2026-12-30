import { RichMessage } from '@app/components/RichMessage';
import { type TranslationKey, t } from '@app/lib/i18n';
import ArrowUpIcon from '@icon/system/regular/arrow-up.svg';
import CaretDownIcon from '@icon/system/regular/caret-down.svg';
import { For, type JSX, Match, Show, Switch } from 'solid-js';

function EvidenceLink(props: { href: string; children: JSX.Element }) {
  return (
    <a
      href={props.href}
      target="_blank"
      rel="noreferrer"
      class="rounded-sm text-ink-muted underline decoration-ink-extra-muted underline-offset-4 hover:text-ink focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
    >
      {props.children}
    </a>
  );
}

/** The links a trust message can hold, by the tag that marks them in it. */
const EVIDENCE = {
  privacy: (text: string) => (
    <EvidenceLink href="https://macro.com/privacy/">{text}</EvidenceLink>
  ),
  trust: (text: string) => (
    <EvidenceLink href="https://security.macro.com">{text}</EvidenceLink>
  ),
  dpa: (text: string) => (
    <EvidenceLink href="https://macro.com/dpa">{text}</EvidenceLink>
  ),
  code: (text: string) => (
    <EvidenceLink href="https://github.com/macro-inc/macro">
      {text}
    </EvidenceLink>
  ),
};

type TrustQuestion = { title: TranslationKey; answer: TranslationKey };

const GOOGLE_QUESTIONS = [
  {
    title: 'signupTrust.googlePermissionsQ',
    answer: 'signupTrust.googlePermissionsA',
  },
  {
    title: 'signupTrust.googlePasswordQ',
    answer: 'signupTrust.googlePasswordA',
  },
  {
    title: 'signupTrust.googleTrainingQ',
    answer: 'signupTrust.googleTrainingA',
  },
  { title: 'signupTrust.googleRevokeQ', answer: 'signupTrust.googleRevokeA' },
] as const satisfies TrustQuestion[];

/** Microsoft sign-in is identity-only; Outlook access is its own consent. */
const MICROSOFT_QUESTIONS = [
  {
    title: 'signupTrust.microsoftSharesQ',
    answer: 'signupTrust.microsoftSharesA',
  },
  {
    title: 'signupTrust.outlookPermissionsQ',
    answer: 'signupTrust.outlookPermissionsA',
  },
  {
    title: 'signupTrust.microsoftAdminQ',
    answer: 'signupTrust.microsoftAdminA',
  },
] as const satisfies TrustQuestion[];

/** IMAP connects mail only using a password or app-specific password. */
const IMAP_QUESTIONS = [
  { title: 'signupTrust.imapAccessQ', answer: 'signupTrust.imapAccessA' },
  { title: 'signupTrust.imapPasswordQ', answer: 'signupTrust.imapPasswordA' },
] as const satisfies TrustQuestion[];

const SECURITY_QUESTIONS = [
  { title: 'signupTrust.retentionQ', answer: 'signupTrust.retentionA' },
  {
    title: 'signupTrust.productionAccessQ',
    answer: 'signupTrust.productionAccessA',
  },
  { title: 'signupTrust.evidenceQ', answer: 'signupTrust.evidenceA' },
  { title: 'signupTrust.openSourceQ', answer: 'signupTrust.openSourceA' },
] as const satisfies TrustQuestion[];

/** Optional reading, grounded in Macro's privacy policy, DPA, and security material. */
export function OnboardingTrustDetails(props: {
  topic: 'security' | 'google';
  /**
   * The step also offers Microsoft: adds what Microsoft sign-in asks for and
   * the Outlook consent that follows it.
   */
  microsoft?: boolean;
  /** The step advises connecting the verified sign-in address over IMAP. */
  imap?: boolean;
  /** Fine print shown under the policy links, such as sign-up terms. */
  legal?: JSX.Element;
}) {
  const google = () => props.topic === 'google';
  const microsoft = () => google() && props.microsoft === true;
  const imap = () => google() && props.imap === true;
  const questions = () => {
    if (!google()) return SECURITY_QUESTIONS;
    return [
      ...(imap() ? IMAP_QUESTIONS : []),
      ...GOOGLE_QUESTIONS,
      ...(microsoft() ? MICROSOFT_QUESTIONS : []),
    ];
  };

  return (
    <section class="mx-auto w-full max-w-[608px] px-6 pb-20 pt-20 font-[Inter_Variable] text-sm leading-7 text-ink-muted sm:pb-28 sm:pt-24 sm:text-[15px]">
      <div class="mb-10 h-px w-12 bg-edge" aria-hidden="true" />
      <p class="mb-4 text-xs text-ink-extra-muted">
        <Switch fallback={t('signupTrust.kickerSecurity')}>
          <Match when={imap()}>{t('signupTrust.kickerImap')}</Match>
          <Match when={microsoft()}>{t('signupTrust.kickerMicrosoft')}</Match>
          <Match when={google()}>{t('signupTrust.kickerGoogle')}</Match>
        </Switch>
      </p>
      <h2
        tabindex="-1"
        class="mb-7 text-2xl font-medium leading-8 tracking-tight text-ink outline-none sm:text-[28px] sm:leading-9"
      >
        {google()
          ? t('signupTrust.titleGoogle')
          : t('signupTrust.titleSecurity')}
      </h2>
      <Show when={imap()}>
        <h3 class="mb-3 text-base font-medium text-ink">
          {t('signupTrust.imapHeading')}
        </h3>
        <div class="mb-12 space-y-5">
          <p>{t('signupTrust.imapMailOnly')}</p>
          <p>{t('signupTrust.imapServers')}</p>
        </div>
      </Show>
      <div class="space-y-5">
        <Show
          when={google()}
          fallback={
            <>
              <p>{t('signupTrust.securityStorage')}</p>
              <p>{t('signupTrust.securityEncryption')}</p>
              <p>{t('signupTrust.securityAudits')}</p>
            </>
          }
        >
          <p>{t('signupTrust.googleAccess')}</p>
          <p>{t('signupTrust.googleApproval')}</p>
          <p>{t('signupTrust.googleSignIn')}</p>
        </Show>
      </div>
      <Show when={microsoft()}>
        <h3 class="mb-3 mt-12 text-base font-medium text-ink">
          {t('signupTrust.microsoftHeading')}
        </h3>
        <div class="space-y-5">
          <p>{t('signupTrust.microsoftIdentity')}</p>
          <p>{t('signupTrust.microsoftConsent')}</p>
          <p>{t('signupTrust.microsoftPassword')}</p>
        </div>
      </Show>
      <h3 class="mb-3 mt-12 text-base font-medium text-ink">
        {t('signupTrust.faq')}
      </h3>
      <div class="border-t border-edge-muted">
        <For each={questions()}>
          {(question) => (
            <details class="group border-b border-edge-muted">
              <summary class="flex list-none items-start justify-between gap-5 rounded-sm py-5 text-sm font-medium leading-6 text-ink-muted hover:text-ink focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink [&::-webkit-details-marker]:hidden">
                {t(question.title)}
                <CaretDownIcon
                  class="mt-1 size-4 shrink-0 text-ink-extra-muted transition-transform group-open:rotate-180 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </summary>
              <p class="pb-6 pr-6 font-normal">
                <RichMessage message={t(question.answer)} tags={EVIDENCE} />
              </p>
            </details>
          )}
        </For>
      </div>
      <p class="mt-8 text-xs leading-6 text-ink-extra-muted">
        <RichMessage message={t('signupTrust.moreDetail')} tags={EVIDENCE} />
      </p>
      <Show when={props.legal}>
        <p class="mt-3 text-xs leading-6 text-ink-extra-muted">{props.legal}</p>
      </Show>
      <button
        type="button"
        class="mt-10 inline-flex items-center gap-2 rounded-sm py-2 text-sm text-ink-muted hover:text-ink focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
        onClick={(event) => {
          const scroller = event.currentTarget.closest(
            '[data-onboarding-scroll]'
          );
          scroller
            ?.querySelector<HTMLElement>('h1')
            ?.focus({ preventScroll: true });
          scroller?.scrollTo({
            top: 0,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)')
              .matches
              ? 'instant'
              : 'smooth',
          });
        }}
      >
        {t('signupTrust.backToSetup')}{' '}
        <ArrowUpIcon class="size-4" aria-hidden="true" />
      </button>
    </section>
  );
}
