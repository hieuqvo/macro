import { t } from '@app/lib/i18n';
import ArrowUpRight from '@icon/system/regular/arrow-up-right.svg';
import Circle from '@icon/system/regular/circle.svg';
import Cursor from '@icon/system/regular/cursor.svg';
import Eraser from '@icon/system/regular/eraser.svg';
import Hand from '@icon/system/regular/hand.svg';
import LineSegment from '@icon/system/regular/line-segment.svg';
import Pencil from '@icon/system/regular/pencil-simple.svg';
import Rectangle from '@icon/system/regular/rectangle.svg';
import Text from '@icon/system/regular/text-t.svg';
import type { Component } from 'solid-js';
import { ElbowConnectorIcon } from '../../components/connector-style-icon';
import type { CanvasTool } from '../../primitives/create-canvas-state';

type CanvasToolDescription = {
  label: string;
  icon: Component<{ class?: string }>;
  /** The key that picks the tool, for the tools that have one. */
  key?: string;
};

/**
 * How each tool is named and drawn. A view lists the tools it offers, in its
 * own order; this only describes them.
 */
export const CANVAS_TOOLS = {
  select: {
    get label() {
      return t('canvas.select');
    },
    icon: Cursor,
    key: 'v',
  },
  pan: {
    get label() {
      return t('canvas.hand');
    },
    icon: Hand,
    key: 'h',
  },
  rectangle: {
    get label() {
      return t('canvas.rectangle');
    },
    icon: Rectangle,
    key: 'r',
  },
  ellipse: {
    get label() {
      return t('canvas.ellipse');
    },
    icon: Circle,
    key: 'o',
  },
  arrow: {
    get label() {
      return t('canvas.arrow');
    },
    icon: ArrowUpRight,
    key: 'a',
  },
  line: {
    get label() {
      return t('canvas.line');
    },
    icon: LineSegment,
    key: 'l',
  },
  connector: {
    get label() {
      return t('canvas.connector');
    },
    icon: ElbowConnectorIcon,
  },
  pencil: {
    get label() {
      return t('canvas.pencil');
    },
    icon: Pencil,
    key: 'p',
  },
  eraser: {
    get label() {
      return t('canvas.eraser');
    },
    icon: Eraser,
    key: 'e',
  },
  text: {
    get label() {
      return t('canvas.text');
    },
    icon: Text,
    key: 't',
  },
} satisfies Record<CanvasTool, CanvasToolDescription>;
