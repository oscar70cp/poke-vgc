import {
  EFFECTIVENESS_COLORS,
  EFFECTIVENESS_LABEL,
} from "@/lib/types/effectivenessColors";
import { TYPE_COLORS } from "@/lib/types/typeColors";
import { POKEMON_TYPES, type Effectiveness } from "@/lib/types/types";

const LEGEND_ORDER: readonly Effectiveness[] = [2, 1, 0.5, 0];

export function TypeChartCaption() {
  return (
    <ul className="flex flex-col flex-wrap gap-x-4 gap-y-2 text-xs text-neutral-700 dark:text-neutral-300">
      {LEGEND_ORDER.map((value) => (
        <li key={value} className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`${EFFECTIVENESS_COLORS[value]} h-4 w-4 rounded-sm border border-neutral-600 dark:border-neutral-300`}
          />
          <span>{EFFECTIVENESS_LABEL[value]}</span>
        </li>
      ))}
    </ul>
  );
}

export function TypeCaption() {
  return (
    <ul className="flex flex-col flex-wrap gap-x-4 gap-y-2 text-xs text-neutral-700 dark:text-neutral-300">
      {POKEMON_TYPES.map((value) => (
        <li key={value} className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`${TYPE_COLORS[value]} h-4 w-4 rounded-sm border border-neutral-600 dark:border-neutral-300`}
          />
          <span className="cap">{TYPE_COLORS[value]}</span>
        </li>
      ))}
    </ul>
  );
}
