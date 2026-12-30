import { cell } from "./cell";
export function prefix(text: string, line: number, character: number) {
  const call = cell(text, line);
  if (call && call.end === character) return call;
}
