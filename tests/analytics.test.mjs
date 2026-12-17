import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';
import * as jsx from 'react/jsx-runtime';

const source = readFileSync(new URL('../lib/google-analytics.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
function library(extra = {}) {
  const context = vm.createContext({ exports: {}, ...extra });
  vm.runInContext(compiled, context);
  return context.exports;
}
const { GA_ID, CONSENT_KEY, CONSENT_MAX_AGE, readConsent, GA_BOOTSTRAP } = library();

test('consent fails closed for missing, corrupt, blocked, future and expired storage', () => {
  const now = Date.now();
  for (const value of [null, '{', '{}', 'true', JSON.stringify({ accepted: true, time: now + 1 }), JSON.stringify({ accepted: true, time: now - CONSENT_MAX_AGE })]) {
    assert.equal(readConsent({ getItem: () => value }, now), null);
  }
  assert.equal(readConsent({ getItem() { throw Error('blocked'); } }), null);
  for (const accepted of [false, true]) {
    assert.equal(readConsent({ getItem(key) { assert.equal(key, CONSENT_KEY); return JSON.stringify({ accepted, time: now }); } }, now), accepted);
  }
});

test('bootstrap initializes exactly once, queues consent before GA, and keeps advertising denied', () => {
  const page = {};
  const context = vm.createContext(page);
  page.window = page;
  vm.runInContext(GA_BOOTSTRAP, context);
  vm.runInContext(GA_BOOTSTRAP, context); // React remount or Strict Mode
  const commands = JSON.parse(JSON.stringify(page.dataLayer.map(args => Array.from(args))));
  assert.deepEqual(commands.map(args => args[0]), ['consent', 'consent', 'js', 'config']);
  assert.equal(commands[0][2].analytics_storage, 'denied');
  for (const name of ['ad_storage', 'ad_user_data', 'ad_personalization']) assert.equal(commands[0][2][name], 'denied');
  assert.deepEqual(commands[1], ['consent', 'update', { analytics_storage: 'granted' }]);
  assert.equal(commands[3][1], GA_ID);
  assert.equal(commands[3][2].allow_google_signals, false);
  assert.equal(commands[3][2].allow_ad_personalization_signals, false);
  // GA's config and Enhanced Measurement own pageviews; no competing manual events.
  assert.equal(commands.filter(args => args[0] === 'event').length, 0);
});

test('withdrawal clears only this GA property at host and parent scopes', () => {
  const writes = [];
  const document = { get cookie() { return '_ga=one; _ga_041DLEE65F=two; session=keep; _ga_OTHER=keep'; }, set cookie(value) { writes.push(value); } };
  library({ document, location: { hostname: 'www.khamsangtrek.in' } }).clearAnalyticsCookies();
  assert.equal(writes.length, 6);
  assert.ok(writes.every(value => value.includes('Max-Age=0')));
  assert.ok(writes.some(value => value.includes('domain=khamsangtrek.in')));
  assert.ok(writes.every(value => !value.includes('session') && !value.includes('OTHER')));
});

test('real consent component gates both scripts, persists choices and disables tracking on withdrawal', () => {
  const states = [], saved = new Map();
  let cursor = 0, reloads = 0, cleared = 0;
  const window = { addEventListener() {}, removeEventListener() {} };
  const localStorage = { getItem: key => saved.get(key) || null, setItem: (key, value) => saved.set(key, value) };
  const component = readFileSync(new URL('../components/AnalyticsConsent.tsx', import.meta.url), 'utf8');
  const js = ts.transpileModule(component, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS } }).outputText;
  const context = vm.createContext({ exports: {}, localStorage, window, location: { reload() { reloads++; } }, require(name) {
    if (name === 'react/jsx-runtime') return jsx;
    if (name === 'react') return {
      useState(initial) { const index = cursor++; if (!(index in states)) states[index] = initial; return [states[index], value => { states[index] = value; }]; },
      useSyncExternalStore(_subscribe, snapshot) { return snapshot(); },
    };
    if (name === 'next/script') return { default: 'google-script' };
    if (name === '@/lib/google-analytics') return { ...library(), clearAnalyticsCookies() { cleared++; } };
    throw Error(name);
  } });
  vm.runInContext(js, context);
  const render = () => { cursor = 0; return context.exports.default(); };
  const flatten = node => !node || typeof node !== 'object' ? [] : [node, ...[node.props?.children].flat(Infinity).flatMap(flatten)];
  const elements = () => flatten(render());
  assert.equal(elements().filter(node => node.type === 'google-script').length, 0);
  let nodes = elements();
  nodes.find(node => node.props.children === 'Decline analytics').props.onClick();
  assert.equal(readConsent(localStorage), false);
  assert.equal(elements().filter(node => node.type === 'google-script').length, 0);
  elements().find(node => node.props.children === 'Analytics settings').props.onClick();
  nodes = elements();
  nodes.find(node => node.props.children === 'Accept analytics').props.onClick();
  assert.equal(readConsent(localStorage), true);
  assert.equal(elements().filter(node => node.type === 'google-script').length, 2);
  elements().find(node => node.props.children === 'Analytics settings').props.onClick();
  elements().find(node => node.props.children === 'Decline analytics').props.onClick();
  assert.equal(window[`ga-disable-${GA_ID}`], true);
  assert.equal(readConsent(localStorage), false);
  assert.equal(cleared, 1);
  assert.equal(reloads, 1);
});
