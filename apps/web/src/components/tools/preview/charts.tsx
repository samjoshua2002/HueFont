import { mark, marks } from "./shade-tip";

const ENERGY = {
  labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"],
  series: [
    { name: "Heating", step: 700, values: [210, 190, 150, 90, 50, 30, 25, 30] },
    { name: "Appliances", step: 500, values: [90, 85, 95, 90, 100, 110, 120, 115] },
    { name: "Lighting", step: 300, values: [70, 60, 50, 40, 30, 25, 25, 35] },
  ],
};
const VISITS = {
  labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  values: [3200, 4100, 3800, 5200, 4900, 6100, 6900, 6400, 7800, 8300, 8000, 9400],
};

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const fill = (step: number) => `var(--brand-${step})`;

const ACTIVE = "data-active:relative data-active:z-10 data-active:outline-2 data-active:outline-offset-2 data-active:outline-neutral-950";

/** Layers that add up, so the top edge is the total. */
export function EnergyLayers() {
  const { labels, series } = ENERGY;
  const last = labels.length - 1;
  const max = 400;
  const edge = (upTo: number) => labels.map((_, i) => `${(i / last) * 100},${100 - (sum(series.slice(0, upTo).map((s) => s.values[i])) / max) * 100}`);

  return (
    <div className="mt-5 flex flex-1 flex-col text-xs text-neutral-600">
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {series.map((s) => (
          <li key={s.name} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px]" style={{ background: fill(s.step) }} />
            {s.name}
          </li>
        ))}
      </ul>
      <div
        role="img"
        aria-label={`Stacked area chart of energy used per month, in kilowatt hours. ${labels.map((m, i) => `${m}: ${series.map((s) => `${s.name} ${s.values[i]}`).join(", ")}`).join(". ")}.`}
        {...marks(1, -1)}
        className="relative mt-4 min-h-52 flex-1 border-b border-neutral-300"
      >
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
          {series.map((s, n) => (
            <path
              key={s.name}
              {...mark(s.step)}
              d={`M${edge(n + 1).join(" L")} L${edge(n).reverse().join(" L")} Z`}
              fill={fill(s.step)}
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              className="stroke-white data-active:opacity-85"
            />
          ))}
        </svg>
      </div>
      <div aria-hidden className="mt-2 flex justify-between">
        {labels.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
    </div>
  );
}

const COMMUTE = [
  { name: "Bike", step: 800, share: 38 },
  { name: "Train", step: 600, share: 29 },
  { name: "Walk", step: 400, share: 21 },
  { name: "Car", step: 200, share: 12 },
];

/** A hundred cells, one for each percent. */
export function CommuteGrid() {
  const cells = COMMUTE.flatMap(({ step, share }) => Array<number>(share).fill(step));
  return (
    <div className="mt-5 flex flex-1 flex-col justify-between gap-5">
      <div
        role="img"
        aria-label={`Grid chart of how people get to work. ${COMMUTE.map((c) => `${c.name} ${c.share}%`).join(", ")}.`}
        {...marks(1, 10)}
        className="grid grid-cols-10 gap-1"
      >
        {cells.map((step, i) => (
          <span key={i} {...mark(step)} className={`aspect-[3/2] rounded-[5px] ${ACTIVE}`} style={{ background: fill(step) }} />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-5 gap-y-2 text-sm">
        {COMMUTE.map((c) => (
          <li key={c.name} className="flex items-center gap-2">
            <span className="size-2.5 rounded-[3px]" style={{ background: fill(c.step) }} />
            {c.name}
            <span className="numeric ml-auto font-semibold">{c.share}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const WEEK = [
  ["Thu", 7, 14],
  ["Fri", 8, 17],
  ["Sat", 11, 21],
  ["Sun", 12, 22],
  ["Mon", 9, 18],
  ["Tue", 6, 13],
  ["Wed", 5, 11],
] as const;

/** Each day's low to high. Warmer days are drawn in a lighter shade, as this sits on a dark card. */
export function WeekRanges() {
  const [min, max] = [4, 23];
  return (
    <div
      role="img"
      aria-label={`Temperatures this week. ${WEEK.map(([day, low, high]) => `${day} ${low} to ${high} degrees`).join(", ")}.`}
      {...marks(1, 1)}
      className="flex min-h-52 min-w-0 flex-1 gap-1 rounded-2xl text-sm outline-offset-4 focus-visible:outline-(--brand-100)"
    >
      {WEEK.map(([day, low, high]) => {
        const step = high >= 20 ? 200 : high >= 15 ? 400 : 500;
        return (
          <div key={day} className="flex min-w-0 flex-1 flex-col items-center gap-2">
            <span className="font-semibold">{high}°</span>
            <span className="relative w-full flex-1">
              <span
                {...mark(step)}
                className="absolute left-1/2 w-4 -translate-x-1/2 rounded-full data-active:outline-2 data-active:outline-offset-2 data-active:outline-(--brand-100)"
                style={{ top: `${((max - high) / (max - min)) * 100}%`, bottom: `${((low - min) / (max - min)) * 100}%`, background: fill(step) }}
              />
            </span>
            <span className="text-(--brand-200)">{low}°</span>
            <span>{day}</span>
          </div>
        );
      })}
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
        className="flex flex-1 flex-col gap-0.5"
      >
        {ORDERS.map((row, d) => (
          <div key={DAYS[d]} className="flex min-h-7 flex-1 items-center gap-0.5">
            <span className="w-9">{DAYS[d]}</span>
            {row.map((n, w) => {
              const step = HEAT[Math.min(HEAT.length - 1, Math.floor(n / 5))];
              return <span key={w} {...mark(step)} className={`h-full flex-1 rounded ${ACTIVE}`} style={{ background: fill(step) }} />;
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
