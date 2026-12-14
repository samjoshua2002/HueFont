export function SectionHeading({
  id,
  title,
  count,
  children,
}: {
  id: string;
  title: string;
  count?: number;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <h2 id={id} className="flex items-baseline gap-3">
        <span className="display text-[clamp(2.8rem,5vw,4.2rem)]">{title}</span>
        {count !== undefined && <span className="numeric text-xl font-light text-graphite">{count}</span>}
      </h2>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
