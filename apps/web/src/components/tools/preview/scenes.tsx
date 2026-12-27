"use client";

import { useState } from "react";
import { ArrowUpRight, Bell, Check, ChartPie, Heart, House, MessageCircle, Plus, Search, Settings, Users, Wallet } from "lucide-react";
import { SHADE_STEPS, type Shade } from "@huefont/core";
import { CopyButton } from "@/components/copy-button";
import { AreaChart, ChannelBars, Donut, Heatmap, money, SPENDING_TOTAL, StackedBars } from "./charts";
import { FakeButton, Mark, Panel, Photo, TintedCard } from "./parts";

const THREE = "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3";

const POSTS = [
  ["budget", "A calmer way to plan your month", "6 min"],
  ["desk", "Set up a desk you want to sit at", "4 min"],
  ["meeting", "Shorter meetings, better decisions", "8 min"],
] as const;

export function Cards() {
  return (
    <div className={THREE}>
      <TintedCard tint={100} photo="budget">Plan your spending</TintedCard>
      <Panel>
        <p className="flex items-start justify-between text-lg font-medium">
          Spending
          <span className="grid size-8 place-items-center rounded-full bg-(--brand-100) text-(--brand-800)">
            <ArrowUpRight size={18} aria-hidden />
          </span>
        </p>
        <p className="text-3xl font-medium tracking-tight">{money(SPENDING_TOTAL)}</p>
        <StackedBars />
      </Panel>
      <TintedCard tint={300} photo="headset">Step inside</TintedCard>
      <Panel title="By category">
        <Donut />
      </Panel>
      <TintedCard tint={200} photo="team">Work better together</TintedCard>
      <Panel title="Journal">
        <ul className="mt-5 flex flex-1 flex-col justify-between gap-5">
          {POSTS.map(([photo, title, time]) => (
            <li key={title} className="flex items-center gap-4">
              <Photo name={photo} className="size-24 shrink-0 rounded-2xl" />
              <div>
                <p className="text-lg font-medium leading-snug">{title}</p>
                <p className="mt-1 text-sm text-(--brand-700)">{time} read</p>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export function Website() {
  return (
    <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
      <div className="flex items-center gap-6 px-5 py-4 text-sm font-medium sm:px-10">
        <span className="flex items-center gap-2 text-lg font-semibold text-(--brand-700)">
          <Mark /> Fieldnote
        </span>
        <span className="ml-auto max-md:hidden">Product</span>
        <span className="max-md:hidden">Pricing</span>
        <span className="max-md:hidden">Journal</span>
        <FakeButton className="bg-(--brand-600) text-(--on-brand-600) max-md:ml-auto">Start free</FakeButton>
      </div>
      <div className="grid items-center gap-8 bg-(--brand-100) px-5 py-10 sm:px-10 sm:py-14 lg:grid-cols-2">
        <div>
          <span className="rounded-full bg-(--brand-200) px-3 py-1 text-sm font-medium text-(--brand-900)">New: shared notebooks</span>
          <p className="mt-5 text-[clamp(2.2rem,5vw,4rem)] text-balance font-semibold leading-[1.02] tracking-tight text-(--brand-900)">Research your whole team can use</p>
          <p className="mt-4 max-w-[44ch] text-lg text-neutral-700">Collect interviews, tag what matters and share the answer in minutes.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <FakeButton className="bg-(--brand-600) text-(--on-brand-600)">Start free</FakeButton>
            <FakeButton className="border border-(--brand-300) bg-white text-(--brand-800)">See how it works</FakeButton>
          </div>
        </div>
        <Photo name="team" className="aspect-[4/3] rounded-3xl" />
      </div>
      <div className="grid gap-5 px-5 py-10 sm:px-10 md:grid-cols-3">
        {(
          [
            [Search, "Find anything", "Search every transcript by topic, person or date."],
            [Users, "Work together", "Comment on a quote and turn it into a task."],
            [ChartPie, "See patterns", "Tags become charts without a spreadsheet."],
          ] as const
        ).map(([Icon, title, text]) => (
          <div key={title} className="rounded-2xl bg-(--brand-100) p-5 text-(--brand-900)">
            <Icon size={24} aria-hidden />
            <p className="mt-8 text-lg font-semibold">{title}</p>
            <p className="mt-1 text-sm">{text}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-5 bg-(--brand-900) px-5 py-9 text-(--brand-100) sm:px-10">
        <p className="text-2xl font-semibold">Bring your first project in today</p>
        <FakeButton className="bg-(--brand-300) text-(--on-brand-300)">Create a workspace</FakeButton>
      </div>
    </div>
  );
}

export function Branding({ shades }: { shades: Shade[] }) {
  const tile = "flex min-h-72 min-w-0 flex-col rounded-3xl p-6";
  return (
    <div className={THREE}>
      <div className={`${tile} items-center justify-center bg-(--brand-600) text-(--on-brand-600) sm:col-span-2`}>
        <span className="flex items-center gap-4 text-[clamp(2.2rem,6vw,4.5rem)] font-semibold tracking-tight">
          <Mark className="size-[1em]" /> Fieldnote
        </span>
      </div>
      <div className={`${tile} justify-between bg-(--brand-100) text-(--brand-900)`}>
        <span className="text-[7rem] font-semibold leading-none tracking-tight">Aa</span>
        <p className="text-sm">
          <b className="block text-lg">Plus Jakarta Sans</b>
          Headings in semibold, text in regular.
        </p>
      </div>
      <div className={`${tile} items-center justify-center gap-4 bg-(--brand-200)`}>
        <div className="grid aspect-[1.7] w-full max-w-64 place-items-center rounded-xl bg-(--brand-900) text-(--brand-200) shadow-lg">
          <Mark className="size-14" />
        </div>
        <div className="flex aspect-[1.7] w-full max-w-64 flex-col justify-between rounded-xl bg-white p-4 text-xs text-neutral-700 shadow-lg">
          <Mark className="size-6 text-(--brand-600)" />
          <p>
            <b className="block text-sm text-(--brand-900)">Fieldnote studio</b>
            hello@fieldnote.example
          </p>
        </div>
      </div>
      <div className="relative min-h-72 overflow-hidden rounded-3xl bg-(--brand-500)">
        <Photo name="office" className="absolute inset-0 bg-transparent mix-blend-luminosity" />
        <div className="absolute inset-0 bg-gradient-to-t from-(--brand-900) to-transparent" />
        <p className="absolute inset-x-6 bottom-6 text-3xl font-semibold leading-tight text-white">Good questions, well kept.</p>
      </div>
      <div aria-hidden className="grid min-h-72 grid-cols-4 overflow-hidden rounded-3xl bg-(--brand-900)">
        {[300, 500, 700, 200, 600, 200, 400, 800, 400, 700, 300, 500, 200, 500, 800, 300].map((step, i) => (
          <span key={i} className={["rounded-tl-full", "rounded-full", "rounded-br-full", "rounded-tr-full"][i % 4]} style={{ background: `var(--brand-${step})` }} />
        ))}
      </div>
      <ul className="flex h-24 overflow-hidden rounded-3xl sm:col-span-2 lg:col-span-3">
        {shades.map((s) => (
          <li key={s.step} className="flex flex-1 items-end justify-center pb-2 text-xs font-semibold max-sm:text-[10px]" style={{ background: s.hex, color: `var(--on-brand-${s.step})` }}>
            {s.step}
          </li>
        ))}
      </ul>
    </div>
  );
}

const PROJECTS = [
  ["Onboarding interviews", "In review", 82],
  ["Pricing survey", "Active", 56],
  ["Checkout study", "Active", 34],
  ["Annual report", "Planned", 8],
] as const;

export function Dashboard() {
  return (
    <div className="flex overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-50 shadow-sm">
      <div className="flex w-52 shrink-0 flex-col gap-1 bg-(--brand-900) p-4 text-sm font-medium text-(--brand-100) max-lg:hidden">
        <span className="mb-6 flex items-center gap-2 px-2 pt-1 text-lg font-semibold text-white">
          <Mark /> Fieldnote
        </span>
        {(
          [
            [House, "Overview"],
            [ChartPie, "Reports"],
            [Users, "People"],
            [Wallet, "Billing"],
            [Settings, "Settings"],
          ] as const
        ).map(([Icon, name], i) => (
          <span key={name} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${i === 0 ? "bg-(--brand-200) text-(--brand-900)" : ""}`}>
            <Icon size={18} aria-hidden /> {name}
          </span>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-5 p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <p className="text-2xl font-semibold tracking-tight">Overview</p>
          <span className="grid size-10 place-items-center rounded-full bg-(--brand-100) text-(--brand-800)">
            <Bell size={18} aria-hidden />
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ["Visits in December", "9,400", "+1,400 vs November"],
            ["New members", "318", "+24 vs November"],
            ["Average session", "4m 12s", "+18s vs November"],
          ].map(([label, value, delta]) => (
            <Panel key={label}>
              <p className="text-sm text-neutral-600">{label}</p>
              <p className="mt-1 text-3xl font-semibold tracking-tight">{value}</p>
              <p className="mt-2 text-sm font-medium text-(--brand-700)">{delta}</p>
            </Panel>
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
          <Panel title="Visits" note="Per month, this year">
            <AreaChart />
          </Panel>
          <Panel title="Projects">
            <ul className="mt-3 flex flex-1 flex-col justify-between divide-y divide-neutral-200 text-sm">
              {PROJECTS.map(([name, state, done]) => (
                <li key={name} className="py-3">
                  <p className="flex items-center justify-between gap-2 font-medium">
                    {name}
                    <span className="shrink-0 rounded-full bg-(--brand-100) px-2.5 py-0.5 text-xs text-(--brand-800)">{state}</span>
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-(--brand-100)">
                      <div className="h-full rounded-full bg-(--brand-600)" style={{ width: `${done}%` }} />
                    </div>
                    <span className="numeric w-9 text-right text-xs text-neutral-600">{done}%</span>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-700)";

/** Real controls, so hover, focus and pressed states can be tried. */
export function Components() {
  const [alerts, setAlerts] = useState(true);
  const [period, setPeriod] = useState("Month");
  const [volume, setVolume] = useState(60);
  const button = `h-11 rounded-xl px-4 text-sm font-semibold transition-colors ${FOCUS}`;
  return (
    <div className={THREE}>
      <Panel title="Buttons">
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button type="button" className={`${button} bg-(--brand-600) text-(--on-brand-600) hover:bg-(--brand-700) hover:text-(--on-brand-700)`}>Primary</button>
          <button type="button" className={`${button} bg-(--brand-100) text-(--brand-800) hover:bg-(--brand-200)`}>Secondary</button>
          <button type="button" className={`${button} border border-(--brand-300) text-(--brand-800) hover:bg-(--brand-100)`}>Outline</button>
          <button type="button" className={`${button} text-(--brand-700) underline underline-offset-4 hover:bg-(--brand-100)`}>Text</button>
          <button type="button" aria-label="Add" className={`${button} grid w-11 place-items-center bg-(--brand-900) !px-0 text-(--brand-100) hover:bg-(--brand-800)`}>
            <Plus size={18} aria-hidden />
          </button>
          <button type="button" disabled className={`${button} cursor-not-allowed bg-neutral-100 text-neutral-500`}>Disabled</button>
        </div>
      </Panel>
      <Panel title="Form">
        <label htmlFor="preview-email" className="mt-4 text-sm font-medium">Email</label>
        <input
          id="preview-email"
          type="email"
          autoComplete="off"
          placeholder="you@example.com"
          className="mt-1.5 h-11 rounded-xl border border-neutral-400 px-3 text-sm placeholder:text-neutral-500 focus:border-(--brand-600) focus:outline-2 focus:outline-offset-0 focus:outline-(--brand-300)"
        />
        <label className="mt-4 flex items-center gap-2.5 text-sm">
          <input type="checkbox" defaultChecked className={`size-5 accent-(--brand-600) ${FOCUS}`} /> Send me product news
        </label>
      </Panel>
      <Panel title="Settings">
        <div className="mt-4 flex items-center justify-between text-sm font-medium">
          <span id="preview-alerts">Weekly summary</span>
          <button
            type="button"
            role="switch"
            aria-checked={alerts}
            aria-labelledby="preview-alerts"
            onClick={() => setAlerts((a) => !a)}
            className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${FOCUS} ${alerts ? "bg-(--brand-600)" : "bg-neutral-400"}`}
          >
            <span className={`size-5 rounded-full bg-white shadow transition-transform ${alerts ? "translate-x-5" : ""}`} />
          </button>
        </div>
        <label htmlFor="preview-volume" className="mt-6 flex justify-between text-sm font-medium">
          Volume <span className="numeric">{volume}%</span>
        </label>
        <input id="preview-volume" type="range" value={volume} onChange={(e) => setVolume(+e.target.value)} className={`mt-2 w-full accent-(--brand-600) ${FOCUS}`} />
      </Panel>
      <Panel title="Segmented control">
        <div role="group" aria-label="Period" className="mt-4 flex rounded-xl bg-(--brand-100) p-1">
          {["Week", "Month", "Year"].map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={p === period}
              onClick={() => setPeriod(p)}
              className={`h-9 flex-1 rounded-lg text-sm font-semibold text-(--brand-900) ${FOCUS} ${p === period ? "bg-white shadow-sm" : "hover:bg-(--brand-200)"}`}
            >
              {p}
            </button>
          ))}
        </div>
      </Panel>
      <Panel title="Badges">
        <ul className="mt-4 flex flex-wrap gap-2 text-[13px] font-semibold [&>li]:rounded-full [&>li]:px-3 [&>li]:py-1">
          <li className="bg-(--brand-600) text-(--on-brand-600)">New</li>
          <li className="bg-(--brand-100) text-(--brand-800)">Beta</li>
          <li className="border border-(--brand-300) text-(--brand-800)">Draft</li>
          <li className="bg-(--brand-900) text-(--brand-100)">Pro</li>
          <li className="bg-(--brand-300) text-(--on-brand-300)">12</li>
        </ul>
      </Panel>
      <Panel title="Message">
        <div className="mt-4 flex gap-3 rounded-xl border border-(--brand-200) bg-(--brand-100) p-4 text-sm text-(--brand-900)">
          <Check size={18} className="mt-0.5 shrink-0" aria-hidden />
          <p>
            <b className="block">Changes saved</b>
            Everyone on your team can see them now.
          </p>
        </div>
      </Panel>
    </div>
  );
}

function Phone({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-80 rounded-[2.75rem] bg-neutral-950 p-2.5 shadow-lg">
      <div className={`flex h-[36rem] flex-col overflow-hidden rounded-[2.2rem] p-5 pt-8 ${className}`}>{children}</div>
    </div>
  );
}

export function Apps() {
  return (
    <div className={THREE}>
      <Phone className="bg-white">
        <p className="text-sm text-neutral-600">Your balance</p>
        <p className="text-4xl font-semibold tracking-tight">$8,214</p>
        <div className="mt-5 flex h-44 flex-col justify-between rounded-3xl bg-(--brand-600) p-5 text-(--on-brand-600)">
          <Mark className="size-9" />
          <p className="flex justify-between text-sm font-medium">
            <span>Everyday card</span>
            <span>•••• 0000</span>
          </p>
        </div>
        <ul className="mt-5 divide-y divide-neutral-200 text-sm">
          {[
            ["Corner bakery", "-$12"],
            ["Train ticket", "-$38"],
            ["Salary", "+$3,200"],
            ["Bookshop", "-$24"],
          ].map(([name, amount]) => (
            <li key={name} className="flex items-center gap-3 py-3">
              <span className="grid size-9 place-items-center rounded-full bg-(--brand-100) font-semibold text-(--brand-800)">{name[0]}</span>
              {name}
              <span className="numeric ml-auto font-semibold">{amount}</span>
            </li>
          ))}
        </ul>
      </Phone>
      <Phone className="bg-(--brand-900) text-(--brand-100)">
        <p className="text-3xl font-semibold leading-tight">Evening run</p>
        <p className="text-sm text-(--brand-200)">Goal: 8 km</p>
        <div className="relative mx-auto my-auto w-56">
          <svg aria-hidden viewBox="0 0 120 120" className="w-full -rotate-90 fill-none" strokeWidth="11" strokeLinecap="round">
            <circle cx="60" cy="60" r="52" className="stroke-(--brand-700)" />
            <circle cx="60" cy="60" r="52" pathLength="100" strokeDasharray="70 100" className="stroke-(--brand-300)" />
          </svg>
          <p className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-semibold tracking-tight">5.6</span>
            <span className="text-sm text-(--brand-200)">km, 70%</span>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <p className="rounded-2xl bg-(--brand-800) p-4 text-sm">
            <b className="block text-xl">31:20</b>Time
          </p>
          <p className="rounded-2xl bg-(--brand-800) p-4 text-sm">
            <b className="block text-xl">5:36</b>Per km
          </p>
        </div>
        <FakeButton className="mt-3 bg-(--brand-300) text-(--on-brand-300)">Pause</FakeButton>
      </Phone>
      <Phone className="bg-(--brand-100) text-(--brand-900)">
        <p className="text-2xl font-semibold">Team chat</p>
        <Photo name="desk" className="mt-4 h-36 shrink-0 rounded-3xl" />
        <div className="mt-4 flex flex-1 flex-col gap-2.5 text-sm [&>p]:max-w-[82%] [&>p]:rounded-2xl [&>p]:px-4 [&>p]:py-2.5">
          <p className="self-start bg-white">The new desk is ready.</p>
          <p className="self-end bg-(--brand-600) text-(--on-brand-600)">Looks great! Can we meet there at ten?</p>
          <p className="self-start bg-white">Yes. I'll bring coffee.</p>
        </div>
        <div className="flex justify-around rounded-full bg-white py-3 text-(--brand-700)">
          <House size={22} aria-hidden />
          <MessageCircle size={22} aria-hidden className="fill-(--brand-300)" />
          <Heart size={22} aria-hidden />
          <Settings size={22} aria-hidden />
        </div>
      </Phone>
    </div>
  );
}

export function Charts() {
  return (
    <div className={THREE}>
      <Panel title="Visits" note="Per month, this year" className="sm:col-span-2">
        <AreaChart className="h-64" />
      </Panel>
      <Panel title="Where visits come from" note="Share of all visits">
        <ChannelBars />
      </Panel>
      <Panel title="Spending" note="Per month">
        <StackedBars />
      </Panel>
      <Panel title="Orders by weekday">
        <Heatmap />
      </Panel>
      <Panel title="By category">
        <Donut />
      </Panel>
    </div>
  );
}

export function Gradients({ shades }: { shades: Shade[] }) {
  const hex = (step: (typeof SHADE_STEPS)[number]) => shades.find((s) => s.step === step)!.hex;
  const gradients = [
    ["Soft", `linear-gradient(135deg, ${hex(100)}, ${hex(300)})`],
    ["Bright", `linear-gradient(135deg, ${hex(300)}, ${hex(600)})`],
    ["Deep", `linear-gradient(135deg, ${hex(600)}, ${hex(900)})`],
    ["Glow", `radial-gradient(circle at 50% 110%, ${hex(300)}, ${hex(700)} 55%, ${hex(900)})`],
    ["Dawn", `linear-gradient(180deg, ${hex(900)}, ${hex(500)} 60%, ${hex(100)})`],
    ["Mist", `radial-gradient(at 15% 15%, ${hex(300)}, transparent 55%), radial-gradient(at 90% 80%, ${hex(400)}, transparent 55%), ${hex(100)}`],
  ] as const;
  return (
    <div className={THREE}>
      {gradients.map(([name, css]) => (
        <div key={name} className="flex h-72 flex-col justify-end overflow-hidden rounded-3xl p-3" style={{ background: css }}>
          <div className="flex items-center justify-between rounded-2xl bg-white py-2 pl-4 pr-2 text-sm font-semibold">
            {name}
            <CopyButton value={`background: ${css};`} label={`Copy CSS for the ${name} gradient`} className={`h-9 rounded-xl bg-neutral-100 px-3 hover:bg-neutral-200 ${FOCUS}`}>
              Copy CSS
            </CopyButton>
          </div>
        </div>
      ))}
    </div>
  );
}

const LOGOS: [string, string, React.ReactNode][] = [
  ["Fieldnote", "bg-white text-(--brand-600) border border-neutral-200", <Mark key="m" className="size-12" />],
  ["Halden", "bg-(--brand-600) text-(--on-brand-600)", <path key="p" d="M4 28V4h7v8h10V4h7v24h-7v-9H11v9z" />],
  ["Orbiter", "bg-(--brand-900) text-(--brand-300)", <path key="p" fillRule="evenodd" d="M16 2a14 14 0 1 1 0 28 14 14 0 0 1 0-28zm0 6a8 8 0 1 0 8 8h-8z" />],
  ["Petal", "bg-(--brand-100) text-(--brand-700)", <path key="p" d="M16 16C16 8 11 3 3 3c0 8 5 13 13 13zm0 0c8 0 13-5 13-13-8 0-13 5-13 13zm0 0c0 8 5 13 13 13 0-8-5-13-13-13zm0 0C8 16 3 21 3 29c8 0 13-5 13-13z" />],
  ["Stackwell", "bg-(--brand-300) text-(--brand-900)", <path key="p" d="M3 5h26v5H3zM3 13.5h18v5H3zM3 22h10v5H3z" />],
  ["Northpeak", "bg-(--brand-200) text-(--brand-800)", <path key="p" d="M2 28 13 6l6 12 3-5 8 15z" />],
];

export function Logos() {
  return (
    <div className={THREE}>
      {LOGOS.map(([name, look, shape]) => (
        <div key={name} className={`flex h-60 items-center justify-center gap-3.5 rounded-3xl ${look}`}>
          {name === "Fieldnote" ? shape : <svg aria-hidden viewBox="0 0 32 32" className="size-12 fill-current">{shape}</svg>}
          <span className="text-3xl font-semibold tracking-tight">{name}</span>
        </div>
      ))}
    </div>
  );
}

export function Headings() {
  const tile = "flex min-h-72 items-center rounded-3xl p-7 text-[clamp(2.2rem,4.6vw,3.75rem)] font-semibold leading-[1.05] tracking-tight";
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <p className={`${tile} border border-neutral-200 bg-white`}>
        <span>
          Make the <span className="text-(--brand-600)">important part</span> stand out
        </span>
      </p>
      <p className={`${tile} bg-(--brand-900) text-white`}>
        <span>
          Quiet at night, <span className="text-(--brand-300)">still easy to read</span>
        </span>
      </p>
      <p className={`${tile} bg-(--brand-100) text-(--brand-900)`}>
        <span>
          Give one word <span className="inline-block rounded-xl bg-(--brand-300) px-3 pb-1.5">a highlight</span>
        </span>
      </p>
      <p className={`${tile} border border-neutral-200 bg-white`}>
        <span className="bg-gradient-to-r from-(--brand-500) to-(--brand-900) bg-clip-text pb-1 text-transparent">Let one colour run into the next</span>
      </p>
      <p className={`${tile} bg-(--brand-600) text-(--on-brand-600) lg:col-span-2`}>Fill the whole page when you mean it</p>
    </div>
  );
}
