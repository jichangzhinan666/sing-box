import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fullConfigs, lookup, sha, type CoreResult } from '../src/lib/core-check.ts';
import { TEMPLATES } from '../src/data/templates.ts';

const log = JSON.parse(readFileSync(new URL('../src/data/core-check.json', import.meta.url), 'utf8')) as { results: Record<string, CoreResult[]> };

test('示例改过就不再算检查过', () => {
  for (const t of TEMPLATES) {
    const text = readFileSync(new URL(`../src/data/templates/${t.slug}.json`, import.meta.url), 'utf8');
    assert.equal(lookup(log.results.templates!, text), 'ok', t.slug);
    assert.equal(lookup(log.results.templates!, text.replaceAll('\n', '\r\n')), 'ok', '换行符不同不算改动');
    assert.equal(lookup(log.results.templates!, `${text} `), 'none', t.slug);
  }
});

test('没通过和只支持 Linux 的不算通过', () => {
  const item = { id: 'x', sha256: sha('{}'), ok: false, exit: 1, output: [] };
  assert.equal(lookup([item], '{}'), 'none');
  assert.equal(lookup([{ ...item, linuxOnly: true }], '{}'), 'linux');
});

test('只取完整 JSON，跳过片段、旧写法和其他语言', () => {
  assert.deepEqual(fullConfigs('```json\n{"a":1}\n```\n\n```json fragment\n{"b":1}\n```\n\n```json old\n{"c":1}\n```\n\n```sh\nls\n```\n'), ['{"a":1}\n']);
});
