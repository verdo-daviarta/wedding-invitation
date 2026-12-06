import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  MAX_WISH_LENGTH,
  sanitizeAlphanumeric,
  normalizeSubmittedText,
} from '../features/invitation/sections/08-wishes/wish-model.ts';

await test('wishes accept Unicode names and numbers but remove scripts, tags, and symbols', () => {
  assert.equal(
    sanitizeAlphanumeric(
      '<script>alert(1)</script><b>Bahagia</b> 2026! ❤️',
      150,
    ),
    'Bahagia 2026 ',
  );
  assert.equal(sanitizeAlphanumeric('Élodie 李 １２', 80), 'Élodie 李 12');
});

await test('message length is capped even when input bypasses the textarea', () => {
  assert.equal(
    sanitizeAlphanumeric('a'.repeat(200), MAX_WISH_LENGTH).length,
    150,
  );
});

await test('submitted wishes normalize whitespace and strip non-text input', () => {
  assert.equal(
    normalizeSubmittedText('  Selamat\t  menikah\n\n\nBahagia  '),
    'Selamat menikah\n\nBahagia',
  );
  assert.equal(
    normalizeSubmittedText(
      sanitizeAlphanumeric('<script>bad</script> !!!', MAX_WISH_LENGTH),
    ),
    '',
  );
});
