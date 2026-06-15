import { getPack } from "../data/packs";

export const QUESTIONS_PER_DAY = 10;

/** Local date key in YYYY-MM-DD form (resets at local midnight). */
export function dayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Deterministic 32-bit string hash (FNV-1a style). */
function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Seeded PRNG (mulberry32). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic Fisher-Yates shuffle of indices [0, n). */
function shuffledIndices(n: number, rand: () => number): number[] {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Returns the deterministic set of questions for a given pack and day.
 * Everyone sees the same questions for the same pack on the same date,
 * and the set rotates each day without repeating until the bank is exhausted.
 */
export function getDailyQuestions(
  packId: string,
  date: Date = new Date()
): string[] {
  const pack = getPack(packId);
  if (!pack) return [];

  const bank = pack.questions;
  const count = Math.min(QUESTIONS_PER_DAY, bank.length);
  const key = dayKey(date);

  // Use an epoch-based "day number" so consecutive days draw from
  // different, non-overlapping slices of a per-day shuffled bank.
  const dayNumber = Math.floor(date.getTime() / 86_400_000);
  const cycleLength = Math.max(1, Math.floor(bank.length / count));
  const cycleIndex = ((dayNumber % cycleLength) + cycleLength) % cycleLength;
  const cycleNumber = Math.floor(dayNumber / cycleLength);

  // Reshuffle the whole bank once per full cycle so order changes over time.
  const rand = mulberry32(hashString(`${packId}:${cycleNumber}`));
  const order = shuffledIndices(bank.length, rand);

  const start = cycleIndex * count;
  const picked = order.slice(start, start + count).map((i) => bank[i]);

  // Safety net (should not trigger given count math above).
  if (picked.length < count) {
    const extraRand = mulberry32(hashString(`${packId}:${key}:fill`));
    const fill = shuffledIndices(bank.length, extraRand)
      .map((i) => bank[i])
      .filter((q) => !picked.includes(q));
    picked.push(...fill.slice(0, count - picked.length));
  }

  return picked;
}
