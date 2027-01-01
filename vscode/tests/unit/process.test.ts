import { expect, test } from "vitest";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { CoreProcess } from "../../src/process";
import * as manifest from "../../../dist/runtime.json";
const python = resolve(__dirname, "../../../dist/runtime/python.exe");
const root = resolve(__dirname, "../../../examples/demo");
const query = { root, excluded: [], method: "review" };
test("versie, time-out en invoergrens", async () => {
  await expect(new CoreProcess(python, "verkeerd").ready).rejects.toThrow(
    "kernversie",
  );
  await expect(
    new CoreProcess(python, manifest.version, 1).ready,
  ).rejects.toThrow("Time-out");
  const core = new CoreProcess(python, manifest.version);
  await core.ready;
  expect(() => core.request({ data: "x".repeat(16 * 1024 * 1024) }, 1)).toThrow(
    "invoer",
  );
});
test("twee mappen, bufferdelta, schijf, uitval, herstart en opruiming", async () => {
  const first = new CoreProcess(python, manifest.version);
  const second = new CoreProcess(python, manifest.version);
  const file = "tests/demo.robot";
  const buffers = {
    [file]: "*** Settings ***\nResource    ../resources/auth.resource\n",
  };
  try {
    await Promise.all([first.ready, second.ready]);
    expect(await first.request({ ...query, buffers }, 1)).toMatchObject({
      items: [
        { file: "resources/session.resource", line: 1 },
        { file, line: 1 },
      ],
    });
    expect(await first.request(query, 1)).toMatchObject({
      items: [
        { file: "resources/session.resource", line: 1 },
        { file, line: 1 },
      ],
    });
    const other = resolve(root, "resources");
    expect(await second.request({ ...query, root: other }, 1)).toMatchObject({
      items: [{ file: "session.resource", line: 1 }],
    });
    expect(
      await first.request({ ...query, buffers: { [file]: null } }, 2),
    ).toMatchObject({ items: [] });
    const cli = JSON.parse(
      execFileSync(
        python,
        [
          "-I",
          "-m",
          "robotclaude.cli",
          "check",
          "imports",
          root,
          "--format",
          "json",
        ],
        { encoding: "utf8" },
      ),
    );
    expect(cli).toMatchObject({ complete: true, findings: [] });
    const invalid = first.request(
      { method: "catalog", target: "dist/a.robot" },
      3,
    );
    const next = first.request(query, 3);
    expect(await invalid).toMatchObject({
      items: [],
      errors: [{ code: "target" }],
    });
    expect(await next).toMatchObject({ items: [] });
    await expect(first.request({ method: "invalid" }, 3)).rejects.toThrow(
      "gestopt",
    );
    const fresh = new CoreProcess(python, manifest.version);
    try {
      await fresh.ready;
      expect(await fresh.request({ ...query, buffers }, 4)).toMatchObject({
        items: [
          { file: "resources/session.resource", line: 1 },
          { file, line: 1 },
        ],
      });
    } finally {
      fresh.dispose();
    }
    expect(() => fresh.request(query, 5)).toThrow("afgesloten");
  } finally {
    first.dispose();
    second.dispose();
  }
});
test("binaire conversie en graaf via de beheerde JSONL-kern", async () => {
  const core = new CoreProcess(python, manifest.version);
  const target = "tests/demo.robot";
  try {
    await core.ready;
    const data = execFileSync(
      python,
      ["-I", "-m", "robotclaude.cli", "convert", target],
      { cwd: root },
    );
    expect(
      await core.request({ ...query, method: "convert", target }, 1),
    ).toMatchObject({ data: data.toString("base64"), errors: [] });
    const graph = { ...query, method: "graph" };
    expect(
      await core.request(
        { ...graph, direction: "impact", starts: ["../escape.robot"] },
        2,
      ),
    ).toMatchObject({ stamp: "", edges: [] });
    expect(
      await core.request(
        {
          ...graph,
          direction: "dependencies",
          starts: [target],
          level: "keywords",
          depth: 2,
          format: "mmd",
        },
        3,
      ),
    ).toMatchObject({
      suites: 1,
      markdown: expect.stringMatching(/^%% RobotClaude /),
    });
    const request = core.request(
      { ...graph, buffers: { [target]: "*** Settings ***\n" } },
      4,
    );
    core.dispose();
    await expect(request).rejects.toThrow("afgesloten");
  } finally {
    core.dispose();
  }
});
