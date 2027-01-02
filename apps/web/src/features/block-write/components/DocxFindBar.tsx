import { formatLocale, t } from '@app/lib/i18n';
import { OfficeFindReplaceBar } from '@core/component/OfficeFindReplaceBar';
import { Button } from '@ui/components/Button';

export type DocxFindBarProps = {
  query: string;
  replacement: string;
  matchCase: boolean;
  wholeWord: boolean;
  /** Matches found, and the one being looked at (0-based). */
  count: number;
  current: number | undefined;
  /** More matches exist than were counted. */
  truncated: boolean;
  /** How many matches the last replace all changed. */
  replaced: number | undefined;
  /** The replace field is showing. */
  replacing: boolean;
  canEdit: boolean;
  /** Bumps when the search field should take focus. */
  focusRequest: number;
  onQuery: (query: string) => void;
  onReplacement: (replacement: string) => void;
  onToggleMatchCase: () => void;
  onToggleWholeWord: () => void;
  onToggleReplace: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onReplace: () => void;
  onReplaceAll: () => void;
  onClose: () => void;
};

/**
 * Find and replace over the pages: a search field with match count,
 * case and whole-word options, and an optional replace field.
 */
export function DocxFindBar(props: DocxFindBarProps) {
  const status = () => {
    if (props.replaced !== undefined && props.count === 0)
      return t('wordDoc.replaced', { count: props.replaced });
    if (!props.query) return '';
    if (!props.count) return t('wordDoc.noResults');
    const total = `${props.count.toLocaleString(formatLocale())}${props.truncated ? '+' : ''}`;
    return props.current === undefined
      ? total
      : t('wordDoc.position', { current: props.current + 1, total: total });
  };

  return (
    <OfficeFindReplaceBar
      query={props.query}
      onQueryChange={props.onQuery}
      replacement={props.replacement}
      onReplacementChange={props.onReplacement}
      status={status()}
      canNavigate={props.count > 0}
      onPrev={props.onPrevious}
      onNext={props.onNext}
      onClose={props.onClose}
      canEdit={props.canEdit}
      replacing={props.replacing}
      onToggleReplace={props.onToggleReplace}
      canReplace={props.current !== undefined}
      canReplaceAll={props.count > 0}
      onReplace={props.onReplace}
      onReplaceAll={props.onReplaceAll}
      focusTrigger={props.focusRequest}
      ariaLabel={t('wordDoc.findIn')}
      findPlaceholder={t('wordDoc.findIn')}
      findAriaLabel={t('wordDoc.findIn')}
      replacePlaceholder={t('wordDoc.replaceWith')}
      replaceAllButtonLabel={t('wordDoc.replaceAll')}
      closeLabel={t('wordDoc.close')}
      rootAttrs={{ 'data-docx-find': '' }}
      findInputAttrs={{ 'data-docx-find-query': '' }}
      statusAttrs={{ 'data-docx-find-status': '' }}
      replaceToggleAttrs={{ 'data-docx-find-replace-toggle': '' }}
      replaceInputAttrs={{ 'data-docx-find-replacement': '' }}
      replaceButtonAttrs={{ 'data-docx-replace': '' }}
      replaceAllButtonAttrs={{ 'data-docx-replace-all': '' }}
      options={
        <>
          <Button
            size="xs"
            variant="ghost"
            aria-pressed={props.matchCase}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => props.onToggleMatchCase()}
          >
            {t('wordDoc.matchCase')}
          </Button>
          <Button
            size="xs"
            variant="ghost"
            aria-pressed={props.wholeWord}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => props.onToggleWholeWord()}
          >
            {t('wordDoc.wholeWords')}
          </Button>
        </>
      }
    />
  );
}
