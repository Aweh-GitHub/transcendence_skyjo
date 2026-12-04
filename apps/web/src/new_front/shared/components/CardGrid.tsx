import type { SkyjoPublicCard } from "@ft/contracts";
import { useTranslation } from "../hooks/useTranslation";
import { cardLabel } from "../lib/cardLabel";
import type { CardSize } from "../shared.types";
import { CardSlot } from "./CardSlot";
import "../styles/cards.css";

type CardGridProps = {
  cards: readonly SkyjoPublicCard[];
  size: CardSize;
  label: string;
  motion?: "deal" | "place" | null;
  isSlotPlayable?: (slotIndex: number) => boolean;
  onSlotClick?: (slotIndex: number) => void;
};

// A 4 x 3 player board. A slot is a button only while it can be played.
// `motion` says how cards that appear now arrive: dealt from the deck, or placed from the
// hand. The parent gives the two starting points as CSS variables (--deal-*, --hand-*).
export function CardGrid({
  cards,
  size,
  label,
  motion = null,
  isSlotPlayable,
  onSlotClick,
}: CardGridProps) {
  const { t } = useTranslation();

  // The slot index is the card's identity for the server, so it is a stable key.
  const slots = cards.map((card, slotIndex) => ({ card, slotIndex }));
  const dealClass = motion === "deal" ? " nf-card-grid--deal" : "";
  const className = `nf-card-grid nf-card-grid--${size}${dealClass}`;

  function clickHandler(slotIndex: number): (() => void) | undefined {
    if (!onSlotClick || !isSlotPlayable?.(slotIndex)) return undefined;
    return () => onSlotClick(slotIndex);
  }

  return (
    <div className={className} role="group" aria-label={label}>
      {slots.map(({ card, slotIndex }) => (
        <CardSlot
          key={slotIndex}
          card={card}
          size={size}
          label={cardLabel(card, t)}
          isPlacing={motion === "place"}
          onClick={clickHandler(slotIndex)}
        />
      ))}
    </div>
  );
}
