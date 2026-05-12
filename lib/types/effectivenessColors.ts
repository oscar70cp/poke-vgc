import type { Effectiveness } from "./types";

export const EFFECTIVENESS_COLORS: Record<Effectiveness, string> = {
  0: "bg-neutral-900",
  0.125: "bg-red-950",
  0.25: "bg-red-900",
  0.5: "bg-red-700",
  1: "bg-white",
  2: "bg-green-700",
  4: "bg-green-900",
  8: "bg-emerald-950",
};

export const EFFECTIVENESS_LABEL: Record<Effectiveness, string> = {
  0: "No effect (0×)",
  0.125: "Barely effective (⅛×)",
  0.25: "Extremely not effective (¼×)",
  0.5: "Not very effective (½×)",
  1: "Normal (1×)",
  2: "Super effective (2×)",
  4: "Extremely super effective (4×)",
  8: "Devastating (8×)",
};
