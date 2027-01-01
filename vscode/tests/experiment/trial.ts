import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { rank } from "./baseline";
import type { Candidate, Edit } from "../../src/contracts";

export type Snapshot = {
  target: string;
  version: number;
  text: string;
  line: number;
  items: (Candidate & { edit: Edit })[];
  call?: { start: number; end: number; name: string };
  stamp: string;
};

// Use the installed wheel in these isolated tests, never a workspace interpreter.
export function snapshot(
  python: string,
  root: string,
  target: string,
  text: string,
  line: number,
  version: number,
  buffers: Record<string, string> = {},
): Snapshot {
  const req = {
    protocol: 1,
    id: 1,
    revision: version,
    excluded: [],
    root,
    method: "trial",
    target,
    line,
    buffers: { ...buffers, [target]: text },
    libraries: [{ name: "Collections", libdoc: "Collections.json" }],
  };
  const output = execFileSync(
    python,
    ["-I", "-B", "-m", "robotclaude.server"],
    {
      input: JSON.stringify(req) + "\n",
      encoding: "utf8",
      windowsHide: true,
      timeout: 10000,
    },
  );
  const { result } = JSON.parse(output.split("\n")[1]);
  return {
    target,
    text,
    line,
    version,
    items: result.items,
    call: result.call,
    stamp: result.stamp,
  };
}
export type Request = {
  provider: string;
  model: string;
  question: string;
  keywords: { id: string; name: string }[];
};
export type Trial = {
  enabled: () => boolean;
  trusted: () => boolean;
  signal: AbortSignal;
  snapshot: () => Snapshot;
  question: () => Promise<string | undefined>;
  showLocal: (items: Candidate[]) => Promise<void>;
  consent: (preview: string) => Promise<boolean>;
  request: (payload: string, signal: AbortSignal) => Promise<string>;
  select: (items: Candidate[]) => Promise<Candidate | undefined>;
  confirm: (before: string, after: string, source: string) => Promise<boolean>;
  apply: (before: Snapshot, after: string) => Promise<boolean>;
};

export async function double(payload: string) {
  const input: Request = JSON.parse(payload);
  return JSON.stringify(input.keywords.slice(0, 5).map((k) => k.id));
}

function preview(s: Snapshot, candidate: Candidate) {
  const call = s.call;
  const edit = s.items.find((i) => i.id === candidate.id)?.edit;
  if (!call || !edit) return;
  const offset = s.text
    .split("\n")
    .slice(0, s.line)
    .reduce((n, row) => n + row.length + 1, 0);
  const start = offset + call.start,
    end = offset + call.end;
  const withImport =
    s.text.slice(0, edit.offset) + edit.text + s.text.slice(edit.offset);
  const shift = edit.offset <= start ? edit.text.length : 0;
  return (
    withImport.slice(0, start + shift) +
    candidate.name +
    withImport.slice(end + shift)
  );
}

// Only the isolated test command supplies these callbacks. No production provider.
export async function trial(io: Trial, timeout = 10000) {
  const allowed = () => io.enabled() && io.trusted() && !io.signal.aborted;
  if (!allowed()) return [];
  const first = structuredClone(io.snapshot());
  const question = await io.question();
  if (!question?.trim() || !allowed()) return [];
  const local = rank(question, first.items).slice(0, 20);
  await io.showLocal(local);
  function current() {
    if (!allowed()) return false;
    const now = io.snapshot();
    return (
      now.target === first.target &&
      now.stamp === first.stamp &&
      now.version === first.version &&
      now.text === first.text &&
      now.line === first.line &&
      local.every((c) =>
        now.items.some(
          (n) =>
            n.id === c.id &&
            n.name === c.name &&
            n.revision === c.revision &&
            n.path === c.path,
        ),
      )
    );
  }
  if (!local.length || !current()) return local;
  const ids = new Map(local.map((c) => [randomUUID() as string, c]));
  const payload = JSON.stringify({
    provider: "Lokale testdubbel",
    model: "Volgorde 1",
    question,
    keywords: [...ids].map(([id, c]) => ({ id, name: c.name })),
  });
  try {
    if (!(await io.consent(payload)) || !current()) return local;
    const controller = new AbortController();
    const cancel = () => controller.abort();
    io.signal.addEventListener("abort", cancel, { once: true });
    const timer = setTimeout(cancel, timeout);
    let raw: string;
    try {
      raw = await Promise.race([
        Promise.resolve().then(() => io.request(payload, controller.signal)),
        new Promise<string>((_, reject) => {
          controller.signal.addEventListener(
            "abort",
            () => reject(Error("Gestopt")),
            { once: true },
          );
        }),
      ]);
    } finally {
      clearTimeout(timer);
      io.signal.removeEventListener("abort", cancel);
    }
    if (!current() || typeof raw !== "string" || raw.length > 512) return local;
    const result: unknown = JSON.parse(raw);
    if (
      !Array.isArray(result) ||
      !result.length ||
      result.length > 5 ||
      new Set(result).size !== result.length ||
      !result.every((id) => typeof id === "string" && ids.has(id))
    )
      return local;
    const ranked = result.map((id) => ids.get(id)!);
    const choice = await io.select(ranked);
    if (!choice || !ranked.includes(choice) || !current()) return local;
    const after = preview(first, choice);
    if (
      !after ||
      !(await io.confirm(first.text, after, choice.path)) ||
      !current()
    )
      return local;
    const now = io.snapshot();
    if (preview(now, choice) === after) await io.apply(now, after);
    return local;
  } catch {
    return local;
  } finally {
    ids.clear();
  }
}
