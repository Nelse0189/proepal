import { Link } from "react-router-dom";

export function Hero() {
  return (
    <section className="border-b border-ui px-5 py-12 sm:px-8 sm:py-16 md:px-12 md:py-20">
      <p className="mb-4 text-center font-mono text-[10px] uppercase tracking-[0.32em] text-muted sm:text-[11px] sm:tracking-[0.42em]">
        Matchmaking · VOD · Live duo queues
      </p>
      <h1 className="mx-auto max-w-4xl text-center font-display text-[clamp(1.9rem,7vw,4.2rem)] font-semibold leading-[1.05] tracking-[0.04em] text-fg">
        Play With Pro Players.
      </h1>
      <p className="mx-auto mt-6 max-w-2xl text-center font-serif text-sm leading-relaxed text-muted sm:text-base">
        Pro Lounge connects everyday players with experienced competitors for structured sessions: ranked climbs,
        role coaching, and replay reviews that stick after the lobby closes.
      </p>
      <div className="mt-8 flex flex-col items-stretch justify-center border border-ui sm:mt-10 sm:flex-row sm:flex-wrap sm:items-center">
        <Link
          to="/play"
          className="inline-flex w-full items-center justify-center border-b border-ui bg-stone-200/80 px-6 py-4 font-mono text-[11px] uppercase tracking-[0.28em] text-fg hover:bg-stone-300/90 dark:bg-parchment/5 dark:hover:bg-parchment/10 sm:w-auto sm:min-w-[200px] sm:border-b-0 sm:border-r sm:px-8 sm:tracking-[0.32em]"
        >
          Browse roster
        </Link>
        <a
          href="#how"
          className="inline-flex w-full items-center justify-center px-6 py-4 font-mono text-[11px] uppercase tracking-[0.28em] text-muted hover-fg sm:w-auto sm:min-w-[200px] sm:px-8 sm:tracking-[0.32em]"
        >
          How sessions work
        </a>
      </div>
    </section>
  );
}
