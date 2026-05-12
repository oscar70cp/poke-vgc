# PokéAPI integration

This project pulls Pokémon data from [PokéAPI](https://pokeapi.co), a free, no-auth REST API. All access goes through a single helper in `lib/pokemon/pokeApi.ts` so the rest of the app works with a normalized shape and doesn't need to know about the underlying API.

## Where it lives

| File | Purpose |
| --- | --- |
| `lib/pokemon/pokeApi.ts` | `getPokemon(nameOrId)` helper + `Pokemon` type. Owns the fetch and the shape mapping. |
| `components/PokemonCard.tsx` | Renders a `Pokemon` (artwork, types, stats, abilities). |
| `app/pokedex/page.tsx` | Server-component page that reads `?name=` from the URL, calls `getPokemon`, and streams the card in. |

## The helper

```ts
import { getPokemon } from "@/lib/pokemon/pokeApi";

const pikachu = await getPokemon("pikachu"); // or 25
```

It accepts either a lowercase name (`"charizard"`) or a numeric ID (`25` or `"25"`).

### Returned shape

```ts
type Pokemon = {
  id: number;
  name: string;
  heightM: number;        // converted from decimetres
  weightKg: number;       // converted from hectograms
  baseExperience: number;
  spriteUrl: string | null;
  artworkUrl: string | null;
  stats: { name: string; value: number }[];   // hp, attack, defense, ...
  types: PokemonType[];                       // already sorted by slot
  abilities: { name: string; hidden: boolean }[];
};
```

If you need a friendly stat label, use `statLabel(name)` (e.g. `"special-attack"` → `"Sp. Atk"`).

### Errors

`getPokemon` throws if the API returns a non-2xx (e.g. unknown name). The Pokédex page catches this and shows an inline "not found" message — callers in server components should do the same or wrap in an error boundary.

## How it's fetched

The helper uses the framework `fetch` with a 24-hour revalidation window:

```ts
fetch(`https://pokeapi.co/api/v2/pokemon/${slug}`, {
  next: { revalidate: 86400 },
});
```

A few consequences worth knowing:

- **Server-only.** It runs in Server Components / route handlers. Don't import it from a `"use client"` component — the call would happen in the browser and bypass the cache.
- **Cached for 24h per slug.** PokéAPI data is effectively static, so this keeps things fast and is friendly to their free service.
- **Identical requests within a single render are memoized** by Next/React, so you can call `getPokemon("pikachu")` from multiple components without de-duping yourself.

## Using it from a new page

```tsx
// app/some-route/page.tsx
import { getPokemon } from "@/lib/pokemon/pokeApi";
import { PokemonCard } from "@/components/PokemonCard";

export default async function Page() {
  const pokemon = await getPokemon("mewtwo");
  return <PokemonCard pokemon={pokemon} />;
}
```

For a search-style flow, accept `searchParams` (which is a `Promise` in Next 16):

```tsx
type SearchParams = Promise<{ name?: string }>;

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const { name } = await searchParams;
  const pokemon = await getPokemon(name ?? "pikachu");
  return <PokemonCard pokemon={pokemon} />;
}
```

Wrap the data-fetching component in `<Suspense>` (keyed on the query) if you want a streaming fallback instead of blocking navigation — see `app/pokedex/page.tsx` for the pattern.

## Extending to other endpoints

PokéAPI exposes many more resources: `/type/{name}`, `/ability/{name}`, `/move/{name}`, `/pokemon-species/{name}`, etc. To add a new endpoint:

1. Add an exported async helper to `lib/pokemon/pokeApi.ts` that fetches the URL with the same `next: { revalidate: 86400 }` option.
2. Define a narrow return type — map only the fields the UI needs, not the whole upstream payload.
3. Throw on `!res.ok` so callers handle "not found" explicitly.

## Attribution

PokéAPI data is free to use; the project credits them in the site footer (`app/layout.tsx`). Keep that credit in place if the footer is reworked. Pokémon and Pokémon character names are trademarks of Nintendo.
