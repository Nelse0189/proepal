const items = [
  {
    title: "Structured sessions",
    body: "Every booking carries goals, notes, and a persistent chat thread so you and your coach stay aligned.",
  },
  {
    title: "Realtime updates",
    body: "Roster changes, booking status, and the session chat update live — no refresh rituals during prep.",
  },
  {
    title: "Secure payments",
    body: "Checkout and payouts are handled by Stripe. Your card details never touch our servers.",
  },
  {
    title: "Ranked for clarity",
    body: "Profiles emphasize what a pro is best at teaching, not vanity stats that age out every patch.",
  },
] as const;

export function FeaturesGrid() {
  return (
    <section className="border-b border-ui">
      <div className="border-b border-ui px-5 py-10 sm:px-8 sm:py-12 md:px-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.36em] text-muted">Why players stay</p>
        <h2 className="mt-3 font-display text-2xl tracking-[0.06em] text-fg sm:text-3xl sm:tracking-[0.08em]">
          Built like infrastructure
        </h2>
      </div>
      <div className="grid md:grid-cols-2">
        {items.map((item) => (
          <article
            key={item.title}
            className="border-b border-ui px-5 py-8 sm:px-8 sm:py-10 md:border-r md:border-ui md:[&:nth-child(2n)]:border-r-0"
          >
            <h3 className="font-display text-xl tracking-[0.12em] text-fg">{item.title}</h3>
            <p className="mt-3 font-serif text-sm leading-relaxed text-muted">{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
