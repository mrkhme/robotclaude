const calls = /^(?:test cases?|tasks?|keywords?)$/i;
const control =
  /^(?:if|else if|else|end|for|while|break|continue|try|except|finally|return|var|group|:for)$/i;
const bdd = /^(?:given|when|then|and|but)(?: |$)/i;

/** Offsets use the same UTF-16 code units as a VS Code diagnostic range. */
export function cell(text: string, line: number) {
  const lines = text.split(/\r?\n/);
  const row = lines[line];
  if (!row || !/^ {2,}\S/.test(row) || row.includes("\t")) return;
  let section = "";
  let body = false;
  let inTarget = false;
  for (const [i, raw] of lines.entries()) {
    const content = raw.replace(/^\uFEFF/, "");
    if (/^\s*(?:#|$)/.test(content)) continue;
    if (/^\s*\|/.test(content)) return;
    if (content.startsWith("*")) {
      section = /^\*{3} *([^*]+?) *\*{3} *(?:#.*)?$/.exec(content)?.[1] ?? "";
      body = false;
      inTarget = false;
    } else if (/^settings?$/i.test(section)) {
      if (/^\s*(?:test|task) template(?: {2,}|\t|$)/i.test(content)) return;
    } else if (calls.test(section)) {
      if (!/^\s/.test(content)) {
        body = true;
        inTarget = false;
      }
      if (i === line) {
        if (!body) return;
        inTarget = true;
      }
      // A [Template] setting can appear below the cursor.
      if (/^\s*\[template\]/i.test(content)) {
        if (inTarget) return;
        body = false;
      }
    }
    if (i === line && !inTarget) return;
  }

  const start = /^ +(?:[$@&]\{[^{}]+\} ?= {2,})?/.exec(row)![0].length;
  const name = row.slice(start).split(/ {2,}/, 1)[0].trimEnd();
  if (
    !name ||
    /^(?:#|\[|\*|\.\.\.)|[$@&%]\{|[\\|]/.test(name) ||
    control.test(name) ||
    bdd.test(name) ||
    /^(?:builtin\.)?runkeywords?/i.test(name.replace(/[ _]/g, ""))
  )
    return;
  return { start, end: start + name.length, name };
}
