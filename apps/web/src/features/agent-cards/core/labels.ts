import { t } from '@app/lib/i18n';
import type { NamedSubType } from '@entity';
import type { CardItemType } from './types';

const DOCUMENT_KINDS: Record<string, string> = {
  get md() {
    return t('agentCards.document');
  },
  get txt() {
    return t('agentCards.document');
  },
  get spreadsheet() {
    return t('agentCards.spreadsheet');
  },
  get csv() {
    return t('agentCards.spreadsheet');
  },
  get xlsx() {
    return t('agentCards.spreadsheet');
  },
  pdf: 'PDF',
  get docx() {
    return t('agentCards.wordDocument');
  },
  get doc() {
    return t('agentCards.wordDocument');
  },
  get pptx() {
    return t('agentCards.presentation');
  },
  get canvas() {
    return t('agentCards.canvas');
  },
  get psd() {
    return t('agentCards.photoshop');
  },
  get fig() {
    return t('agentCards.figma');
  },
  get png() {
    return t('agentCards.image');
  },
  get jpg() {
    return t('agentCards.image');
  },
  get jpeg() {
    return t('agentCards.image');
  },
  get gif() {
    return t('agentCards.image');
  },
  get webp() {
    return t('agentCards.image');
  },
  get svg() {
    return t('agentCards.image');
  },
  get mp4() {
    return t('agentCards.video');
  },
  get mov() {
    return t('agentCards.video');
  },
  get webm() {
    return t('agentCards.video');
  },
};

/** What kind of document a file type is, as a reader would name it. */
export function documentKind(fileType: string | null | undefined): string {
  return (
    (fileType && DOCUMENT_KINDS[fileType.toLowerCase()]) ||
    t('agentCards.document')
  );
}

// The app calls a `project` a folder and an `initiative` a project.
const ITEM_KINDS: Record<Exclude<CardItemType, 'document'>, string> = {
  get database() {
    return t('agentCards.database');
  },
  get email_thread() {
    return t('agentCards.email');
  },
  get calendar_event() {
    return t('agentCards.event');
  },
  get project() {
    return t('agentCards.folder');
  },
  get channel() {
    return t('agentCards.channel');
  },
  get routine() {
    return t('agentCards.routine');
  },
  get form() {
    return t('agentCards.form');
  },
  get initiative() {
    return t('agentCards.project');
  },
};

// A document with a subtype is that thing, whatever its file type.
const SUB_TYPE_KINDS: Record<NamedSubType, string> = {
  get task() {
    return t('agentCards.task');
  },
  get snippet() {
    return t('agentCards.snippet');
  },
  get skill() {
    return t('agentCards.skill');
  },
};

/** What is known of an item beyond its type, from the agent or the item. */
export type ItemKindDetail = {
  /** A document's file type: `md`, `pdf`, `canvas`. */
  fileType?: string | null;
  /** A document's subtype: a task, snippet or skill. */
  subType?: NamedSubType | null;
  /** A channel's type: a DM reads as one. */
  channelType?: string | null;
};

/** What kind of item a card shows, as a reader would name it. */
export function itemKind(
  type: CardItemType,
  detail: ItemKindDetail = {}
): string {
  if (type === 'document') {
    return detail.subType
      ? SUB_TYPE_KINDS[detail.subType]
      : documentKind(detail.fileType);
  }
  if (type === 'channel' && isDirectMessage(detail.channelType)) {
    return t('agentCards.directMessage');
  }
  return ITEM_KINDS[type];
}

function isDirectMessage(channelType: string | null | undefined): boolean {
  return channelType === 'directMessage' || channelType === 'direct_message';
}
