import { mark, marks } from "./shade-tip";

const SPENDING = {
  labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  series: [
    { name: "Housing", step: 700, values: [980, 720, 460, 1480, 980, 460] },
    { name: "Food", step: 500, values: [720, 460, 520, 460, 720, 960] },
    { name: "Travel", step: 300, values: [460, 700, 210, 220, 700, 220] },
  ],
};
const VISITS = {
  labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  values: [3200, 4100, 3800, 5200, 4900, 6100, 6900, 6400, 7800, 8300, 8000, 9400],
};

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const fill = (step: number) => `var(--brand-${step})`;
export const money = (n: number) => `$${n.toLocaleString("en-US")}`;
export const SPENDING_TOTAL = sum(SPENDING.series.flatMap((s) => s.values));

const ACTIVE = "data-active:relative data-active:z-10 data-active:outline-2 data-active:outline-offset-2 data-active:outline-neutral-950";

export function StackedBars({ className = "h-56" }: { className?: string }) {
  const { labels, series } = SPENDING;
  const max = Math.max(...labels.map((_, i) => sum(series.map((s) => s.values[i]))));

  return (
    <div className="mt-auto pt-5">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-600">
        {series.map((s) => (
          <li key={s.name} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px]" style={{ background: fill(s.step) }} />
            {s.name}
          </li>
        ))}
      </ul>
      <div
        role="img"
        aria-label={`Stacked bar chart of spending per month. ${labels.map((m, i) => `${m}: ${series.map((s) => `${s.name} ${money(s.values[i])}`).join(", ")}`).join(". ")}.`}
        {...marks(series.length, -1)}
        className={`mt-4 flex border-b border-neutral-300 ${className}`}
      >
        {labels.map((m, i) => (
          <div key={m} className="flex h-full flex-1 flex-col-reverse items-center gap-[3px]">
            {series.map((s, n) => (
              <div
                key={s.name}
                {...mark(s.step)}
                className={`w-3/5 max-w-6 ${n === series.length - 1 ? "rounded-t" : ""} ${ACTIVE}`}
                style={{ height: `${(s.values[i] / max) * 96}%`, background: fill(s.step) }}
              />
            ))}
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-2 flex text-xs text-neutral-600">
        {labels.map((m) => (
          <span key={m} className="flex-1 text-center">
            {m}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Donut() {
  const parts = SPENDING.series.map((s) => ({ ...s, total: sum(s.values) }));
  let start = 0;
  return (
    <div className="mt-5 flex flex-1 flex-col items-center justify-between gap-6">
      <div
        role="img"
        aria-label={`Donut chart of spending by category. ${parts.map((p) => `${p.name} ${money(p.total)}`).join(", ")}.`}
        {...marks(1, 1)}
        className="relative w-full max-w-52 rounded-full"
      >
        <svg aria-hidden viewBox="0 0 120 120" className="w-full -rotate-90 fill-none">
          {parts.map((p) => {
            const share = (p.total / SPENDING_TOTAL) * 100;
            const arc = (
              <circle
                key={p.name}
                {...mark(p.step)}
                cx="60"
                cy="60"
                r="50"
                pathLength="100"
                stroke={fill(p.step)}
                strokeDasharray={`${share - 0.9} 100`}
                strokeDashoffset={-start}
                pointerEvents="stroke"
                className="transition-[stroke-width] [stroke-width:15] data-active:[stroke-width:19]"
              />
            );
            start += share;
            return arc;
          })}
        </svg>
        <p className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold">{money(SPENDING_TOTAL)}</span>
          <span className="text-xs text-neutral-600">6 months</span>
        </p>
      </div>
      <ul className="w-full divide-y divide-neutral-200 text-sm">
        {parts.map((p) => (
          <li key={p.name} className="flex items-center gap-2 py-2">
            <span className="size-2.5 rounded-[3px]" style={{ background: fill(p.step) }} />
            {p.name}
            <span className="numeric ml-auto font-semibold">{money(p.total)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AreaChart({ className = "h-52" }: { className?: string }) {
  const { labels, values } = VISITS;
  const max = 10000;
  const last = values.length - 1;
  const line = `M${values.map((v, i) => `${(i / last) * 100},${100 - (v / max) * 100}`).join(" L")}`;

  return (
    <div className="mt-5 grid grid-cols-[auto_1fr] gap-x-3 text-xs text-neutral-600">
      <div aria-hidden className={`numeric flex flex-col justify-between text-right leading-none ${className}`}>
        <span>10K</span>
        <span>5K</span>
        <span>0</span>
      </div>
      <div
        role="img"
        aria-label={`Line chart of visits per month. ${labels.map((m, i) => `${m} ${values[i].toLocaleString("en-US")}`).join(", ")}.`}
        {...marks(1, 1)}
        className={`relative ${className}`}
      >
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          {[0, 50, 100].map((y) => (
            <line key={y} x1="0" x2="100" y1={y} y2={y} vectorEffect="non-scaling-stroke" className="stroke-neutral-200" />
          ))}
          {/* The wash is the line's own colour, see-through, so both count as one mark. */}
          <g {...mark(600)} className="group">
            <path d={`${line} L100,100 L0,100 Z`} fill={fill(600)} fillOpacity="0.12" />
            <path d={line} fill="none" stroke={fill(600)} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="[stroke-width:2] group-data-active:[stroke-width:3]" />
          </g>
        </svg>
        <span
          className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-(--brand-600)"
          style={{ left: "100%", top: `${100 - (values[last] / max) * 100}%` }}
        />
      </div>
      <div aria-hidden className="col-start-2 mt-2 flex justify-between">
        {labels.map((m, i) => (
          <span key={m} className={i !== last && (i % 3 || i === 9) ? "max-sm:hidden" : ""}>
            {m}
          </span>
        ))}
      </div>
    </div>
  );
}

const CHANNELS = [
  ["Search", 42],
  ["Direct", 27],
  ["Social", 18],
  ["Email", 9],
  ["Referral", 4],
] as const;

export function ChannelBars() {
  return (
    <ul className="mt-5 flex flex-1 flex-col justify-around gap-4 text-sm">
      {CHANNELS.map(([name, share]) => (
        <li key={name}>
          <p className="flex justify-between">
            {name} <span className="numeric font-semibold">{share}%</span>
          </p>
          <div {...mark(600)} className={`mt-1.5 h-3 rounded-r bg-(--brand-600) ${ACTIVE}`} style={{ width: `${(share / CHANNELS[0][1]) * 100}%` }} />
        </li>
      ))}
    </ul>
  );
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/** Orders per day (rows) over eight weeks (columns). */
const ORDERS = [
  [4, 7, 6, 9, 12, 11, 14, 16],
  [6, 8, 9, 11, 10, 14, 15, 18],
  [5, 9, 11, 10, 13, 15, 17, 19],
  [8, 10, 12, 14, 15, 17, 18, 21],
  [11, 13, 14, 17, 18, 20, 22, 24],
  [9, 11, 10, 13, 14, 16, 17, 20],
  [2, 3, 5, 4, 6, 7, 9, 10],
];
const HEAT = [100, 200, 300, 500, 700];

export function Heatmap() {
  return (
    <div className="mt-5 flex flex-1 flex-col justify-between gap-4 text-xs text-neutral-600">
      <div
        role="img"
        aria-label={`Orders per weekday over eight weeks. ${DAYS.map((d, i) => `${d}: ${ORDERS[i].join(", ")}`).join(". ")}.`}
        {...marks(1, ORDERS[0].length)}
        className="flex flex-col gap-0.5"
      >
        {ORDERS.map((row, d) => (
          <div key={DAYS[d]} className="flex items-center gap-0.5">
            <span className="w-9">{DAYS[d]}</span>
            {row.map((n, w) => {
              const step = HEAT[Math.min(HEAT.length - 1, Math.floor(n / 5))];
              return <span key={w} {...mark(step)} className={`h-7 flex-1 rounded ${ACTIVE}`} style={{ background: fill(step) }} />;
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3">
        <span>Weeks 1 to 8</span>
        <span className="flex items-center gap-1">
          0
          {HEAT.map((s) => (
            <span key={s} className="size-3 rounded-[3px]" style={{ background: fill(s) }} />
          ))}
          20+
        </span>
      </div>
    </div>
  );
}
