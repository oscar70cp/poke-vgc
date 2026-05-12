"use client";

import { useState } from "react";
import { ABILITIES, type Ability } from "@/lib/types/abilities";
import {
  EFFECTIVENESS_COLORS,
  EFFECTIVENESS_LABEL,
} from "@/lib/types/effectivenessColors";
import {
  scoreDefensive,
  scoreOffensive,
  type ScoreSummary,
} from "@/lib/types/scoring";
import { TYPE_CHART } from "@/lib/types/typeChart";
import { TYPE_COLORS } from "@/lib/types/typeColors";
import {
  POKEMON_TYPES,
  type Effectiveness,
  type PokemonType,
} from "@/lib/types/types";

type Slot = PokemonType | "";
type View = "defensive" | "offensive";

type Entry = { type: PokemonType; bucket: Effectiveness; raw: number };

const BUCKET_ORDER: readonly Effectiveness[] = [8, 4, 2, 1, 0.5, 0.25, 0.125, 0];

function bucketFor(raw: number): Effectiveness {
  if (raw === 0) return 0;
  if (raw >= 8) return 8;
  if (raw >= 4) return 4;
  if (raw >= 2) return 2;
  if (raw >= 1) return 1;
  if (raw >= 0.5) return 0.5;
  if (raw >= 0.25) return 0.25;
  return 0.125;
}

function defensiveMultiplier(
  attacker: PokemonType,
  type1: PokemonType,
  type2: PokemonType | null,
  abilities: readonly Ability[],
): number {
  const v1 = TYPE_CHART[attacker][type1];
  const v2 = type2 ? TYPE_CHART[attacker][type2] : 1;
  let result = v1 * v2;

  for (const ability of abilities) {
    for (const effect of ability.effects) {
      if (effect.type !== attacker) continue;
      if (effect.kind === "nullify") return 0;
      if (effect.kind === "halve") result *= 0.5;
      if (effect.kind === "double") result *= 2;
    }
  }
  return result;
}

function offensiveMultiplier(
  defender: PokemonType,
  type1: PokemonType,
  type2: PokemonType | null,
): Effectiveness {
  const m1 = TYPE_CHART[type1][defender];
  if (!type2) return m1;
  const m2 = TYPE_CHART[type2][defender];
  return Math.max(m1, m2) as Effectiveness;
}

export function TypeAnalyzer() {
  const [type1, setType1] = useState<Slot>("");
  const [type2, setType2] = useState<Slot>("");
  const [view, setView] = useState<View>("defensive");
  const [abilityIds, setAbilityIds] = useState<Set<string>>(new Set());

  const isMono = !type2 || type2 === type1;
  const effectiveType2: PokemonType | null = isMono ? null : (type2 as PokemonType);
  const activeAbilities = ABILITIES.filter((a) => abilityIds.has(a.id));

  const entries: Entry[] = type1
    ? POKEMON_TYPES.map((t) => {
        const raw =
          view === "defensive"
            ? defensiveMultiplier(
                t,
                type1 as PokemonType,
                effectiveType2,
                activeAbilities,
              )
            : offensiveMultiplier(t, type1 as PokemonType, effectiveType2);
        return { type: t, bucket: bucketFor(raw), raw };
      })
    : [];

  const toggleAbility = (id: string) => {
    setAbilityIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 max-w-xl">
        <TypeSelect label="Type 1" value={type1} onChange={setType1} required />
        <TypeSelect
          label="Type 2 (optional)"
          value={type2}
          onChange={setType2}
          disabled={!type1}
        />
      </div>

      {type1 ? (
        <div className="space-y-4">
          <ViewTabs value={view} onChange={setView} />
          {view === "defensive" && (
            <AbilityCheckboxes
              selected={abilityIds}
              onToggle={toggleAbility}
            />
          )}
          <ScoreCard
            summary={
              view === "defensive"
                ? scoreDefensive(entries.map((e) => e.raw))
                : scoreOffensive(entries.map((e) => e.raw))
            }
          />
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            {view === "defensive"
              ? "How each attacking type damages this typing."
              : effectiveType2
                ? "Best multiplier between the two attacking types vs. each defender."
                : "How this type damages each defender."}
          </p>
          <GroupedBuckets entries={entries} />
        </div>
      ) : (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Pick at least Type 1 to see compatibility.
        </p>
      )}
    </div>
  );
}

