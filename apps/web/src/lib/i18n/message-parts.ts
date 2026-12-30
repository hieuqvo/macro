export type MessagePart = { text: string; tag?: string };

/**
 * Splits a translated message at its `<tag>…</tag>` marks, so a link or an
 * emphasized word can sit wherever each language's sentence puts it.
 */
export function messageParts(message: string): MessagePart[] {
  const parts: MessagePart[] = [];
  let end = 0;
  for (const match of message.matchAll(/<(\w+)>(.*?)<\/\1>/gs)) {
    if (match.index > end)
      parts.push({ text: message.slice(end, match.index) });
    parts.push({ text: match[2], tag: match[1] });
    end = match.index + match[0].length;
  }
  if (end < message.length) parts.push({ text: message.slice(end) });
  return parts;
}
