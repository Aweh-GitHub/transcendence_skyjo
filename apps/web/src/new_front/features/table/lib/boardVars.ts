import { DECK_OFFSET_X_PX, HAND_OFFSET_X_PX, HAND_OFFSET_Y_PX } from "../table.constants";
import type { BoardVars, SeatPlacement, TableLayout } from "../table.types";

// CSS variables for the card animations of one board: where the deck and the hand are,
// seen from the middle of the board, and the seat's rank so cards are dealt one at a time.
export function boardVars(seat: SeatPlacement, layout: TableLayout, seatIndex: number): BoardVars {
  const deckX = DECK_OFFSET_X_PX * layout.featuredScale;
  const handX = HAND_OFFSET_X_PX * layout.featuredScale;
  const centerY = Math.round(layout.centerY - seat.table.y);
  const handY = Math.round(centerY + HAND_OFFSET_Y_PX * layout.featuredScale);
  return {
    "deal-x": `${Math.round(deckX - seat.table.x)}px`,
    "deal-y": `${centerY}px`,
    "hand-x": `${Math.round(handX - seat.table.x)}px`,
    "hand-y": `${handY}px`,
    "deal-seat": seatIndex,
    "deal-seats": layout.seats.length,
  };
}
