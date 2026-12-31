import { parse, type Source } from "./source";
import { search } from "./search";
import { libraries } from "./library";
import { realpath } from "node:fs/promises";
import * as path from "node:path";

export function allowed(file: string) {
  return (
    !!file &&
    !path.isAbsolute(file) &&
    !file
      .split(/[\\/]/)
      .some((part) =>
        /^(?:\.\.?|\.git|\.venv|node_modules|\.vscode-test|\.tools|\.work|dist|out|build|coverage)$/i.test(
          part,
        ),
      )
  );
}
export async function local(root: string, file: string) {
  if (!allowed(file)) throw Error("Ongeldig pad");
  const full = path.resolve(root, file);
  const canonical = await realpath(full);
  if (path.relative(await realpath(root), canonical) !== path.normalize(file))
    throw Error("Link buiten de catalogus");
  return full;
}

export class Catalog {
  private resources = new Map<string, Source>();
  private errors = new Map<string, string>();
  private configured: { sources: Source[]; reasons: string[] } = {
    sources: [],
    reasons: [],
  };
  private latest = new Map<string, number>();
  generation = 0;
  constructor(private read: (file: string) => Promise<string>) {}
  async update(file: string, config?: unknown) {
    const revision = ++this.generation;
    this.latest.set(file, revision);
    if (!file) {
      const result = await libraries(config, this.read, revision);
      if (this.latest.get(file) === revision) this.configured = result;
    } else {
      let source: Source | undefined;
      try {
        source = {
          ...parse(await this.read(file)),
          path: file,
          kind: "Resource",
          revision,
        };
      } catch (error) {
        if (
          this.latest.get(file) === revision &&
          (error as NodeJS.ErrnoException).code !== "ENOENT"
        )
          this.errors.set(file, "Onleesbaar: " + file);
      }
      if (this.latest.get(file) === revision) {
        if (source) {
          this.resources.set(file, source);
          this.errors.delete(file);
        } else this.resources.delete(file);
      }
    }
    if (this.latest.get(file) === revision) this.latest.delete(file);
  }
  sources(target: string) {
    if (!this.latest.size && allowed(target))
      return [...this.resources.values(), ...this.configured.sources];
  }
  query(target: string, text: string, q: string, prefix = false) {
    const reasons = [...this.errors.values(), ...this.configured.reasons];
    const sources = this.sources(target);
    if (!sources) return { items: [], reasons: ["Catalogus niet beschikbaar"] };
    const result = search(sources, target, text, q, prefix);
    return { ...result, reasons: [...reasons, ...result.reasons] };
  }
}
