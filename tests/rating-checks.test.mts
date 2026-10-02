// Symptom checklists: every box points at a real item, and levels line up with the rating schedule.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CHECKLISTS, EVIDENCE } from '../src/data/rating-checks.ts';

describe('rating checklists', () => {
  for (const [slug, list] of Object.entries(CHECKLISTS)) {
    it(`${slug}: ids exist, levels ascend, every item is used`, () => {
      const ids = new Set(list.items.map((i) => i.id));
      assert.equal(ids.size, list.items.length, 'duplicate item id');
      const used = new Set(list.top ?? []);
      let prev = -1;
      for (const lv of list.levels) {
        assert.ok(lv.pct > prev, 'levels must go low to high');
        prev = lv.pct;
        assert.ok(lv.ways.length > 0);
        for (const w of lv.ways) for (const id of w) { assert.ok(ids.has(id), `unknown id ${id}`); used.add(id); }
      }
      if (list.bonus) used.add(list.bonus.id);
      for (const id of [...(list.top ?? []), ...(list.crisis ?? [])]) assert.ok(ids.has(id), `unknown id ${id}`);
      for (const id of ids) assert.ok(used.has(id), `item ${id} is never used`);
      assert.ok(EVIDENCE[slug]?.length, 'needs evidence tips');
    });
  }
});
