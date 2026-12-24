import { zones } from "./zones";

export default function ProgressBar({ active, onJump }: { active: number; onJump: (index: number) => void }) {
  return (
    <nav
      aria-label="Jump to a place"
      className="pointer-events-auto flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-t-2 border-[#32345c] bg-[#0b0c1d] px-2 py-2 md:justify-center"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      {zones.map((zone, i) => (
        <button
          key={zone.id}
          type="button"
          onClick={() => onJump(i)}
          aria-current={i === active ? "step" : undefined}
          ref={(el) => {
            // Keep the current stop in view when the bar is wider than the phone
            if (i === active) el?.parentElement?.scrollTo({ left: el.offsetLeft - el.parentElement.clientWidth / 2 });
          }}
          className={`min-h-10 shrink-0 cursor-pointer border-2 px-3 font-mono text-[11px] font-bold uppercase ${
            i === active
              ? "border-[#E3000F] bg-[#E3000F] text-white"
              : "border-[#32345c] text-[#c9cbe6] hover:border-[#40e0ff]"
          }`}
        >
          {zone.label}
        </button>
      ))}
    </nav>
  );
}
