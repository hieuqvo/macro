/**
 * The Review tab: Proofing (Spelling) and Comments (New Comment, Delete,
 * Previous, Next, Show Comments), as in PowerPoint.
 */

import { t } from '@app/lib/i18n';
import {
  PopoverItem,
  RibbonGroup,
  RibbonPopover,
  RibbonSplitButton,
  RibbonTextButton,
} from '@core/component/OfficeRibbon/controls';
import { fireAndForget } from '@core/util/fireAndForget';
import ArrowLeft from '@icon/system/regular/arrow-left.svg';
import ArrowRight from '@icon/system/regular/arrow-right.svg';
import ChatText from '@icon/system/regular/chat-text.svg';
import Chats from '@icon/system/regular/chats.svg';
import TextAUnderline from '@icon/system/regular/text-a-underline.svg';
import Trash from '@icon/system/regular/trash.svg';
import { Show } from 'solid-js';
import type { CommentsState } from '../../primitives/create-comments';
import { useRibbon } from './ribbon';

/** What the Review tab drives (Insert ▸ Comment uses it too). */
export interface ReviewEnv {
  comments: CommentsState;
  /** Opens the Spelling pane (F7). */
  spelling: () => void;
}

export function ReviewTab() {
  const env = useRibbon();
  const ro = env.readonly;
  return (
    <Show when={env.review}>
      {(review) => {
        const c = () => review().comments;
        const none = () => c().threads().length === 0;
        return (
          <>
            <RibbonGroup label={t('deck.proofing')}>
              <RibbonTextButton
                large
                aria-label={t('deck.spelling')}
                tooltip={t('deck.spellingF7')}
                disabled={ro()}
                data-testid="pptx-review-spelling"
                onClick={() => review().spelling()}
              >
                <TextAUnderline class="size-4" />
                {t('deck.spelling')}
              </RibbonTextButton>
            </RibbonGroup>
            <RibbonGroup label={t('deck.comments')}>
              <RibbonTextButton
                large
                aria-label={t('deck.newComment')}
                tooltip={t('deck.newCommentCtrlAltM')}
                disabled={ro()}
                data-testid="pptx-review-new-comment"
                onClick={() => c().newComment()}
              >
                <ChatText class="size-4" />
                {t('deck.newComment')}
              </RibbonTextButton>
              <RibbonPopover
                large
                label={t('deck.deleteLabel')}
                text={t('deck.deleteLabel')}
                icon={<Trash class="size-4" />}
                disabled={ro() || c().count() === 0}
                testId="pptx-review-delete"
              >
                {(close) => (
                  <div class="flex min-w-72 flex-col">
                    <PopoverItem
                      label={t('deck.deleteLabel')}
                      testId="pptx-review-delete-comment"
                      disabled={none()}
                      onClick={() => {
                        close();
                        fireAndForget(c().deleteCurrent(), 'pptx-editor');
                      }}
                    />
                    <PopoverItem
                      label={t('deck.deleteAllCommentsSlide')}
                      testId="pptx-review-delete-slide"
                      disabled={none()}
                      onClick={() => {
                        close();
                        fireAndForget(c().deleteAll('slide'), 'pptx-editor');
                      }}
                    />
                    <PopoverItem
                      label={t('deck.deleteAllCommentsPresentation')}
                      testId="pptx-review-delete-all"
                      onClick={() => {
                        close();
                        fireAndForget(
                          c().deleteAll('presentation'),
                          'pptx-editor'
                        );
                      }}
                    />
                  </div>
                )}
              </RibbonPopover>
              <RibbonTextButton
                large
                aria-label={t('deck.previous')}
                tooltip={t('deck.previousComment')}
                disabled={c().count() === 0}
                data-testid="pptx-review-previous"
                onClick={() => c().previous()}
              >
                <ArrowLeft class="size-4" />
                {t('deck.previous')}
              </RibbonTextButton>
              <RibbonTextButton
                large
                aria-label={t('deck.next')}
                tooltip={t('deck.nextComment')}
                disabled={c().count() === 0}
                data-testid="pptx-review-next"
                onClick={() => c().next()}
              >
                <ArrowRight class="size-4" />
                {t('deck.next')}
              </RibbonTextButton>
              <RibbonSplitButton
                label={t('deck.showComments')}
                icon={<Chats />}
                tooltip={t('deck.showTheCommentsPane')}
                pressed={c().paneOpen()}
                testId="pptx-review-show-comments"
                onClick={() => c().togglePane()}
                menuLabel={t('deck.showCommentsOptions')}
                menuTestId="pptx-review-show-menu"
              >
                {(close) => (
                  <div class="flex min-w-48 flex-col">
                    <PopoverItem
                      label={t('deck.commentsPane')}
                      checkbox
                      active={c().paneOpen()}
                      onClick={() => {
                        close();
                        c().togglePane();
                      }}
                    />
                    <PopoverItem
                      label={t('deck.showMarkup')}
                      testId="pptx-review-show-markup"
                      checkbox
                      active={c().markup()}
                      onClick={() => {
                        close();
                        c().setMarkup(!c().markup());
                      }}
                    />
                  </div>
                )}
              </RibbonSplitButton>
            </RibbonGroup>
          </>
        );
      }}
    </Show>
  );
}
