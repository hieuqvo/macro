import { messageParts } from '@app/lib/i18n/message-parts';
import { For, type JSX } from 'solid-js';

/**
 * A translated sentence with elements inside it: `<terms>…</terms>` in the
 * message renders through `tags.terms`.
 */
export function RichMessage<Tag extends string>(props: {
  message: string;
  tags: Record<Tag, (text: string) => JSX.Element>;
}) {
  const render = (tag: string | undefined, text: string) =>
    tag !== undefined && tag in props.tags
      ? props.tags[tag as Tag](text)
      : text;
  return (
    <For each={messageParts(props.message)}>
      {(part) => render(part.tag, part.text)}
    </For>
  );
}
