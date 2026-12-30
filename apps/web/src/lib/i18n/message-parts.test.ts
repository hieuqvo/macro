import { describe, expect, it } from 'vitest';
import { messageParts } from './message-parts';

describe('messageParts', () => {
  it('keeps the text around and between tagged words, in message order', () => {
    expect(messageParts('See <a>one</a> and <b>two</b>.')).toEqual([
      { text: 'See ' },
      { text: 'one', tag: 'a' },
      { text: ' and ' },
      { text: 'two', tag: 'b' },
      { text: '.' },
    ]);
  });

  it('leaves unmatched marks as text', () => {
    expect(messageParts('a <b> c')).toEqual([{ text: 'a <b> c' }]);
  });
});
