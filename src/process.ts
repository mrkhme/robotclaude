import { spawn } from "node:child_process";
import { dirname } from "node:path";

const limit = 16 * 1024 * 1024;
type Pending = {
  revision: number;
  resolve: (result: unknown) => void;
  reject: (error: Error) => void;
  timer: NodeJS.Timeout;
};

export class CoreProcess {
  private readonly child;
  private readonly pending = new Map<number, Pending>();
  private sequence = 0;
  private buffer = "";
  readonly ready: Promise<unknown>;
  failure?: Error;

  constructor(
    python: string,
    version: string,
    private timeout = 10000,
  ) {
    this.child = spawn(python, ["-I", "-B", "-m", "robotclaude.server"], {
      cwd: dirname(python),
      windowsHide: true,
      stdio: ["pipe", "pipe", "ignore"],
      env: {
        SystemRoot: process.env.SystemRoot,
        TEMP: process.env.TEMP,
        TMP: process.env.TMP,
      },
    });
    this.ready = this.wait(0, 0);
    this.child.on("error", () => this.dispose("Kernstart mislukt"));
    this.child.on("exit", () => this.dispose("Kern gestopt"));
    this.child.stdin.on("error", () =>
      this.dispose("Geen verbinding met de kern"),
    );
    this.child.stdout.setEncoding("utf8").on("data", (data: string) => {
      this.buffer += data;
      try {
        for (let end; (end = this.buffer.indexOf("\n")) >= 0;) {
          if (end >= limit) throw Error();
          const msg = JSON.parse(this.buffer.slice(0, end));
          this.buffer = this.buffer.slice(end + 1);
          const p = this.pending.get(msg.id);
          if (
            !p ||
            msg.protocol !== 1 ||
            msg.revision !== p.revision ||
            (msg.id === 0 ? msg.version !== version : !msg.result)
          )
            throw Error();
          this.pending.delete(msg.id);
          clearTimeout(p.timer);
          p.resolve(msg.result);
        }
        if (this.buffer.length >= limit) throw Error();
      } catch {
        this.dispose("Ongeldig antwoord of verkeerde kernversie");
      }
    });
  }

  private wait(id: number, revision: number) {
    return new Promise<unknown>((resolve, reject) => {
      const timer = setTimeout(
        () => this.dispose("Time-out van de kern"),
        this.timeout,
      );
      this.pending.set(id, { resolve, reject, revision, timer });
    });
  }

  request(payload: object, revision: number) {
    if (this.failure) throw this.failure;
    const id = ++this.sequence;
    const line =
      JSON.stringify({ ...payload, id, protocol: 1, revision }) + "\n";
    if (Buffer.byteLength(line) > limit || this.pending.size >= 32) {
      this.dispose("Te veel invoer voor de kern");
      throw this.failure;
    }
    const reply = this.wait(id, revision);
    this.child.stdin.write(line);
    return reply;
  }

  dispose(reason = "Kern afgesloten") {
    if (this.failure) return;
    this.failure = new Error(reason);
    for (const p of this.pending.values()) {
      clearTimeout(p.timer);
      p.reject(this.failure);
    }
    this.pending.clear();
    this.child.kill();
  }
}
