import { test, expect } from "vitest";
import { Catalog, allowed, local } from "../../src/catalog";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { tmpdir } from "node:os";
const body = (s: string) => "*** Keywords ***\n" + s + "\n    No Operation";
test("nieuwste buffer wint, ook bij omgekeerde volgorde", async () => {
  let resolve!: (v: string) => void;
  let count = 0;
  const index = new Catalog(async () =>
    ++count === 1 ? new Promise<string>((r) => (resolve = r)) : body("New"),
  );
  const slow = index.update("auth.resource");
  await index.update("auth.resource");
  resolve(body("Old"));
  await slow;
  expect(index.query("a.robot", "", "", true).items.map((i) => i.name)).toEqual(
    ["New"],
  );
});
test("mapgrens en wijziging per project", async () => {
  const dir = await fs.mkdtemp(path.join(tmpdir(), "catalog-"));
  try {
    for (const file of [
      "../a",
      "dist/a",
      ".venv/a",
      "node_modules/x",
      ".tools/y",
      ".git/z",
    ])
      expect(allowed(file)).toBe(false);
    const maps = [];
    for (const folder of ["a", "b"]) {
      const root = path.join(dir, folder);
      await fs.mkdir(root);
      const index = new Catalog(async (file) =>
        fs.readFile(await local(root, file), "utf8"),
      );
      maps.push(index);
      for (const file of ["x.resource", "y.resource"]) {
        if (file.startsWith("x"))
          await fs.writeFile(path.join(root, file), body(folder));
        else {
          await fs.rename(path.join(root, "x.resource"), path.join(root, file));
          await index.update("x.resource");
        }
        await index.update(file);
        expect(
          index.query("t.robot", "", "", true).items.map((i) => i.path),
        ).toEqual([file]);
      }
    }
    await fs.symlink(
      path.join(dir, "b"),
      path.join(dir, "a", "external"),
      "junction",
    );
    await expect(
      local(path.join(dir, "a"), "external/y.resource"),
    ).rejects.toThrow();
    for (const [i, folder] of ["a", "b"].entries()) {
      expect(maps[i].query("t.robot", "", "", true).items[0].name).toBe(folder);
      await fs.unlink(path.join(dir, folder, "y.resource"));
      await maps[i].update("y.resource");
      expect(maps[i].query("t.robot", "", "", true).items).toEqual([]);
    }
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
test("koude opbouw en warme prefix zonder nieuwe reads", async () => {
  for (const n of [100, 1000]) {
    const cold: number[] = [],
      warm: number[] = [];
    let reads = 0;
    for (let i = 0; i < 20; i++) {
      const start = performance.now();
      const index = new Catalog(async (file) => {
        reads++;
        return body("Keyword " + file);
      });
      await Promise.all(
        Array.from({ length: n }, (_, j) => index.update(j + ".resource")),
      );
      index.query("x.robot", "", "Keyword 9", true);
      cold.push(performance.now() - start);
      for (let j = 0; j < 5; j++) {
        const t = performance.now();
        index.query("x.robot", "", "Keyword 9", true);
        warm.push(performance.now() - t);
      }
    }
    expect(reads).toBe(20 * n);
    console.log(
      "BENCH",
      n,
      [cold, warm].map((a) => {
        a.sort((x, y) => x - y);
        return [a[a.length / 2 - 1], a[a.length * 0.95 - 1]];
      }),
    );
  }
});