function ViewTabs({
  value,
  onChange,
}: {
  value: View;
  onChange: (v: View) => void;
}) {
  const tabs: { id: View; label: string }[] = [
    { id: "defensive", label: "Defensive" },
    { id: "offensive", label: "Offensive" },
  ];
  return (
    <div
      role="tablist"
      className="inline-flex rounded-md border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-800 dark:bg-neutral-900"
    >
      {tabs.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
              active
                ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-neutral-100"
                : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

function ScoreCard({ summary }: { summary: ScoreSummary }) {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-md border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center gap-3">
        <span
          className={`${summary.gradeColor} flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold`}
        >
          {summary.grade}
        </span>
        <div>
          <div className="text-xs text-neutral-500 dark:text-neutral-400">
            Score
          </div>
          <div className="text-xl font-semibold tabular-nums">
            {summary.score}
            <span className="ml-1 text-sm font-normal text-neutral-500 dark:text-neutral-400">
              / {summary.maxScore}
            </span>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {summary.counts.map((c) => (
          <span
            key={c.label}
            className={`flex items-center gap-1 ${
              c.tone === "good"
                ? "text-green-700 dark:text-green-400"
                : c.tone === "bad"
                  ? "text-red-700 dark:text-red-400"
                  : "text-neutral-600 dark:text-neutral-400"
            }`}
          >
            <span className="font-semibold tabular-nums">{c.count}</span>
            <span>{c.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function AbilityCheckboxes({
  selected,
  onToggle,
}: {
  selected: Set<string>;
  onToggle: (id: string) => void;
}) {
  const count = selected.size;
  return (
    <details className="group rounded-md border border-neutral-200 dark:border-neutral-800">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-xs font-medium text-neutral-700 dark:text-neutral-300">
        <span className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block transition-transform group-open:rotate-90"
          >
            ▶
          </span>
          Abilities
          {count > 0 && (
            <span className="rounded-full bg-neutral-200 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
              {count}
            </span>
          )}
        </span>
      </summary>
      <div className="grid grid-cols-1 gap-1.5 border-t border-neutral-200 p-3 sm:grid-cols-2 md:grid-cols-3 dark:border-neutral-800">
        {ABILITIES.map((a) => {
          const checked = selected.has(a.id);
          return (
            <label
              key={a.id}
              className="flex cursor-pointer items-start gap-2 rounded px-1.5 py-1 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-900"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(a.id)}
                className="mt-0.5"
              />
              <span>
                <span className="font-medium">{a.name}</span>
                <span className="block text-neutral-500 dark:text-neutral-400">
                  {a.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </details>
  );
}

function GroupedBuckets({ entries }: { entries: Entry[] }) {
  return (
    <div className="space-y-3">
      {BUCKET_ORDER.map((bucket) => {
        const items = entries.filter((e) => e.bucket === bucket);
        if (items.length === 0) return null;
        return (
          <div
            key={bucket}
            className="flex flex-col gap-2 sm:flex-row sm:items-start"
          >
            <div className="flex items-center gap-2 sm:w-44 sm:flex-shrink-0">
              <span
                className={`${EFFECTIVENESS_COLORS[bucket]} inline-flex h-7 min-w-12 items-center justify-center rounded px-2 text-xs font-semibold ${
                  bucket === 1
                    ? "text-neutral-900 ring-1 ring-neutral-300 dark:ring-neutral-700"
                    : "text-white"
                }`}
              >
                {formatMult(bucket)}
              </span>
              <span className="text-xs text-neutral-600 dark:text-neutral-400">
                {EFFECTIVENESS_LABEL[bucket]}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {items.map((entry) => (
                <TypePill key={entry.type} type={entry.type} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TypeSelect({
  label,
  value,
  onChange,
  required,
  disabled,
}: {
  label: string;
  value: Slot;
  onChange: (v: Slot) => void;
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-neutral-700 dark:text-neutral-300">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Slot)}
        disabled={disabled}
        className="rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm capitalize disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900"
      >
        <option value="">{required ? "Select…" : "— none —"}</option>
        {POKEMON_TYPES.map((t) => (
          <option key={t} value={t} className="capitalize">
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}

function TypePill({ type }: { type: PokemonType }) {
  return (
    <span
      className={`${TYPE_COLORS[type]} rounded px-2.5 py-1 text-xs font-medium capitalize text-white`}
    >
      {type}
    </span>
  );
}

function formatMult(v: Effectiveness): string {
  if (v === 0.25) return "¼×";
  if (v === 0.5) return "½×";
  return `${v}×`;
}
