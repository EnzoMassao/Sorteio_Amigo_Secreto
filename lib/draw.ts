import { randomInt } from "node:crypto";
export type P = { id: string; family_group: string | null };
/** Sorteia sem ninguém tirar a si mesmo, minimizando pares da mesma família. */
export function draw(people: P[], tries = 20000) {
  if (people.length < 2) throw new Error("São necessários ao menos 2 participantes");
  let best: P[] = [], score = Infinity;
  for (let t = 0; t < tries && score > 0; t++) {
    const r = [...people];
    for (let i = r.length - 1; i > 0; i--) { const j = randomInt(i + 1); [r[i], r[j]] = [r[j], r[i]]; }
    if (r.some((p, i) => p.id === people[i].id)) continue;
    const s = r.filter((p, i) => p.family_group && p.family_group === people[i].family_group).length;
    if (s < score) { best = r; score = s; }
  }
  if (!best.length) throw new Error("Falha no sorteio, tente novamente");
  return people.map((p, i) => ({ g: p.id, r: best[i].id }));
}
