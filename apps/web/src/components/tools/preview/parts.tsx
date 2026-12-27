/** Building blocks shared by the preview scenes. Colours come from the --brand-* and --on-* variables PalettePreview sets. */

export const PHOTOS = {
  team: "1522202176988-66273c2fd55f",
  desk: "1498050108023-c5249f4df085",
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
