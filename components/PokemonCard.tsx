import { TYPE_COLORS } from "@/lib/types/typeColors";
import { statLabel, type Pokemon } from "@/lib/types/pokeApi";

const MAX_STAT = 255;

export function PokemonCard({ pokemon }: { pokemon: Pokemon }) {
  const image = pokemon.artworkUrl ?? pokemon.spriteUrl;
  const total = pokemon.stats.reduce((sum, s) => sum + s.value, 0);
  const t1 = pokemon.types[0];
  const t2 = pokemon.types[1] ?? t1;
  const gradientStyle = {
    "--card-type-1": `var(--color-type-${t1}-500)`,
    "--card-type-2": `var(--color-type-${t2}-500)`,
  } as React.CSSProperties;

  return (
    <article
      style={gradientStyle}
      className="card-type-gradient flex flex-col gap-6 rounded-lg border border-neutral-200 p-6 shadow-sm dark:border-neutral-800 sm:flex-row"
    >
      <div className="flex flex-col items-center gap-3 sm:w-56">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={pokemon.name}
            width={192}
            height={192}
            className="h-48 w-48 object-contain"
          />
        ) : (
          <div className="h-48 w-48 rounded bg-neutral-100 dark:bg-neutral-900" />
        )}
        <div className="text-center">
          <p className="text-xs text-neutral-500">
            #{pokemon.id.toString().padStart(4, "0")}
          </p>
          <h2 className="text-xl font-semibold capitalize">{pokemon.name}</h2>
          <ul className="mt-2 flex justify-center gap-1.5">
            {pokemon.types.map((t) => (
              <li
                key={t}
                className={`${TYPE_COLORS[t]} rounded px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-white shadow-sm`}
              >
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex-1 space-y-5">
        <dl className="grid grid-cols-3 gap-3 text-sm">
          <div>
            <dt className="text-xs uppercase tracking-wide text-neutral-500">
              Height
            </dt>
            <dd className="font-medium">{pokemon.heightM.toFixed(1)} m</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-neutral-500">
              Weight
            </dt>
            <dd className="font-medium">{pokemon.weightKg.toFixed(1)} kg</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-neutral-500">
              Base XP
            </dt>
            <dd className="font-medium">{pokemon.baseExperience}</dd>
          </div>
        </dl>

        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Base stats
          </h3>
          <ul className="space-y-1.5">
            {pokemon.stats.map((s) => (
              <li key={s.name} className="grid grid-cols-[6rem_3rem_1fr] items-center gap-2 text-sm">
                <span className="text-neutral-600 dark:text-neutral-400">
                  {statLabel(s.name)}
                </span>
                <span className="text-right font-mono tabular-nums">
                  {s.value}
                </span>
                <span
                  className="h-2 rounded-full bg-neutral-200 dark:bg-neutral-800"
                  aria-hidden="true"
                >
                  <span
                    className="block h-full rounded-full bg-emerald-500"
                    style={{ width: `${(s.value / MAX_STAT) * 100}%` }}
                  />
                </span>
              </li>
            ))}
            <li className="grid grid-cols-[6rem_3rem_1fr] items-center gap-2 border-t border-neutral-200 pt-1.5 text-sm font-medium dark:border-neutral-800">
              <span>Total</span>
              <span className="text-right font-mono tabular-nums">{total}</span>
              <span />
            </li>
          </ul>
        </section>

        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Abilities
          </h3>
          <ul className="flex flex-wrap gap-2">
            {pokemon.abilities.map((a) => (
              <li
                key={a.name}
                className="rounded border border-neutral-300 px-2 py-0.5 text-sm capitalize dark:border-neutral-700"
              >
                {a.name.replace(/-/g, " ")}
                {a.hidden && (
                  <span className="ml-1 text-xs text-neutral-500">(hidden)</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
