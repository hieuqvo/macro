import { setInterfaceLanguage } from '@app/lib/i18n';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { deckLabel, englishLabel, shapeLabel } from './deck-text';
import { preferredKeyTip } from './keytips';

describe('deck text in Vietnamese', () => {
  beforeEach(async () => {
    setInterfaceLanguage('vi');
    await vi.waitFor(() => expect(deckLabel('Justify')).toBe('Căn đều'));
  });
  afterEach(() => setInterfaceLanguage('en'));

  it('translates table labels, and the names inside a built label', () => {
    expect(deckLabel('Accent 1, Lighter 80%')).toBe('Màu nhấn 1, nhạt hơn 80%');
    expect(deckLabel('Accent color 2 Dark')).toBe('Màu nhấn 2 đậm');
    expect(deckLabel('Quarterly plan')).toBe('Quarterly plan');
    expect(shapeLabel('heart')).toBe('Trái tim');
    expect(shapeLabel('toString')).toBeUndefined();
  });

  it("keeps PowerPoint's KeyTips for translated commands", () => {
    expect(preferredKeyTip(englishLabel('Căn đều'))).toBe(
      preferredKeyTip('Justify')
    );
  });
});
