import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";
import { rank } from "../experiment/baseline";
import { trialRoot } from "./trial-root";
import { snapshot } from "../experiment/trial";

function candidates() {
  const result = snapshot(
    resolve(".venv/Scripts/python.exe"),
    trialRoot,
    "tests/demo.robot",
    "*** Test Cases ***\nExample\n    Login",
    2,
    1,
  );
  expect(result.items).toHaveLength(48);
  return result.items;
}

test("lokale rangschikking blijft begrensd en behoudt de kandidaatidentiteit", async () => {
  const items = candidates();
  expect(rank(" ", items)).toEqual([]);
  expect(rank("unknown", items)).toEqual([]);
  const many = rank("dictionary list", items);
  expect(many).toHaveLength(20);
  expect(many.every((item) => items.some((i) => i === item))).toBe(true);
  expect(rank("dictionary list", items.reverse())).toEqual(many);
});

test("vooraf gelabelde lokale vragen, inclusief de juiste bron", async () => {
  const items = candidates();
  const questions: [string, string, string | null, string | null][] =
    JSON.parse(readFileSync("vscode/tests/experiment/questions.json", "utf8"));
  expect(questions.length).toBeGreaterThanOrEqual(30);
  expect(new Set(questions.map((q) => q[1])).size).toBe(questions.length);
  const stats = {
    positive: 0,
    negative: 0,
    top1: 0,
    top3: 0,
    wrongFirst: 0,
    missed: 0,
    falsePositive: 0,
    empty: 0,
  };
  for (const [, query, name, path] of questions) {
    const matches = rank(query, items);
    if (!matches.length) stats.empty++;
    if (name === null) {
      stats.negative++;
      if (matches.length) stats.falsePositive++;
      continue;
    }
    stats.positive++;
    const expected = items.filter(
      (item) => item.name === name && item.path === path,
    );
    expect(expected).toHaveLength(1);
    const position = matches.indexOf(expected[0]);
    if (position === 0) stats.top1++;
    else if (matches.length) stats.wrongFirst++;
    else stats.missed++;
    if (position >= 0 && position < 3) stats.top3++;
  }
  const ms: number[] = [];
  for (let run = 0; run < 20; run++)
    for (const [, query] of questions) {
      const start = performance.now();
      rank(query, items);
      ms.push(performance.now() - start);
    }
  ms.sort((a, b) => a - b);
  const percentile = (p: number) => ms[Math.ceil(p * ms.length) - 1].toFixed(4);
  console.log(
    "LOCAL_BASELINE",
    JSON.stringify({
      ...stats,
      samples: ms.length,
      p50ms: percentile(0.5),
      p95ms: percentile(0.95),
    }),
  );
  expect(stats).toEqual({
    positive: 30,
    negative: 6,
    top1: 19,
    top3: 22,
    wrongFirst: 5,
    missed: 6,
    falsePositive: 3,
    empty: 9,
  });
});
