/**
 * Subsequence matching utilities for location search
 */

/**
 * Checks if query is a subsequence of target (case-insensitive)
 * A subsequence means characters appear in order but not necessarily consecutively.
 *
 * @example
 * isSubsequence("nyk", "New York") // true (n...Y...k)
 * isSubsequence("lsa", "Los Angeles") // true (L...s...A...)
 * isSubsequence("xyz", "New York") // false
 */
export function isSubsequence(query: string, target: string): boolean {
  if (!query) return true;
  if (!target) return false;

  const q = query.toLowerCase();
  const t = target.toLowerCase();

  let qIndex = 0;
  for (let tIndex = 0; tIndex < t.length && qIndex < q.length; tIndex++) {
    if (t[tIndex] === q[qIndex]) {
      qIndex++;
    }
  }
  return qIndex === q.length;
}

/**
 * Scores a match based on match quality for sorting results.
 * Higher score = better match.
 *
 * Scoring factors:
 * - Exact prefix match (highest priority): +100
 * - Word boundary match (word starts with query): +50
 * - Consecutive character matches: +10 each
 * - Shorter targets preferred: +5 for each char difference
 */
export function scoreMatch(query: string, target: string): number {
  if (!query || !target) return 0;

  const q = query.toLowerCase();
  const t = target.toLowerCase();

  let score = 0;

  // Bonus for exact prefix match
  if (t.startsWith(q)) {
    score += 100;
  }

  // Bonus for word boundary matches (query matches start of any word)
  const words = t.split(/[\s,]+/);
  for (const word of words) {
    if (word.startsWith(q)) {
      score += 50;
    }
    // Partial word start match
    if (word.length > 0 && q.startsWith(word[0])) {
      score += 10;
    }
  }

  // Score consecutive character matches
  let qIndex = 0;
  let lastMatchPos = -1;
  let consecutiveBonus = 0;

  for (let tIndex = 0; tIndex < t.length && qIndex < q.length; tIndex++) {
    if (t[tIndex] === q[qIndex]) {
      if (lastMatchPos >= 0 && tIndex - lastMatchPos === 1) {
        consecutiveBonus += 10; // Consecutive match bonus
      }
      // Bonus for matching at word boundaries
      if (tIndex === 0 || t[tIndex - 1] === " " || t[tIndex - 1] === ",") {
        score += 5;
      }
      lastMatchPos = tIndex;
      qIndex++;
    }
  }

  score += consecutiveBonus;

  // Prefer shorter targets (more precise matches)
  score += Math.max(0, 20 - (t.length - q.length));

  return score;
}

/**
 * Filter and sort an array of strings by subsequence match quality
 */
export function filterBySubsequence<T>(
  items: T[],
  query: string,
  getSearchText: (item: T) => string
): T[] {
  if (!query.trim()) return items;

  return items
    .filter((item) => isSubsequence(query, getSearchText(item)))
    .sort((a, b) => {
      const scoreA = scoreMatch(query, getSearchText(a));
      const scoreB = scoreMatch(query, getSearchText(b));
      return scoreB - scoreA;
    });
}
