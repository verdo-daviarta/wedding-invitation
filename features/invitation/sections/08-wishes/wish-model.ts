export type Wish = {
  id: string;
  name: string;
  message: string;
  submittedAt: string;
};

export const MAX_NAME_LENGTH = 80;
export const MAX_WISH_LENGTH = 150;

// Letters, numbers, whitespace, common punctuation, and emoji (including
// ZWJ sequences and skin tones; \p{M} covers variation selectors/keycaps).
// `= + @` stay excluded so a cell never starts like a spreadsheet formula.
// The ZWJ is built from its code point: oxfmt turns a ‍ escape into an
// invisible literal character that is easy to delete by accident.
const zeroWidthJoiner = String.fromCodePoint(0x200d);
const disallowedCharacters = new RegExp(
  String.raw`[^\p{L}\p{M}\p{N}\s.,!?'"()\-:;&/\p{Extended_Pictographic}\p{Emoji_Modifier}${zeroWidthJoiner}]`,
  'gu',
);

export const sanitizeWishText = (value: string, maxLength: number) =>
  value
    .normalize('NFKC')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(disallowedCharacters, '')
    .slice(0, maxLength)
    // Never leave half of an emoji surrogate pair after truncation.
    .replace(/[\uD800-\uDBFF]$/, '');

/** Punctuation or emoji alone does not count as a wish or a name. */
export const hasReadableText = (value: string) => /[\p{L}\p{N}]/u.test(value);

export const normalizeSubmittedText = (value: string) =>
  value
    .trim()
    .replace(/[\t ]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n');
