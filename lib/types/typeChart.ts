import { POKEMON_TYPES, type Effectiveness, type PokemonType } from "./types";

type AttackerMatchups = {
  superEffective?: readonly PokemonType[];
  notVeryEffective?: readonly PokemonType[];
  noEffect?: readonly PokemonType[];
};

const MATCHUPS: Record<PokemonType, AttackerMatchups> = {
  normal: {
    notVeryEffective: ["rock", "steel"],
    noEffect: ["ghost"],
  },
  fire: {
    superEffective: ["grass", "ice", "bug", "steel"],
    notVeryEffective: ["fire", "water", "rock", "dragon"],
  },
  water: {
    superEffective: ["fire", "ground", "rock"],
    notVeryEffective: ["water", "grass", "dragon"],
  },
  electric: {
    superEffective: ["water", "flying"],
    notVeryEffective: ["electric", "grass", "dragon"],
    noEffect: ["ground"],
  },
  grass: {
    superEffective: ["water", "ground", "rock"],
    notVeryEffective: ["fire", "grass", "poison", "flying", "bug", "dragon", "steel"],
  },
  ice: {
    superEffective: ["grass", "ground", "flying", "dragon"],
    notVeryEffective: ["fire", "water", "ice", "steel"],
  },
  fighting: {
    superEffective: ["normal", "ice", "rock", "dark", "steel"],
    notVeryEffective: ["poison", "flying", "psychic", "bug", "fairy"],
    noEffect: ["ghost"],
  },
  poison: {
    superEffective: ["grass", "fairy"],
    notVeryEffective: ["poison", "ground", "rock", "ghost"],
    noEffect: ["steel"],
  },
  ground: {
    superEffective: ["fire", "electric", "poison", "rock", "steel"],
    notVeryEffective: ["grass", "bug"],
    noEffect: ["flying"],
  },
  flying: {
    superEffective: ["grass", "fighting", "bug"],
    notVeryEffective: ["electric", "rock", "steel"],
  },
  psychic: {
    superEffective: ["fighting", "poison"],
    notVeryEffective: ["psychic", "steel"],
    noEffect: ["dark"],
  },
  bug: {
    superEffective: ["grass", "psychic", "dark"],
    notVeryEffective: ["fire", "fighting", "poison", "flying", "ghost", "steel", "fairy"],
  },
  rock: {
    superEffective: ["fire", "ice", "flying", "bug"],
    notVeryEffective: ["fighting", "ground", "steel"],
  },
  ghost: {
    superEffective: ["psychic", "ghost"],
    notVeryEffective: ["dark"],
    noEffect: ["normal"],
  },
  dragon: {
    superEffective: ["dragon"],
    notVeryEffective: ["steel"],
    noEffect: ["fairy"],
  },
  dark: {
    superEffective: ["psychic", "ghost"],
    notVeryEffective: ["fighting", "dark", "fairy"],
  },
  steel: {
    superEffective: ["ice", "rock", "fairy"],
    notVeryEffective: ["fire", "water", "electric", "steel"],
  },
  fairy: {
    superEffective: ["fighting", "dragon", "dark"],
    notVeryEffective: ["fire", "poison", "steel"],
  },
};

function effectivenessOf(attacker: PokemonType, defender: PokemonType): Effectiveness {
  const matchups = MATCHUPS[attacker];
  if (matchups.noEffect?.includes(defender)) return 0;
  if (matchups.superEffective?.includes(defender)) return 2;
  if (matchups.notVeryEffective?.includes(defender)) return 0.5;
  return 1;
}

function buildChart(): Record<PokemonType, Record<PokemonType, Effectiveness>> {
  const chart = {} as Record<PokemonType, Record<PokemonType, Effectiveness>>;
  for (const attacker of POKEMON_TYPES) {
    chart[attacker] = {} as Record<PokemonType, Effectiveness>;
    for (const defender of POKEMON_TYPES) {
      chart[attacker][defender] = effectivenessOf(attacker, defender);
    }
  }
  return chart;
}

export const TYPE_CHART = buildChart();
