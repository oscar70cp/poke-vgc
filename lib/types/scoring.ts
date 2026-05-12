import { TYPE_CHART } from "./typeChart";
import { POKEMON_TYPES, type PokemonType } from "./types";

function clampForScore(raw: number): number {
  if (raw === 0) return 0;
  if (raw > 4) return 4;
  if (raw < 0.25) return 0.25;
  return raw;
}

function defensivePoints(raw: number): number {
  const v = clampForScore(raw);
  if (v === 0) return 5;
  if (v <= 0.25) return 4;
  if (v <= 0.5) return 3;
  if (v <= 1) return 2;
  if (v <= 2) return 1;
  return 0;
}

function offensivePoints(raw: number): number {
  const v = clampForScore(raw);
  if (v === 0) return 0;
  if (v <= 0.25) return 1;
  if (v <= 0.5) return 2;
  if (v <= 1) return 3;
  if (v <= 2) return 4;
  return 5;
}

export type ScoreSummary = {
  score: number;
  maxScore: number;
  grade: string;
  gradeColor: string;
  counts: { label: string; count: number; tone: "good" | "neutral" | "bad" }[];
};

function defensiveScoreFor(t1: PokemonType, t2: PokemonType | null): number {
  return POKEMON_TYPES.reduce((sum, attacker) => {
    const v1 = TYPE_CHART[attacker][t1];
    const v2 = t2 ? TYPE_CHART[attacker][t2] : 1;
    return sum + defensivePoints(v1 * v2);
  }, 0);
}

function offensiveScoreFor(t1: PokemonType, t2: PokemonType | null): number {
  return POKEMON_TYPES.reduce((sum, defender) => {
    const m1 = TYPE_CHART[t1][defender];
    const raw = t2 ? Math.max(m1, TYPE_CHART[t2][defender]) : m1;
    return sum + offensivePoints(raw);
  }, 0);
}

function computeRealisticMax(scoreFn: (a: PokemonType, b: PokemonType | null) => number): number {
  let best = -Infinity;
  for (let i = 0; i < POKEMON_TYPES.length; i++) {
    best = Math.max(best, scoreFn(POKEMON_TYPES[i], null));
    for (let j = i + 1; j < POKEMON_TYPES.length; j++) {
      best = Math.max(best, scoreFn(POKEMON_TYPES[i], POKEMON_TYPES[j]));
    }
  }
  return best;
}

export const MAX_DEFENSIVE_SCORE = computeRealisticMax(defensiveScoreFor);
export const MAX_OFFENSIVE_SCORE = computeRealisticMax(offensiveScoreFor);

function gradeFor(score: number, max: number): { grade: string; color: string } {
  const pct = max > 0 ? score / max : 0;
  if (pct >= 0.95) return { grade: "S", color: "bg-fuchsia-600 text-white" };
  if (pct >= 0.88) return { grade: "A+", color: "bg-green-700 text-white" };
  if (pct >= 0.8) return { grade: "A", color: "bg-green-600 text-white" };
  if (pct >= 0.7) return { grade: "B", color: "bg-lime-600 text-white" };
  if (pct >= 0.55) return { grade: "C", color: "bg-yellow-600 text-white" };
  if (pct >= 0.4) return { grade: "D", color: "bg-orange-600 text-white" };
  return { grade: "F", color: "bg-red-700 text-white" };
}

export function scoreDefensive(raws: readonly number[]): ScoreSummary {
  const score = raws.reduce((s, r) => s + defensivePoints(r), 0);
  const { grade, color } = gradeFor(score, MAX_DEFENSIVE_SCORE);

  const immune = raws.filter((r) => r === 0).length;
  const resist = raws.filter((r) => r > 0 && r < 1).length;
  const neutral = raws.filter((r) => r === 1).length;
  const weak = raws.filter((r) => r > 1).length;

  return {
    score,
    maxScore: MAX_DEFENSIVE_SCORE,
    grade,
    gradeColor: color,
    counts: [
      { label: "immune", count: immune, tone: "good" },
      { label: "resist", count: resist, tone: "good" },
      { label: "neutral", count: neutral, tone: "neutral" },
      { label: "weak", count: weak, tone: "bad" },
    ],
  };
}

export function scoreOffensive(raws: readonly number[]): ScoreSummary {
  const score = raws.reduce((s, r) => s + offensivePoints(r), 0);
  const { grade, color } = gradeFor(score, MAX_OFFENSIVE_SCORE);

  const superEff = raws.filter((r) => r > 1).length;
  const neutral = raws.filter((r) => r === 1).length;
  const resisted = raws.filter((r) => r > 0 && r < 1).length;
  const immune = raws.filter((r) => r === 0).length;

  return {
    score,
    maxScore: MAX_OFFENSIVE_SCORE,
    grade,
    gradeColor: color,
    counts: [
      { label: "super-effective", count: superEff, tone: "good" },
      { label: "neutral", count: neutral, tone: "neutral" },
      { label: "resisted", count: resisted, tone: "bad" },
      { label: "immune", count: immune, tone: "bad" },
    ],
  };
}
