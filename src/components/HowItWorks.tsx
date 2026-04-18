import { useState } from "react";

const steps = [
  {
    title: "Pick a coach",
    body: "Filter by role, region, and session type. Every profile lists what you should bring (replay codes, rank, goals).",
  },
  {
    title: "Book a slot",
    body: "Send a short brief. The pro confirms timing and sets expectations for the hour — duo, VOD, or hybrid.",
  },
  {
    title: "Run the session",
    body: "Lobby up, review comms, and leave with notes you can reuse next week. Chat stays attached to the booking.",
  },
] as const;

function CopyRow({ label, text }: { label: string; text: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="flex flex-col gap-3 border border-ui p-5 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">{label}</p>
        <p className="mt-2 font-serif text-sm leading-relaxed text-stone-900/90 dark:text-parchment/90">{text}</p>
      </div>
      <button
        type="button"
        className="self-start font-mono text-[11px] uppercase tracking-[0.28em] text-accent hover-fg"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setDone(true);
            setTimeout(() => setDone(false), 1400);
          } catch {
            setDone(false);
          }
        }}
      >
        {done ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section id="how" className="border-b border-ui">
      <div className="grid gap-0 md:grid-cols-12">
        <div className="border-b border-ui px-8 py-12 md:col-span-5 md:border-b-0 md:border-r">
          <p className="font-mono text-[11px] uppercase tracking-[0.36em] text-muted">Field manual</p>
          <h2 className="mt-4 font-display text-3xl tracking-[0.08em] text-fg md:text-4xl">How it works</h2>
          <p className="mt-4 font-serif text-sm leading-relaxed text-muted">
            The flow is intentionally lightweight: fewer forms, more time in game. Firebase powers accounts,
            bookings, and the per-session chat channel.
          </p>
        </div>
        <div className="md:col-span-7">
          {steps.map((step, idx) => (
            <div key={step.title} className="border-b border-ui px-8 py-10 last:border-b-0 md:flex md:gap-10">
              <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.32em] text-accent md:mb-0 md:w-16">
                {String(idx + 1).padStart(2, "0")}
              </div>
              <div>
                <h3 className="font-display text-xl tracking-[0.12em] text-fg">{step.title}</h3>
                <p className="mt-3 font-serif text-sm leading-relaxed text-muted">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-0 border-t border-ui md:grid-cols-2">
        <CopyRow
          label="Session brief template"
          text="Goals: [climb / vod / duo] · Role: [] · Rank: [] · Region: [] · Availability (timezone): [] · Replay code (if any): []"
        />
        <CopyRow
          label="After-action review prompt"
          text="What decision should I have made differently in the last fight, and what signal should I have tracked earlier?"
        />
      </div>
    </section>
  );
}
