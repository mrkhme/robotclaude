export type Candidate = {
  path: string;
  kind: "Library" | "Resource";
  revision: number;
  reference?: {
    status: string;
    package: string;
    version: string;
    source: string;
  };
  name: string;
  line: number;
  id: string;
  normalized: string;
};
export type Edit = {
  offset: number;
  length?: number;
  text: string;
  label: string;
};
export type Finding = {
  continued?: boolean;
  file: string;
  line: number;
  text: string;
  reason?: string;
};
export type Group = {
  name: string;
  normalized: string;
  lines: number[];
  items: (Candidate & { detail?: string })[];
  reason?: string;
  conflict?: boolean;
};
export type Batch = {
  pending: string[];
  rows: { line: number; old: string }[];
  options: { id: string; path: string; kind: string; detail: string }[];
  reasons: string[];
  groups: Group[];
  edit?: Edit;
  skipped: string[];
};
export type Request = {
  method:
    | "references"
    | "catalog"
    | "completion"
    | "fix"
    | "repair"
    | "batch"
    | "review"
    | "status"
    | "convert"
    | "graph";
  prefix?: string;
  prior?: { context: string; used: string[] };
  automatic?: boolean | "immediate";
  usage?: boolean;
  starts?: string[];
  direction?: "dependencies";
  level?: "files" | "folders" | "keywords";
  format?: "markdown" | "mmd";
  depth?: number;
  groupByFolder?: boolean;
  excludeLibraries?: string[];
  excludeResources?: string[];
  maxKeywordsPerEdge?: number;
  options?: Record<string, unknown>;
  line?: number;
  character?: number;
  variant?: "missing" | "broken" | "unused" | "all";
  refresh?: boolean;
  broken?: number[][];
  selected?: Record<string, string[]>;
  ranges?: number[][];
  choices?: Record<string, string | null>;
};
export type Graph = {
  markdown: string;
  identity: string;
  nodes: {
    id: string;
    kind: "suite" | "init" | "resource" | "library" | "folder";
    label: string;
    reach?: "unreachable" | "unknown";
  }[];
  edges: {
    from: string;
    to: string;
    line?: number;
    keywords?: string[];
    cycle: boolean;
    detail?: string;
    usage?: "no_usage_found" | "unknown";
    reason?: string;
  }[];
  suites: number;
};
type Common = {
  notes?: string[];
  origin: string;
  stamp: string;
  errors: { message: string; path: string }[];
};
export type Reply<R extends Request> = Common &
  (R["method"] extends "references"
    ? {
        hits: {
          name: string;
          module: string;
          package: string;
          version: string;
          source: string;
          status: string;
        }[];
        issues: string[];
      }
    : R["method"] extends "repair"
      ? {
          rows: { line: number; old: string }[];
          options: { id: string; path: string; kind: string; detail: string }[];
          reasons: string[];
          after?: string;
        }
      : R["method"] extends "graph"
        ? Graph
        : R["method"] extends "convert"
          ? { data: string; sourceHash: string }
          : R["method"] extends "review"
            ? {
                items: Finding[];
                removals?: Finding[];
                proof?: { context: string; used: string[] };
              }
            : R["method"] extends "batch"
              ? Batch
              : {
                  items: (Candidate & { edit: Edit })[];
                  call?: { start: number; end: number; name: string };
                  reasons: string[];
                });
