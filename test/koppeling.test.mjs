// Controleert of js/backend.js de databasefuncties aanroept met precies de
// namen en parameters uit supabase/schema.sql.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lees = p => readFileSync(new URL(p, import.meta.url), 'utf8');
test('aanroepen passen bij de databasefuncties', () => {
  const sql = {};
  for (const m of lees('../supabase/schema.sql').matchAll(/create or replace function public\.(\w+)\(([\s\S]*?)\)\s*returns/g)) {
    sql[m[1]] = [...m[2].matchAll(/\b(p_\w+)\b/g)].map(x => x[1]).sort();
  }
  const js = [...lees('../js/backend.js').matchAll(/rpc\('(\w+)',\s*\{([\s\S]*?)\}\)/g)];
  assert.equal(js.length, 10);
  for (const [, naam, args] of js) {
    assert.ok(sql[naam], `${naam} bestaat niet in schema.sql`);
    assert.deepEqual([...args.matchAll(/\b(p_\w+):/g)].map(x => x[1]).sort(), sql[naam], naam);
  }
});
