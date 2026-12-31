import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { promisify } from "node:util";

interface Manifest {
  version: string;
  files: Record<string, string>;
}

async function verify(dir: string, manifest: Manifest) {
  const files = await fs.readdir(dir, { withFileTypes: true });
  if (
    (await fs.lstat(dir)).isSymbolicLink() ||
    files.length !== Object.keys(manifest.files).length ||
    files.some((f) => !f.isFile() || !Object.hasOwn(manifest.files, f.name))
  )
    throw new Error("Onverwachte inhoud van de runtimemap.");
  await Promise.all(
    files.map(async ({ name }) => {
      const data = await fs.readFile(path.join(dir, name));
      if (
        createHash("sha256").update(data).digest("hex") !== manifest.files[name]
      )
        throw new Error(`Ongeldige SHA-256 van ${name}.`);
    }),
  );
  return path.join(dir, "python.exe");
}

// Activeer pas na een geslaagde proef. Andere VS Code-vensters kunnen de
// vorige omgeving nog gebruiken en behouden hun originele pad.
export async function managedPython(
  storage: string,
  manifest: Manifest,
  source?: string,
) {
  const active = path.join(storage, `active-${manifest.version}`);
  if (!source) {
    const name = await fs.readFile(active, "utf8");
    if (!/^core-[a-zA-Z0-9]{6}$/.test(name))
      throw new Error("Ongeldige runtimeverwijzing.");
    return verify(path.join(storage, name), manifest);
  }
  await verify(source, manifest);
  await fs.mkdir(storage, { recursive: true });
  const dir = await fs.mkdtemp(path.join(storage, "core-"));
  const pointer = dir + ".tmp";
  try {
    for (const file of Object.keys(manifest.files))
      await fs.copyFile(path.join(source, file), path.join(dir, file));
    const python = await verify(dir, manifest);
    const { stdout } = await promisify(execFile)(
      python,
      ["-I", "-B", "-c", "import robotclaude; print(robotclaude.__version__)"],
      { cwd: dir, windowsHide: true, timeout: 10000 },
    );
    if (stdout.trim() !== manifest.version)
      throw new Error("Onjuiste versie van de Python-kern.");
    await fs.writeFile(pointer, path.basename(dir), { flag: "wx" });
    await fs.rename(pointer, active);
    return python;
  } catch (error) {
    await fs.rm(pointer, { force: true });
    await fs.rm(dir, { force: true, recursive: true });
    throw error;
  }
}
