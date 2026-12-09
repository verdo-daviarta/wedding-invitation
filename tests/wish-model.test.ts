import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  MAX_WISH_LENGTH,
  hasReadableText,
  sanitizeWishText,
  normalizeSubmittedText,
} from '../features/invitation/sections/08-wishes/wish-model.ts';

await test('wishes keep punctuation and emoji but remove scripts, tags, and symbols', () => {
  assert.equal(
    sanitizeWishText(
      '<script>alert(1)</script><b>Bahagia</b> 2026! ❤️ <>#$%',
      150,
    ),
    'Bahagia 2026! ❤️ ',
  );
  assert.equal(
    sanitizeWishText('Selamat ya, Intan & Verdo. Semoga langgeng (amin)!', 150),
    'Selamat ya, Intan & Verdo. Semoga langgeng (amin)!',
  );
  assert.equal(sanitizeWishText('Élodie 李 １２', 80), 'Élodie 李 12');
  assert.equal(sanitizeWishText("O'Brien-Sari", 80), "O'Brien-Sari");
  assert.equal(sanitizeWishText('👨‍👩‍👧 🙏🏽', 80), '👨‍👩‍👧 🙏🏽');
});

await test('formula-leading characters are removed', () => {
  assert.equal(
    sanitizeWishText('=HYPERLINK("x") +1 @a', 80),
    'HYPERLINK("x") 1 a',
  );
});

await test('message length is capped even when input bypasses the textarea', () => {
  assert.equal(sanitizeWishText('a'.repeat(200), MAX_WISH_LENGTH).length, 150);
});

await test('truncation never leaves half of an emoji', () => {
  const result = sanitizeWishText(`${'a'.repeat(149)}❤`, 150);
  assert.equal(result, `${'a'.repeat(149)}❤`);
  const cut = sanitizeWishText(`${'a'.repeat(149)}😀`, 150);
  assert.equal(cut, 'a'.repeat(149));
});

await test('submitted wishes normalize whitespace and require letters or numbers', () => {
  assert.equal(
    normalizeSubmittedText('  Selamat\t  menikah\n\n\nBahagia  '),
    'Selamat menikah\n\nBahagia',
  );
  const punctuationOnly = normalizeSubmittedText(
    sanitizeWishText('<script>bad</script> !!! ❤️', MAX_WISH_LENGTH),
  );
  assert.equal(punctuationOnly, '!!! ❤️');
  assert.equal(hasReadableText(punctuationOnly), false);
  assert.equal(hasReadableText('Selamat! ❤️'), true);
});
