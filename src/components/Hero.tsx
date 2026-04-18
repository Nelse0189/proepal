import { Link } from "react-router-dom";

export function Hero() {
  return (
    <section className="border-b border-ui px-8 py-16 md:px-12 md:py-20">
      <p className="mb-4 text-center font-mono text-[11px] uppercase tracking-[0.42em] text-muted">
        Matchmaking · VOD · Live duo queues
      </p>
      <h1 className="mx-auto max-w-4xl text-center font-display text-[clamp(2.4rem,6vw,4.2rem)] font-semibold leading-[1.05] tracking-[0.04em] text-fg">
        Play With Pro Players.
      </h1>
      <p className="mx-auto mt-6 max-w-2xl text-center font-serif text-base leading-relaxed text-muted">
        Pro Lounge connects everyday players with experienced competitors for structured sessions: ranked climbs,
        role coaching, and replay reviews that stick after the lobby closes.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-0 border border-ui">
        <Link
          to="/play"
          className="inline-flex min-w-[200px] items-center justify-center border-r border-ui bg-stone-200/80 px-8 py-4 font-mono text-[11px] uppercase tracking-[0.32em] text-fg hover:bg-stone-300/90 dark:bg-parchment/5 dark:hover:bg-parchment/10"
        >
          Browse roster
        </Link>
        <a
          href="#how"
          className="inline-flex min-w-[200px] items-center justify-center px-8 py-4 font-mono text-[11px] uppercase tracking-[0.32em] text-muted hover-fg"
        >
          How sessions work
        </a>
      </div>
    </section>
  );
}
