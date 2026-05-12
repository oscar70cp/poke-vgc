"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  GENERATIONS,
  SORT_OPTIONS,
  sortPokemon,
  statLabel,
  totalStats,
  type PokemonWithGen,
  type SortKey,
} from "@/lib/types/pokeApi";
import { TYPE_COLORS } from "@/lib/types/typeColors";
import { POKEMON_TYPES, type PokemonType } from "@/lib/types/types";

export function PokedexBrowser({
  pokemons,
}: {
  pokemons: PokemonWithGen[];
}) {
  const [query, setQuery] = useState("");
  const [generation, setGeneration] = useState<number | "">("");
  const [type, setType] = useState<PokemonType | "">("");
  const [sort, setSort] = useState<SortKey>("id");

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const asNumber = /^\d+$/.test(trimmed) ? Number(trimmed) : null;
    const filtered = pokemons.filter((p) => {
      if (generation !== "" && p.generation !== generation) return false;
      if (type !== "" && !p.types.includes(type)) return false;
      if (trimmed) {
        if (asNumber !== null) {
          if (p.id !== asNumber) return false;
        } else if (!p.name.includes(trimmed)) {
          return false;
        }
      }
      return true;
    });
    return sortPokemon(filtered, sort) as PokemonWithGen[];
  }, [pokemons, query, generation, type, sort]);

  return (
    <div className="space-y-6">
      <details open className="group">
        <summary className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold uppercase tracking-wide text-neutral-500 [&::-webkit-details-marker]:hidden">
          <span className="inline-block transition-transform group-open:rotate-90">
            ›
          </span>
          Filters
        </summary>
        <div className="pt-3">
          <div className="flex flex-row flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-neutral-500">Search</span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="name or #"
                autoComplete="off"
                className="w-48 rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-neutral-500">Generation</span>
              <select
                value={generation === "" ? "" : String(generation)}
                onChange={(e) =>
                  setGeneration(
                    e.target.value === "" ? "" : Number(e.target.value),
                  )
                }
                className="rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
              >
                <option value="">Any</option>
                {GENERATIONS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-neutral-500">Type</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as PokemonType | "")}
                className="rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm capitalize dark:border-neutral-700 dark:bg-neutral-900"
              >
                <option value="">Any</option>
                {POKEMON_TYPES.map((t) => (
                  <option key={t} value={t} className="capitalize">
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-neutral-500">Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="rounded border border-neutral-300 bg-white px-2 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </details>

      {results.length === 0 ? (
        <p className="text-sm text-neutral-500">
          No Pokémon matched those filters.
        </p>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-neutral-500">
            {results.length} result{results.length === 1 ? "" : "s"} of{" "}
            {pokemons.length} cached
          </p>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3">
            {results.map((p) => (
              <MiniCard key={p.id} pokemon={p} highlight={sort} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function MiniCard({
  pokemon,
  highlight,
}: {
  pokemon: PokemonWithGen;
  highlight: SortKey;
}) {
  const image = pokemon.spriteUrl ?? pokemon.artworkUrl;
  const showValue = highlight !== "id";
  const value =
    highlight === "total"
      ? totalStats(pokemon)
      : (pokemon.stats.find((s) => s.name === highlight)?.value ?? 0);
  const valueLabel =
    highlight === "total" ? "Total" : statLabel(highlight);

  return (
    <li>
      <Link
        href={`/pokedex/${pokemon.name}`}
        className="flex h-full cursor-pointer flex-col items-center gap-2 rounded-lg border border-neutral-200 bg-white p-3 transition hover:border-neutral-400 hover:shadow-sm dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-neutral-600"
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={pokemon.name}
            width={96}
            height={96}
            className="h-24 w-24 object-contain"
          />
        ) : (
          <div className="h-24 w-24 rounded bg-neutral-100 dark:bg-neutral-900" />
        )}
        <p className="text-[10px] uppercase tracking-wide text-neutral-500">
          #{pokemon.id.toString().padStart(4, "0")}
        </p>
        <h3 className="text-sm font-semibold capitalize leading-tight">
          {pokemon.name.replace(/-/g, " ")}
        </h3>
        <ul className="flex gap-1">
          {pokemon.types.map((t) => (
            <li
              key={t}
              className={`${TYPE_COLORS[t]} rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white`}
            >
              {t}
            </li>
          ))}
        </ul>
        {showValue && (
          <p className="mt-auto text-xs text-neutral-600 dark:text-neutral-400">
            <span className="text-neutral-500">{valueLabel}: </span>
            <span className="font-mono font-semibold tabular-nums">{value}</span>
          </p>
        )}
      </Link>
    </li>
  );
}
