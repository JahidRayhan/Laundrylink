import { OrderStatus } from "../types";

const STAGES: OrderStatus[] = [
  "Pending",
  "Shop Accepted",
  "Pickup Assigned",
  "Picked Up",
  "Processing",
  "Ready for Delivery",
  "Out for Delivery",
  "Completed",
];

const TERMINAL_NEGATIVE: OrderStatus[] = ["Cancelled", "Rejected", "Disputed"];

// A small clothespin glyph, drawn once and recolored per stage via `fill`/`stroke`.
function Clip({ state }: { state: "done" | "current" | "upcoming" }) {
  const color =
    state === "done" ? "#2D5DA1" : state === "current" ? "#E8A33D" : "#C7CEDA";

  return (
    <svg width="16" height="20" viewBox="0 0 16 20" fill="none" className="drop-shadow-sm">
      <rect x="2" y="2" width="12" height="16" rx="3" fill={color} />
      <line x1="8" y1="2" x2="8" y2="18" stroke="#FAFBFC" strokeWidth="1.5" />
      <circle cx="8" cy="6" r="1.6" fill="#FAFBFC" />
    </svg>
  );
}

export default function StatusStepper({ status }: { status: OrderStatus }) {
  if (TERMINAL_NEGATIVE.includes(status)) {
    return (
      <div className="flex items-center gap-2 py-2">
        <div className="w-2 h-2 rounded-full bg-danger" />
        <span className="text-sm font-medium text-danger">{status}</span>
      </div>
    );
  }

  const currentIndex = STAGES.indexOf(status);

  return (
    <div className="w-full py-3">
      {/* the line itself */}
      <div className="relative flex items-center">
        <div className="absolute left-0 right-0 h-[2px] bg-line" style={{ top: "6px" }} />
        <div
          className="absolute left-0 h-[2px] bg-denim-500 transition-all"
          style={{
            top: "6px",
            width:
              currentIndex <= 0
                ? "0%"
                : `${(currentIndex / (STAGES.length - 1)) * 100}%`,
          }}
        />
        <div className="relative flex justify-between w-full">
          {STAGES.map((stage, i) => {
            const state = i < currentIndex ? "done" : i === currentIndex ? "current" : "upcoming";
            return (
              <div key={stage} className="flex flex-col items-center" style={{ width: `${100 / STAGES.length}%` }}>
                <Clip state={state} />
                <span
                  className={`mt-2 text-[10px] font-mono text-center leading-tight ${
                    state === "upcoming" ? "text-ink-soft/50" : "text-ink-soft"
                  } ${state === "current" ? "font-semibold text-marigold-500" : ""}`}
                >
                  {stage}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
