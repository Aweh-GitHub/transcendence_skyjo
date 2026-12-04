import type { SkyjoSnapshot } from "@ft/contracts";
import {
  BOARD_COLUMNS,
  CARD_GAP_PX,
  CARD_HEIGHT_RATIO,
  HAND_OFFSET_X_PX,
  HAND_OFFSET_Y_PX,
  MY_CARD_WIDTH_PX,
  OPPONENT_CARD_WIDTH_PX,
} from "../table.constants";
import type { Point, SeatPlacement, TableLayout } from "../table.types";

// Middle of a slot, in pixels from the middle of its board.
function slotOffset(slotIndex: number, seat: SeatPlacement): Point {
  const width = seat.isFeatured ? MY_CARD_WIDTH_PX : OPPONENT_CARD_WIDTH_PX;
  const stepX = (width + CARD_GAP_PX) * seat.scale;
  const stepY = (width * CARD_HEIGHT_RATIO + CARD_GAP_PX) * seat.scale;
  const column = slotIndex % BOARD_COLUMNS;
  const row = Math.floor(slotIndex / BOARD_COLUMNS);
  const middleColumn = (BOARD_COLUMNS - 1) / 2;
  return { x: (column - middleColumn) * stepX, y: (row - 1) * stepY };
}

// The slot whose card was replaced between the two snapshots, or -1.
function changedSlot(before: SkyjoSnapshot, after: SkyjoSnapshot, playerId: string): number {
  const oldBoard = before.public.seats.find(seat => seat.playerId === playerId)?.board ?? [];
  const newBoard = after.public.seats.find(seat => seat.playerId === playerId)?.board ?? [];
  return newBoard.findIndex((card, index) => {
    const old = oldBoard[index];
    return old?.kind !== card.kind || old.value !== card.value;
  });
}

// Where the card now on top of the discard comes from, in pixels from the discard pile:
// the hand if it was thrown away, the slot it left if it was swapped. Null if it did not move.
export function discardOrigin(
  match: SkyjoSnapshot,
  previousMatch: SkyjoSnapshot | null,
  layout: TableLayout,
): Point | null {
  const before = previousMatch?.public.phase;
  if (before?.kind !== "turn" || before.step !== "resolve-draw" || !previousMatch) return null;
  const now = match.public.phase;
  if (now.kind === "turn" && now.step === "reveal") {
    const scale = layout.featuredScale;
    return { x: Math.round(HAND_OFFSET_X_PX * scale), y: Math.round(HAND_OFFSET_Y_PX * scale) };
  }
  const seat = layout.seats.find(placed => placed.playerId === before.playerId);
  if (!seat) return null;
  const slotIndex = changedSlot(previousMatch, match, before.playerId);
  const slot = slotIndex >= 0 ? slotOffset(slotIndex, seat) : { x: 0, y: 0 };
  return {
    x: Math.round(seat.table.x + slot.x),
    y: Math.round(seat.table.y + slot.y - layout.centerY),
  };
}
