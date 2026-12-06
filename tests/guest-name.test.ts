import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import test from 'node:test';
import {
  resolveGuest,
  resolveInvitation,
} from '../features/cover/guest-name.ts';

const first = 'a'.repeat(32);
const second = 'b'.repeat(32);
const config = JSON.stringify({ [first]: 'Tamu A', [second]: 'Tamu B' });
const shortFirst = Buffer.from(first, 'hex').toString('base64url');
const shortSecond = Buffer.from(second, 'hex').toString('base64url');

await test('the name follows the exact invitation link', () => {
  assert.equal(resolveGuest(first, config)?.name, 'Tamu A');
  assert.equal(resolveGuest(second, config)?.name, 'Tamu B');
  assert.equal(resolveGuest(shortFirst, config)?.name, 'Tamu A');
  assert.equal(resolveGuest(shortSecond, config)?.name, 'Tamu B');
});

await test('padded and noncanonical short codes are rejected', () => {
  const alias = `${shortFirst.slice(0, -1)}h`;
  assert.equal(Buffer.from(alias, 'base64url').toString('hex'), first);
  assert.equal(resolveGuest(alias, config), undefined);
  assert.equal(resolveGuest(`${shortFirst}==`, config), undefined);
});

await test('absent, unknown, or ambiguous codes do not identify a guest', () => {
  for (const code of [undefined, 'c'.repeat(32), [first, second], 'Tamu A']) {
    assert.equal(resolveGuest(code, config), undefined);
  }
});

await test('missing or malformed server configuration does not identify a guest', () => {
  for (const value of [
    undefined,
    '{',
    'null',
    JSON.stringify({ [first]: 1 }),
  ]) {
    assert.equal(resolveGuest(first, value), undefined);
  }
});

await test('a shared code grants general access without identifying a guest', () => {
  const sharedCode = Buffer.from('c'.repeat(32), 'hex').toString('base64url');
  assert.deepEqual(resolveInvitation(sharedCode, config, sharedCode), {
    kind: 'general',
    code: sharedCode,
  });
  for (const code of [undefined, '', 'wrong', [sharedCode, shortFirst]]) {
    assert.equal(resolveInvitation(code, config, sharedCode), undefined);
  }
  assert.equal(resolveInvitation('wrong', config, 'wrong'), undefined);
});

await test('a personal code retains its category and RSVP identity', () => {
  const guests = JSON.stringify({
    [first]: { name: 'Tamu A', rsvpMetadataId: 23 },
  });
  assert.deepEqual(resolveInvitation(shortFirst, guests, shortFirst), {
    kind: 'personal',
    code: shortFirst,
    name: 'Tamu A',
    rsvpMetadataId: 23,
  });
});
