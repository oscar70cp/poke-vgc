import type { PokemonType } from "./types";

type PokeApiStat = {
  base_stat: number;
  stat: { name: string };
};

type PokeApiType = {
  slot: number;
  type: { name: PokemonType };
};

type PokeApiAbility = {
  ability: { name: string };
  is_hidden: boolean;
};

type PokeApiPokemon = {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;
  sprites: {
    front_default: string | null;
    other?: {
      "official-artwork"?: { front_default: string | null };
    };
  };
  stats: PokeApiStat[];
  types: PokeApiType[];
  abilities: PokeApiAbility[];
};

export type Pokemon = {
  id: number;
  name: string;
  heightM: number;
  weightKg: number;
  baseExperience: number;
  spriteUrl: string | null;
  artworkUrl: string | null;
  stats: { name: string; value: number }[];
  types: PokemonType[];
  abilities: { name: string; hidden: boolean }[];
};

export type PokemonWithGen = Pokemon & { generation: number };

const STAT_LABELS: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
};

export function statLabel(name: string) {
  return STAT_LABELS[name] ?? name;
}

export const GENERATIONS = [
  { id: 1, label: "Gen 1 (Kanto)" },
  { id: 2, label: "Gen 2 (Johto)" },
  { id: 3, label: "Gen 3 (Hoenn)" },
  { id: 4, label: "Gen 4 (Sinnoh)" },
  { id: 5, label: "Gen 5 (Unova)" },
  { id: 6, label: "Gen 6 (Kalos)" },
  { id: 7, label: "Gen 7 (Alola)" },
  { id: 8, label: "Gen 8 (Galar / Hisui)" },
  { id: 9, label: "Gen 9 (Paldea)" },
] as const;

export const SORT_OPTIONS = [
  { value: "total", label: "Total base stats" },
  { value: "hp", label: "HP" },
  { value: "attack", label: "Attack" },
  { value: "defense", label: "Defense" },
  { value: "special-attack", label: "Sp. Atk" },
  { value: "special-defense", label: "Sp. Def" },
  { value: "speed", label: "Speed" },
  { value: "id", label: "Pokédex #" },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]["value"];

export async function listGenerationSpecies(genId: number): Promise<string[]> {
  const res = await fetch(`https://pokeapi.co/api/v2/generation/${genId}`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) throw new Error(`Failed to load generation ${genId}`);
  const data: { pokemon_species: { name: string }[] } = await res.json();
  return data.pokemon_species.map((s) => s.name);
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (true) {
        const idx = cursor++;
        if (idx >= items.length) return;
        results[idx] = await fn(items[idx]);
      }
    },
  );
  await Promise.all(workers);
  return results;
}

export async function getAllPokemon(): Promise<PokemonWithGen[]> {
  const genLists = await Promise.all(
    GENERATIONS.map(async (g) => ({
      id: g.id,
      names: await listGenerationSpecies(g.id),
    })),
  );
  const genByName = new Map<string, number>();
  for (const { id, names } of genLists) {
    for (const name of names) genByName.set(name, id);
  }
  const names = Array.from(genByName.keys());

  const fetched = await mapWithConcurrency(names, 50, async (name) => {
    try {
      const p = await getPokemon(name);
      return { ...p, generation: genByName.get(name) ?? 0 };
    } catch {
      return null;
    }
  });
  return fetched.filter((p): p is PokemonWithGen => p !== null);
}

export function sortPokemon(pokemons: Pokemon[], key: SortKey): Pokemon[] {
  return [...pokemons].sort((a, b) => {
    if (key === "id") return a.id - b.id;
    if (key === "total") {
      const ta = a.stats.reduce((s, x) => s + x.value, 0);
      const tb = b.stats.reduce((s, x) => s + x.value, 0);
      return tb - ta;
    }
    const va = a.stats.find((s) => s.name === key)?.value ?? 0;
    const vb = b.stats.find((s) => s.name === key)?.value ?? 0;
    return vb - va;
  });
}

export function totalStats(pokemon: Pokemon): number {
  return pokemon.stats.reduce((s, x) => s + x.value, 0);
}

export async function getPokemon(nameOrId: string | number): Promise<Pokemon> {
  const slug = String(nameOrId).toLowerCase();
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${slug}`, {
    next: { revalidate: 86400 },
  });
  if (!res.ok) {
    throw new Error(`PokéAPI request failed (${res.status}) for "${slug}"`);
  }
  const data: PokeApiPokemon = await res.json();
  return {
    id: data.id,
    name: data.name,
    heightM: data.height / 10,
    weightKg: data.weight / 10,
    baseExperience: data.base_experience,
    spriteUrl: data.sprites.front_default,
    artworkUrl: data.sprites.other?.["official-artwork"]?.front_default ?? null,
    stats: data.stats.map((s) => ({ name: s.stat.name, value: s.base_stat })),
    types: data.types
      .sort((a, b) => a.slot - b.slot)
      .map((t) => t.type.name),
    abilities: data.abilities.map((a) => ({
      name: a.ability.name,
      hidden: a.is_hidden,
    })),
  };
}
