import { ArrowUpRight, Clock, CloudMoon, MapPin, Pause, SkipBack, SkipForward } from "lucide-react";
import { WeekRanges } from "./charts";
import { FakeButton, Panel } from "./parts";

const WAVE = [6, 12, 20, 14, 26, 34, 22, 30, 40, 28, 18, 32, 24, 36, 20, 28, 16, 24, 12, 18, 10, 14, 8];
/** How many bars of the wave have played. */
const PLAYED = 9;

/** A ferry ticket, a song, a coffee bag, a walk and a week of weather. */
export function Cards() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4 xl:grid-rows-[21rem_21rem]">
      <Ticket />
      <Song />
      <Coffee />
      <Walk />
      <Weather />
    </div>
  );
}

function Ticket() {
  return (
    <div className="flex min-w-0 overflow-hidden rounded-3xl max-sm:flex-col sm:col-span-2">
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-8 bg-(--brand-600) p-6 text-(--on-brand-600)">
        <p className="flex items-center justify-between font-medium">
          Night ferry
          <span className="rounded-full bg-(--brand-800) px-3 py-1 text-sm text-(--on-brand-800)">Deck B</span>
        </p>
        <p className="text-[clamp(1.9rem,3.4vw,2.9rem)] font-semibold leading-[1.05] tracking-tight">
          Harbour pier
          <span className="block">to Gull Island</span>
        </p>
        <dl className="flex gap-8 [&_dd]:text-xl [&_dd]:font-semibold [&_dt]:text-sm">
          <div>
            <dt>Leaves</dt>
            <dd>21:40</dd>
          </div>
          <div>
            <dt>Arrives</dt>
            <dd>23:05</dd>
          </div>
          <div>
            <dt>Gate</dt>
            <dd>2</dd>
          </div>
        </dl>
      </div>
      {/* The stub tears off along the dots, between two notches cut from the ticket. */}
      <div className="relative flex shrink-0 justify-between border-dotted border-white bg-(--brand-200) p-6 text-(--brand-900) max-sm:items-center max-sm:border-t-4 sm:w-40 sm:flex-col sm:border-l-4">
        <span className="absolute -left-3 -top-0.5 size-6 -translate-y-1/2 rounded-full bg-white sm:-left-0.5 sm:top-0 sm:-translate-x-1/2" />
        <span className="absolute -right-3 -top-0.5 size-6 -translate-y-1/2 rounded-full bg-white sm:-left-0.5 sm:bottom-0 sm:right-auto sm:top-auto sm:-translate-x-1/2 sm:translate-y-1/2" />
        <svg aria-hidden viewBox="0 0 96 72" className="w-24">
          <path d="M60 4h9v22h-9z" fill="var(--brand-600)" />
          <path d="M32 14h24v12H32zM24 26h50v14H24z" fill="var(--brand-100)" />
          <path d="M31 30h7v5h-7zM45 30h7v5h-7zM59 30h7v5h-7z" fill="var(--brand-700)" />
          <path d="M8 40h80L77 62H19z" fill="var(--brand-900)" />
          <path d="M0 57c8-6 16-6 24 0s16 6 24 0 16-6 24 0 16 6 24 0v15H0z" fill="var(--brand-400)" />
        </svg>
        <p>
          <span className="block text-sm">Seat</span>
          <span className="block text-4xl font-semibold tracking-tight">14C</span>
          <span className="mt-1 block text-sm">No. 0418</span>
        </p>
      </div>
    </div>
  );
}

function Song() {
  return (
    <Panel className="justify-between gap-4">
      <svg aria-hidden viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice" className="min-h-24 w-full flex-1 rounded-2xl max-xl:min-h-36">
        <rect width="240" height="120" fill="var(--brand-200)" />
        <circle cx="142" cy="38" r="19" fill="var(--brand-400)" />
        <path d="M0 62c40-22 70-14 110 2s80 16 130-8v64H0z" fill="var(--brand-500)" />
        <path d="M0 84c36-14 76-10 116 2s84 10 124-6v40H0z" fill="var(--brand-700)" />
        <path d="M0 104c50-12 90-4 130 0s76 2 110-8v24H0z" fill="var(--brand-900)" />
      </svg>
      <div className="flex items-end justify-between gap-3">
        <p>
          <b className="block text-lg font-semibold">Slow tide</b>
          <span className="text-sm text-(--brand-700)">Marlow and Fen</span>
        </p>
        <span className="numeric text-sm text-neutral-600">1:32</span>
      </div>
      <div aria-hidden className="flex h-10 items-center gap-1">
        {WAVE.map((h, i) => (
          <span key={i} className={`flex-1 rounded-full ${i < PLAYED ? "bg-(--brand-600)" : "bg-(--brand-200)"}`} style={{ height: h }} />
        ))}
      </div>
      <div className="flex items-center justify-center gap-6 text-(--brand-800)">
        <SkipBack size={20} aria-hidden />
        <span className="grid size-11 place-items-center rounded-full bg-(--brand-900) text-(--brand-100)">
          <Pause size={18} aria-hidden />
        </span>
        <SkipForward size={20} aria-hidden />
      </div>
    </Panel>
  );
}

