import type { PokemonType } from "./types";

export type AbilityEffect = {
  type: PokemonType;
  kind: "nullify" | "halve" | "double";
};

export type Ability = {
  id: string;
  name: string;
  description: string;
  effects: readonly AbilityEffect[];
};

export const ABILITIES: readonly Ability[] = [
  {
    id: "levitate",
    name: "Levitate",
    description: "Immune to Ground-type attacks.",
    effects: [{ type: "ground", kind: "nullify" }],
  },
  {
    id: "flash-fire",
    name: "Flash Fire",
    description: "Immune to Fire-type attacks.",
    effects: [{ type: "fire", kind: "nullify" }],
  },
  {
    id: "volt-absorb",
    name: "Volt Absorb",
    description: "Immune to Electric-type attacks.",
    effects: [{ type: "electric", kind: "nullify" }],
  },
  {
    id: "water-absorb",
    name: "Water Absorb",
    description: "Immune to Water-type attacks.",
    effects: [{ type: "water", kind: "nullify" }],
  },
  {
    id: "sap-sipper",
    name: "Sap Sipper",
    description: "Immune to Grass-type attacks.",
    effects: [{ type: "grass", kind: "nullify" }],
  },
  {
    id: "thick-fat",
    name: "Thick Fat",
    description: "Halves damage from Fire and Ice.",
    effects: [
      { type: "fire", kind: "halve" },
      { type: "ice", kind: "halve" },
    ],
  },
  {
    id: "heatproof",
    name: "Heatproof",
    description: "Halves damage from Fire.",
    effects: [{ type: "fire", kind: "halve" }],
  },
  {
    id: "fluffy",
    name: "Fluffy",
    description: "Doubles damage taken from Fire.",
    effects: [{ type: "fire", kind: "double" }],
  },
];
