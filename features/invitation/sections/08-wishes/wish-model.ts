export type Wish = {
  id: string;
  name: string;
  message: string;
  submittedAt: string;
};

export const MAX_NAME_LENGTH = 80;
export const MAX_WISH_LENGTH = 150;

export const sanitizeAlphanumeric = (value: string, maxLength: number) =>
  value
    .normalize('NFKC')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .slice(0, maxLength);

export const normalizeSubmittedText = (value: string) =>
  value
    .trim()
    .replace(/[\t ]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n');
