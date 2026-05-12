import Link from "next/link";
import { notFound } from "next/navigation";
import { PokemonCard } from "@/components/PokemonCard";
import { getPokemon } from "@/lib/types/pokeApi";

export default async function PokemonDetailPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const slug = decodeURIComponent(name).toLowerCase();

  let pokemon;
  try {
    pokemon = await getPokemon(slug);
  } catch {
    notFound();
  }

  return (
    <main className="min-h-screen p-8 space-y-6">
      <Link
        href="/pokedex"
        className="inline-block text-sm text-neutral-500 underline hover:text-neutral-700 dark:hover:text-neutral-300"
      >
        ← Back to Pokédex
      </Link>
      <PokemonCard pokemon={pokemon} />
    </main>
  );
}
