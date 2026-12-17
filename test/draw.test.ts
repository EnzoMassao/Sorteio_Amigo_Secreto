import test from "node:test";
import assert from "node:assert/strict";
import { draw } from "../lib/draw.ts";
const people = [6,2,4,3,4,1,1].flatMap((n,f)=>Array.from({length:n},(_,i)=>({id:`${f}-${i}`,family_group:f<5?`F${f}`:null})));
test("500 sorteios válidos", () => {
  for (let k = 0; k < 500; k++) {
    const d = draw(people);
    assert.equal(d.length, 21);
    assert.equal(new Set(d.map(x=>x.r)).size, 21);
    for (const {g,r} of d) { assert.notEqual(g,r); if (g[0]<"5") assert.notEqual(g[0],r[0]); }
  }
});
test("uma só família ainda sorteia", () => {
  const d = draw(people.slice(0,6), 500);
  assert.ok(d.every(x=>x.g!==x.r));
});
