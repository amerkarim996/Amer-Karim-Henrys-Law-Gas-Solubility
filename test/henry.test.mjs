import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const H = require('../lib.js');
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('a constant of 0.034 at one atmosphere gives that concentration', () => {
  const r = H.solubility(0.034, 1);
  near(r.concentration, 0.034);
});

test('doubling the pressure doubles the dissolved gas', () => {
  const one = H.solubility(0.034, 1);
  const two = H.solubility(0.034, 2);
  near(two.concentration / one.concentration, 2);
});

test('the mass in a litre follows from the concentration and the molar mass', () => {
  const r = H.solubility(0.034, 1, 1, 32);
  near(r.moles, 0.034);
  near(r.mass, 1.088);
});

test('the constant comes back out of a measurement', () => {
  const r = H.constantFrom(0.068, 2);
  near(r.kH, 0.034);
});

test('two readings give the same constant and a zero spread', () => {
  const r = H.constantFromTwo(0.034, 1, 0.068, 2);
  near(r.k1, 0.034);
  near(r.k2, 0.034);
  near(r.mean, 0.034);
  near(r.spread, 0);
  near(r.relativeSpread, 0);
});

test('two readings that disagree report how far apart they are', () => {
  const r = H.constantFromTwo(0.03, 1, 0.08, 2);
  near(r.k1, 0.03);
  near(r.k2, 0.04);
  near(r.mean, 0.035);
  near(r.spread, 0.01);
  near(r.relativeSpread, 0.01 / 0.035 * 100);
});

test('the pressure a target concentration needs', () => {
  const r = H.pressureFor(0.034, 0.085);
  near(r.pressure, 2.5);
});

test('the pressure found for a target gives that target back', () => {
  const p = H.pressureFor(0.034, 0.085).pressure;
  near(H.solubility(0.034, p).concentration, 0.085);
});

test('a zero pressure dissolves nothing but is not refused', () => {
  near(H.solubility(0.034, 0).concentration, 0);
});

test('the refusals carry their Arabic messages', () => {
  assert.throws(() => H.solubility(0, 1), /ثابت هنري لازم يكون أكبر من صفر/);
  assert.throws(() => H.solubility(0.034, -1), /الضغط الجزئي لازم يكون موجب أو صفر/);
  assert.throws(() => H.solubility(0.034, 1, 0, 32), /الحجم لازم يكون أكبر من صفر/);
  assert.throws(() => H.solubility(0.034, 1, 1, 0), /الكتلة المولية لازم يكون أكبر من صفر/);
  assert.throws(() => H.constantFrom(0.034, 0), /الضغط الجزئي لازم يكون أكبر من صفر/);
  assert.throws(() => H.constantFromTwo(0.034, 1, 0.068, 1), /الضغطين لازم يكونوا مختلفين/);
  assert.throws(() => H.pressureFor(0, 0.1), /ثابت هنري لازم يكون أكبر من صفر/);
  assert.throws(() => H.solubility('x', 1), /قيمة غير صالحة/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Henry.solubility, 'function');
  near(sandbox.Henry.solubility(0.034, 2).concentration, 0.068);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not multiply the constant itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Henry\.solubility/);
  assert.match(page, /Henry\.constantFromTwo/);
  assert.match(page, /Henry\.pressureFor/);
  assert.doesNotMatch(page, /kH\s*\*\s*p/);
});
