import { expect, test, vi } from "vitest";
import { readFile } from "node:fs/promises";
import { libraries } from "../../src/library";

const entry = { name: "Collections", libdoc: "Collections.json" };
const doc = {
  name: entry.name,
  type: "LIBRARY",
  specversion: 4,
  inits: [],
  keywords: [{ name: "Append To List", tags: [] }],
};

test("lokale Collections-fixture met importnaam en revisie", async () => {
  const result = await libraries(
    [entry],
    (file) => readFile("examples/demo/" + file, "utf8"),
    23,
  );
  expect(result.reasons).toEqual([]);
  expect(result.sources[0]).toMatchObject({
    path: "Collections",
    kind: "Library",
    revision: 23,
  });
  expect(result.sources[0].keywords).toContainEqual({
    name: "Append To List",
    line: -1,
  });
});

test.each([
  "/outside.json",
  "../outside.json",
  "a/../outside.json",
  ".. \\x.json",
  "C:\\x.json",
  "https://site/x.json",
  "\\\\server\\x.json",
  "x.py",
  "file:outside.json",
  "",
])("weigert %s vóór lezen", async (libdoc) => {
  const read = vi.fn();
  expect(
    (await libraries([{ ...entry, libdoc }], read, 1)).reasons,
  ).toHaveLength(1);
  expect(read).not.toHaveBeenCalled();
});

test("geen keuze bij dubbele identiteit of ongeldige config", async () => {
  const read = vi.fn();
  for (const config of [
    null,
    {},
    [null],
    [{ name: "Bad  Name" }],
    [entry, { ...entry, name: "collections" }],
  ]) {
    expect((await libraries(config, read, 1)).reasons.length).toBeGreaterThan(
      0,
    );
  }
  expect(read).not.toHaveBeenCalled();
});

test.each([
  "{",
  {},
  { ...doc, name: "Other" },
  { ...doc, specversion: 3 },
  { ...doc, inits: undefined },
  { ...doc, inits: [{ args: [{ required: true }] }] },
  { ...doc, inits: [{ args: [{}] }] },
  { ...doc, keywords: [{ name: 42 }] },
  { ...doc, keywords: undefined },
  null,
])("isoleert foutieve bron %j", async (bad) => {
  const result = await libraries(
    [entry, { name: "Other", libdoc: "other.json" }],
    async (file) => {
      if (file === "other.json")
        return JSON.stringify({ ...doc, name: "Other" });
      if (bad === null) throw Error("EACCESS");
      return typeof bad === "string" ? bad : JSON.stringify(bad);
    },
    0,
  );
  expect(result.sources.map((s) => s.path)).toEqual(["Other"]);
  expect(result.reasons).toHaveLength(1);
  expect(result.reasons[0]).toContain(entry.name);
});

test("optionele constructor, statische publieke namen en nulgebaseerde regels", async () => {
  const data = {
    ...doc,
    inits: [{ args: [{ required: false }] }],
    keywords: [
      { name: "Open", tags: [], lineno: 13 },
      { name: "Hide", tags: ["robot:private"] },
      { name: "Hidden", private: true, tags: [] },
      { name: "Embedded ${value}", tags: [] },
      { name: "Two  cells", tags: [] },
      { name: "New\nline", tags: [] },
    ],
  };
  const result = await libraries([entry], async () => JSON.stringify(data), 1);
  expect(result.sources[0].keywords).toEqual([{ name: "Open", line: 12 }]);
});
