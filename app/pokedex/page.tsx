import { PokedexBrowser } from "@/components/PokedexBrowser";
import { getAllPokemon } from "@/lib/types/pokeApi";

export default async function PokedexPage() {
  const pokemons = await getAllPokemon();

  return (
    <main className="min-h-screen p-8 space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Pokédex</h1>
      </header>
      <PokedexBrowser pokemons={pokemons} />
    </main>
  );
}
