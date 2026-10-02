// Secondary conditions map: every link joins two real conditions, once, and every page link has a page.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { DEFAULT_NODE, LINKS, MAP_NODES, NODE_NOTES, NODES } from '../src/data/secondary-links.ts';

describe('secondary conditions map', () => {
  const ids = new Set(NODES.map((n) => n.id));

  it('node ids are unique', () => assert.equal(ids.size, NODES.length));

  it('every link joins two known conditions, once, and never to itself', () => {
    const seen = new Set<string>();
    for (const l of LINKS) {
      assert.ok(ids.has(l.from), `unknown condition: ${l.from}`);
      assert.ok(ids.has(l.to), `unknown condition: ${l.to}`);
      assert.notEqual(l.from, l.to);
      const key = `${l.from}>${l.to}`;
      assert.ok(!seen.has(key), `duplicate link: ${key}`);
      seen.add(key);
    }
  });

  it('every condition page it links to exists', () => {
    const criteria = readFileSync(new URL('../src/data/rating-criteria.ts', import.meta.url), 'utf8');
    for (const n of NODES) if (n.page) assert.match(criteria, new RegExp(`slug: '${n.page}'`), `no /conditions page for ${n.page}`);
  });

  it('the default and every note point at a condition on the map', () => {
    const onMap = new Set(MAP_NODES.map((n) => n.id));
    assert.ok(onMap.has(DEFAULT_NODE));
    for (const id of Object.keys(NODE_NOTES)) assert.ok(onMap.has(id), `note for ${id}, which isn't on the map`);
  });
});
