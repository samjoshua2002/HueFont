/** Building blocks shared by the preview scenes. Colours come from the --brand-* and --on-* variables PalettePreview sets. */

export const PHOTOS = {
  laptop: "1486312338219-ce68d2c6f44d",
  headset: "1593508512255-86ab42a8e620",
  team: "1522202176988-66273c2fd55f",
  desk: "1498050108023-c5249f4df085",
  meeting: "1600880292203-757bb62b4baf",
  budget: "1554224155-6726b3ff858f",
  office: "1497366216548-37526070297c",
} as const;

/** Decorative: if a photo can't load, the tinted box behind it still holds the layout. */
export function Photo({ name, className = "" }: { name: keyof typeof PHOTOS; className?: string }) {
  return (
    <div className={`overflow-hidden bg-(--brand-200) ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash requires hotlinking its own URLs */}
      <img
        src={`https://images.unsplash.com/photo-${PHOTOS[name]}?auto=format&fit=crop&w=800&q=70`}
        alt=""
        loading="lazy"
        className="size-full object-cover"
      />
    </div>
  );
}

export function Panel({ title, note, className = "", children }: { title?: string; note?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={`flex min-w-0 flex-col rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm ${className}`}>
      {title && <p className="text-lg font-medium leading-snug">{title}</p>}
      {note && <p className="text-sm text-neutral-600">{note}</p>}
      {children}
    </div>
  );
}

const TINTS = {
  100: "border-(--brand-200) bg-(--brand-100) [--ring:var(--brand-200)]",
  200: "border-(--brand-300) bg-(--brand-200) [--ring:var(--brand-300)]",
  300: "border-(--brand-400) bg-(--brand-300) [--ring:var(--brand-400)]",
} as const;

/** A photo and a large line of text on a tinted card with rings behind them. */
export function TintedCard({ tint, photo, children }: { tint: keyof typeof TINTS; photo: keyof typeof PHOTOS; children: React.ReactNode }) {
  return (
    <div className={`relative isolate flex min-w-0 flex-col overflow-hidden rounded-3xl border p-5 text-(--brand-900) shadow-sm ${TINTS[tint]}`}>
      <svg aria-hidden viewBox="0 0 380 480" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 -z-10 size-full fill-none stroke-(--ring)">
        {[60, 140, 220, 300, 380].map((r) => (
          <circle key={r} cx="260" cy="480" r={r} />
        ))}
      </svg>
      <Photo name={photo} className="h-64 rounded-2xl" />
      <p className="mt-auto max-w-[11ch] pb-3 pt-10 text-[2.6rem] font-medium leading-[1.05] tracking-tight">{children}</p>
    </div>
  );
}

/** The made-up brand used across the scenes. */
export function Mark({ className = "size-7" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className={`shrink-0 fill-current ${className}`}>
      <path d="M4 4h10v10H4zM18 4a10 10 0 0 1 10 10H18zM4 18h10v10A10 10 0 0 1 4 18zM18 23a5 5 0 1 0 10 0 5 5 0 0 0-10 0z" />
    </svg>
  );
}

/** Looks like a button but isn't one: these sit inside pictures of pages, where nothing should be clickable. */
export function FakeButton({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <span className={`inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-semibold ${className}`}>{children}</span>;
}