function Coffee() {
  return (
    <div className="flex min-w-0 flex-col rounded-3xl bg-(--brand-300) p-6 text-(--brand-900) xl:row-span-2">
      <p className="self-start rounded-full bg-(--brand-100) px-3 py-1 text-sm font-medium">New this week</p>
      <svg aria-hidden viewBox="0 0 200 270" className="mx-auto my-6 min-h-52 w-full max-w-60 flex-1">
        <path d="M34 34h132l12 214a14 14 0 0 1-14 14H36a14 14 0 0 1-14-14z" fill="var(--brand-700)" />
        <path d="M34 34h132l3 52H31z" fill="var(--brand-800)" />
        <path d="M30 12h140v24H30z" fill="var(--brand-900)" />
        <path d="M52 112h96v112H52z" fill="var(--brand-100)" />
        <path d="M100 126a26 26 0 0 1 0 52z" fill="var(--brand-600)" />
        <path d="M100 126a26 26 0 0 0 0 52z" fill="var(--brand-400)" />
        <path d="M66 192h68v7H66zM80 206h40v5H80z" fill="var(--brand-900)" />
      </svg>
      <p className="text-3xl font-semibold tracking-tight">Dusk roast</p>
      <p className="mt-1">Fig, cocoa and toasted oat</p>
      <div className="mt-5 flex items-center justify-between">
        <span className="text-xl font-semibold">$16</span>
        <FakeButton className="bg-(--brand-900) text-(--brand-100)">Add to bag</FakeButton>
      </div>
    </div>
  );
}

function Walk() {
  return (
    <div className="relative min-h-72 min-w-0 overflow-hidden rounded-3xl bg-(--brand-100)">
      <svg aria-hidden viewBox="0 0 280 320" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <g fill="var(--brand-200)">
          <path d="M-10 -10h76v64h-76zM82 -10h88v64H82zM186 -10h110v64H186zM-10 70h76v76h-76zM82 70h52v76H82zM-10 162h76v60h-76zM82 162h88v60H82zM186 190h110v32H186z" />
        </g>
        <path d="M150 70h146v104H186l-36-28z" fill="var(--brand-400)" />
        <path d="M-10 262c60-34 120 20 180-6s80-24 126-14v90H-10z" fill="var(--brand-300)" />
        <path d="M74 200V62h102" fill="none" stroke="var(--brand-700)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="74" cy="200" r="10" fill="var(--brand-700)" />
        <circle cx="178" cy="62" r="10" fill="var(--brand-900)" />
      </svg>
      <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white p-4">
        <p className="flex items-center gap-2 font-semibold">
          <MapPin size={18} aria-hidden className="shrink-0 text-(--brand-700)" /> Fern Street Library
        </p>
        <p className="mt-1 flex items-center gap-2 text-sm text-neutral-600">
          <Clock size={18} aria-hidden className="shrink-0 text-(--brand-700)" /> 12 minutes on foot
        </p>
      </div>
    </div>
  );
}

function Weather() {
  return (
    <div className="flex min-w-0 flex-col gap-6 rounded-3xl bg-(--brand-900) p-6 text-(--brand-100) xl:col-span-2 xl:flex-row">
      <div className="flex flex-col justify-between gap-4 xl:w-44">
        <CloudMoon size={40} strokeWidth={1.5} aria-hidden className="text-(--brand-300)" />
        <p>
          <span className="block text-6xl font-semibold tracking-tight">14°</span>
          <span className="text-(--brand-200)">Clear until morning</span>
        </p>
        <p className="flex items-center gap-1 text-sm font-semibold text-(--brand-300)">
          Full forecast <ArrowUpRight size={16} aria-hidden />
        </p>
      </div>
      <WeekRanges />
    </div>
  );
}
