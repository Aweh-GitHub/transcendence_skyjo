import type { SkyjoPublicSeat } from "@ft/contracts";
import { CardGrid } from "../../../shared/components/CardGrid";
import { Pin } from "../../../shared/components/Pin";
import { PlayerTable } from "../../../shared/components/PlayerTable";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { cssVars } from "../../../shared/lib/cssVars";
import { isSlotPlayable } from "../lib/turnView";
import type { BoardMotion, BoardVars, SeatPlacement, TurnView } from "../table.types";

type SeatTableProps = {
  seat: SkyjoPublicSeat;
  placement: SeatPlacement;
  board: { vars: BoardVars; motion: BoardMotion };
  turn: TurnView | null;
  onSlotClick: (slotIndex: number) => void;
};

// One player's table and board. `turn` is given only for the viewer's own seat.
export function SeatTable({ seat, placement, board, turn, onSlotClick }: SeatTableProps) {
  const { t } = useTranslation();

  const size = placement.isFeatured ? "mine" : "opponent";
  const label = turn ? t("yourCards") : t("playerCards", { name: seat.username });
  const scaleStyle = cssVars({ scale: placement.scale });
  const { table, tableDepth } = placement;

  function canPlaySlot(slotIndex: number): boolean {
    return turn !== null && isSlotPlayable(seat.board[slotIndex], turn);
  }

  return (
    <>
      <Pin x={table.x} y={table.y} layer="table" depth={tableDepth}>
        <div className="nf-fade-in nf-fade-in--late" style={scaleStyle}>
          <PlayerTable size={size} />
        </div>
      </Pin>
      <Pin x={table.x} y={table.y} layer="cards" depth={tableDepth}>
        <div className="nf-deal" style={cssVars({ scale: placement.scale, ...board.vars })}>
          <CardGrid
            cards={seat.board}
            size={size}
            label={label}
            motion={board.motion}
            isSlotPlayable={canPlaySlot}
            onSlotClick={onSlotClick}
          />
        </div>
      </Pin>
    </>
  );
}
