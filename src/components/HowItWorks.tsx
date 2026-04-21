const steps = [
  {
    title: "Browse verified pros",
    body: "Every coach on Pro Lounge is vetted for competitive credentials — Top 500, Grandmaster, Contenders, and OWL Path to Pro. Filter by role, region, and availability to find the right fit.",
  },
  {
    title: "Request a session by the hour",
    body: "Pick a date and time, share a short brief — your rank, role, and what you want out of the hour — and pay the session fee securely through Stripe Checkout.",
  },
  {
    title: "Queue up or review",
    body: "Duo queue ranked, break down a VOD, or work through structured drills. Your coach confirms the lobby in the booking thread, which stays with you after the session for follow-ups.",
  },
] as const;

const trustMarks = [
  {
    label: "Verified coaches",
    body: "Every pro passes a rank and competitive history check before joining the roster.",
  },
  {
    label: "Secure checkout",
    body: "Card payments are processed by Stripe. Your payment details never touch our servers.",
  },
  {
    label: "Private session thread",
    body: "Brief, notes, and replay links stay in a single thread — yours and your coach's only.",
  },
] as const;

export function HowItWorks() {
  return (
    <section id="how" className="border-b border-ui">
      <div className="grid gap-0 md:grid-cols-12">
        <div className="border-b border-ui px-5 py-10 sm:px-8 sm:py-12 md:col-span-5 md:border-b-0 md:border-r">
          <p className="font-mono text-[11px] uppercase tracking-[0.36em] text-muted">How it works</p>
          <h2 className="mt-4 font-display text-2xl tracking-[0.06em] text-fg sm:text-3xl sm:tracking-[0.08em] md:text-4xl">
            Book pro Overwatch players by the hour.
          </h2>
          <p className="mt-4 font-serif text-sm leading-relaxed text-muted">
            Pro Lounge is a hourly booking platform for players who want to train with, queue with, or review
            VODs with actual competitive Overwatch pros. Three steps from signup to lobby.
          </p>
        </div>
        <div className="md:col-span-7">
          {steps.map((step, idx) => (
            <div
              key={step.title}
              className="border-b border-ui px-5 py-8 last:border-b-0 sm:px-8 sm:py-10 md:flex md:gap-10"
            >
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
      <div className="grid gap-0 border-t border-ui md:grid-cols-3">
        {trustMarks.map((mark, idx) => (
          <div
            key={mark.label}
            className={`px-5 py-6 sm:px-8 ${idx < trustMarks.length - 1 ? "border-b border-ui md:border-b-0 md:border-r" : ""}`}
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">{mark.label}</p>
            <p className="mt-2 font-serif text-sm leading-relaxed text-stone-900/90 dark:text-parchment/90">
              {mark.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
