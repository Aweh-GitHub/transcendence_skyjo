import type { ReactNode } from "react";
import type { SkyjoSnapshot } from "@ft/contracts";
import { Pin } from "../../../shared/components/Pin";
import { cssVars } from "../../../shared/lib/cssVars";
import { useTableLayout } from "../hooks/useTableLayout";
import { useTurn } from "../hooks/useTurn";
import { usePreviousMatch } from "../hooks/usePreviousMatch";
import { boardMotion } from "../lib/boardMotion";
import { boardVars } from "../lib/boardVars";
import { ScoreHud } from "./ScoreHud";
import { SeatTable } from "./SeatTable";
import "../table.css";

type TableViewProps = {
  match: SkyjoSnapshot;
  children: ReactNode;
};

// Every table and board of the match. `children` is what stands in the middle.
export function TableView({ match, children }: TableViewProps) {
  const { seats, layout } = useTableLayout(match);
  const { turn, sendCommand } = useTurn(match);
  const { previousMatch } = usePreviousMatch(match);

  const viewerId = match.you?.playerId ?? null;
  const motion = boardMotion(match.public.phase, previousMatch?.public.phase ?? null);
  const placedSeats = layout.seats.flatMap((placement, index) => {
    const seat = seats.find(candidate => candidate.playerId === placement.playerId);
    const vars = boardVars(placement, layout, index);
    return seat ? [{ seat, placement, vars }] : [];
  });

  function handleSlotClick(slotIndex: number) {
    if (turn.slotAction === "swap") sendCommand({ type: "swap", slotIndex });
    if (turn.slotAction === "reveal") sendCommand({ type: "reveal", slotIndex });
  }

  return (
    <>
      {placedSeats.map(({ seat, placement, vars }) => (
        <SeatTable
          key={seat.playerId}
          seat={seat}
          placement={placement}
          board={{ vars, motion }}
          turn={seat.playerId === viewerId ? turn : null}
          onSlotClick={handleSlotClick}
        />
      ))}
      <Pin x={0} y={layout.centerY} layer="center">
        <div
          className="nf-table-center nf-fade-in"
          style={cssVars({ scale: layout.featuredScale })}
        >
          {children}
        </div>
      </Pin>
      <ScoreHud match={match} turn={turn} />
    </>
  );
}
