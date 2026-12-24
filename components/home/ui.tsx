export function Section({ id, children, className = "" }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`px-5 py-16 sm:px-8 md:py-24 ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

export function Title({ children, note }: { children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="mb-10 grid items-end gap-4 md:grid-cols-[1.4fr_1fr]">
      <h2 className="font-pixel text-6xl leading-[0.88] text-balance sm:text-7xl md:text-8xl">{children}</h2>
      {note && <p className="max-w-md text-lg text-soft md:justify-self-end">{note}</p>}
    </div>
  );
}

/** A desktop-style window around a picture. */
export function Window({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="px-box overflow-hidden bg-ink">
      <div className="flex items-center justify-between px-3 py-1.5 font-pixel text-xl text-white">
        <span>{name}</span>
        <span aria-hidden="true" className="flex gap-1.5">
          <i className="size-2.5 bg-[#76ad58]" /><i className="size-2.5 bg-[#ffd685]" /><i className="size-2.5 bg-[#f28fbc]" />
        </span>
      </div>
      <div className="relative aspect-[16/10] overflow-hidden">{children}</div>
    </div>
  );
}

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <li className="px-box px-thin bg-card px-2.5 py-1">
      <b className="font-pixel text-xl font-medium text-bloom">{value}</b> <span className="text-sm text-soft">{label}</span>
    </li>
  );
}
