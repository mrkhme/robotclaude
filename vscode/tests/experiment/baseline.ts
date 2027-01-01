import type { Candidate } from "../../src/contracts";

function words(text: string) {
  return new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu));
}

// Sørensen–Dice on unique words. Only names contribute to relevance.
export function rank(query: string, candidates: Candidate[]): Candidate[] {
  const request = words(query);
  if (!request.size) return [];
  return candidates
    .map((item) => {
      const terms = words(item.name);
      const common = [...terms].filter((term) => request.has(term)).length;
      return { item, score: (2 * common) / (terms.size + request.size) };
    })
    .filter((match) => match.score > 0)
    .sort(
      (a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id, "en"),
    )
    .slice(0, 20)
    .map((match) => match.item);
}
