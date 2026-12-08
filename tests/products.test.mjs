import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../lib/products.ts', import.meta.url), 'utf8');
test('catálogo do backend contém os três produtos e valores definidos', () => {
  for (const id of ['aurora', 'silvestre', 'inesperado']) assert.match(source, new RegExp(`${id}:`));
  for (const price of ['89.9', '119.9', '149.9']) assert.ok(source.includes(price));
});
