"use client";

interface PinMarkerProps {
  pinId?: string;
  index: number;
  xPos: number;
  yPos: number;
  active: boolean;
  onSelect: () => void;
}

export function PinMarker({
  pinId,
  index,
  xPos,
  yPos,
  active,
  onSelect,
}: PinMarkerProps) {
  return (
    <button
      type="button"
      data-pin-id={pinId}
      aria-label={`Open feedback pin ${index}`}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      style={{ left: `${xPos}%`, top: `${yPos}%` }}
      className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-pin-active text-on-pin-active flex items-center justify-center transition-transform duration-state-change hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer ${
        active ? "scale-125 ring-2 ring-primary" : "ring-2 ring-surface"
      }`}
    >
      <span className="font-label text-label-sm">{index}</span>
    </button>
  );
}
