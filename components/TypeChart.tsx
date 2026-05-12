import { EFFECTIVENESS_COLORS } from "@/lib/types/effectivenessColors";
import {
  POKEMON_TYPES,
  type Effectiveness,
  type PokemonType,
} from "@/lib/types/types";
import { TYPE_CHART } from "@/lib/types/typeChart";
import { TYPE_COLORS } from "@/lib/types/typeColors";
import { TypeChartCaption } from "./TypeChartCaption";

const CELL_SIZE = "h-10 w-10";

export function TypeChart() {
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="table-fixed border-separate border-spacing-px bg-neutral-300 text-xs">
          <caption className="caption-top mb-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Pokémon type effectiveness — rows attack columns
          </caption>
          <thead>
            <tr>
              <CornerHeader />
              {POKEMON_TYPES.map((defender) => (
                <TypeHeader key={defender} type={defender} scope="col" />
              ))}
            </tr>
          </thead>
          <tbody>
            {POKEMON_TYPES.map((attacker) => (
              <tr key={attacker}>
                <TypeHeader type={attacker} scope="row" />
                {POKEMON_TYPES.map((defender) => (
                  <EffectivenessCell
                    key={defender}
                    attacker={attacker}
                    defender={defender}
                    value={TYPE_CHART[attacker][defender]}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TypeChartCaption />
    </div>
  );
}

function CornerHeader() {
  return (
    <th
      aria-label="Rows: attacker. Columns: defender."
      className={`${CELL_SIZE} relative bg-neutral-100`}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full text-neutral-400"
        preserveAspectRatio="none"
        viewBox="0 0 1 1"
      >
        <line x1="0" y1="0" x2="1" y2="1" stroke="currentColor" strokeWidth="0.04" />
      </svg>
      <span className="absolute right-1 top-0.5 text-[8px] font-medium text-neutral-700">
        Def
      </span>
      <span className="absolute bottom-0.5 left-1 text-[8px] font-medium text-neutral-700">
        Atk
      </span>
    </th>
  );
}

function TypeHeader({ type, scope }: { type: PokemonType; scope: "col" | "row" }) {
  return (
    <th
      scope={scope}
      className={`${TYPE_COLORS[type]} ${CELL_SIZE} px-1 font-medium text-white`}
    >
      <span className="block truncate text-center text-[10px] capitalize">{type}</span>
    </th>
  );
}

type EffectivenessCellProps = {
  attacker: PokemonType;
  defender: PokemonType;
  value: Effectiveness;
};

function EffectivenessCell({ attacker, defender, value }: EffectivenessCellProps) {
  return (
    <td
      className={`${EFFECTIVENESS_COLORS[value]} ${CELL_SIZE}`}
      aria-label={`${attacker} vs ${defender}: ${value}× damage`}
    />
  );
}
