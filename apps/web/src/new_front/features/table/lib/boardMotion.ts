import type { SkyjoPhase } from "@ft/contracts";
import type { BoardMotion } from "../table.types";

// A card that changes during setup is being dealt. One that changes right after a player
// held a drawn card was placed from the hand. Any other change is a card turned over.
export function boardMotion(phase: SkyjoPhase, previousPhase: SkyjoPhase | null): BoardMotion {
  if (phase.kind === "setup") return "deal";
  const wasHolding = previousPhase?.kind === "turn" && previousPhase.step === "resolve-draw";
  return wasHolding ? "place" : null;
}
