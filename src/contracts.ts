export type Candidate = {
  path: string;
  kind: "Library" | "Resource";
  revision: number;
  name: string;
  line: number;
  id: string;
  normalized: string;
};
export type Edit = { offset: number; text: string; label: string };
export type Finding = {
  file: string;
  line: number;
  text: string;
  reason?: string;
};
export type Group = {
  name: string;
  normalized: string;
  lines: number[];
  items: Candidate[];
  reason?: string;
};
export type Batch = { groups: Group[]; edit?: Edit; skipped: string[] };
export type Request = {
  method: "catalog" | "completion" | "fix" | "batch" | "review" | "status";
  line?: number;
  character?: number;
  ranges?: number[][];
  choices?: Record<string, string | null>;
};
type Common = {
  origin: string;
  stamp: string;
  errors: { message: string; path: string }[];
};
export type Reply<R extends Request> = Common &
  (R["method"] extends "review"
    ? { items: Finding[] }
    : R["method"] extends "batch"
      ? Batch
      : {
          items: (Candidate & { edit: Edit })[];
          call?: { start: number; end: number; name: string };
          reasons: string[];
        });
