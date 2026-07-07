import type { MatchQuality } from "@/lib/estimate/types";

export function normalizeComponentName(name: string): string {
  return name
    .toLocaleLowerCase("tr-TR")
    .trim()
    .replace(/\s+/g, " ");
}

export function matchComponentNames(
  a: string,
  b: string
): { score: number; quality: MatchQuality } | null {
  const na = normalizeComponentName(a);
  const nb = normalizeComponentName(b);

  if (!na || !nb) {
    return null;
  }

  if (na === nb) {
    return { score: 1, quality: "high" };
  }

  if (na.includes(nb) || nb.includes(na)) {
    return { score: 0.85, quality: "high" };
  }

  const tokensA = new Set(na.split(" ").filter((token) => token.length > 2));
  const tokensB = nb.split(" ").filter((token) => token.length > 2);
  const overlap = tokensB.filter((token) => tokensA.has(token)).length;

  if (overlap >= 2) {
    return { score: 0.7, quality: "medium" };
  }

  if (overlap === 1) {
    return { score: 0.5, quality: "low" };
  }

  return null;
}

export const MIN_MATCH_SCORE = 0.5;
