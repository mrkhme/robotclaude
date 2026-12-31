type Position = { line: number; character: number };
type Cell = { start: Position; end: Position };
type Diagnostic = {
  source?: string;
  code?: string | number | { value: string | number };
  range: Cell;
};

export function keywordMissing({ code, source }: Diagnostic) {
  return (
    source === "robotcode" &&
    (typeof code === "object" ? code.value : code) === "KeywordNotFound"
  );
}

export function isMissing(
  diagnostic: Diagnostic,
  uri: string,
  currentUri: string,
  range: Cell,
) {
  const { range: reported } = diagnostic;
  return (
    uri === currentUri &&
    keywordMissing(diagnostic) &&
    range.start.line === range.end.line &&
    range.start.character < range.end.character &&
    reported.start.line === range.start.line &&
    reported.start.character === range.start.character &&
    reported.end.line === range.end.line &&
    reported.end.character === range.end.character
  );
}

export function status(
  version: string,
  robotCode?: { version: string; active: boolean; observed: boolean },
) {
  const prefix = `RobotClaude ${version} geladen. RobotCode`;
  if (!robotCode)
    return (
      prefix +
      " ontbreekt of is uitgeschakeld. Installeer of activeer RobotCode."
    );
  const tested = robotCode.version === "2.9.0" ? "" : " (onbeproefd)";
  const state = !robotCode.active
    ? "inactief. Open een Robot-bestand."
    : robotCode.observed
      ? "actief, analyse waargenomen."
      : "actief, analyse nog niet bevestigd.";
  return `${prefix} ${robotCode.version}${tested} ${state}`;
}
