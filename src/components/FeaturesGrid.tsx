const items = [
  {
    title: "Structured sessions",
    body: "Each booking carries goals, notes, and a transcript-friendly chat thread for accountability.",
  },
  {
    title: "Realtime handoff",
    body: "Firestore listeners keep roster updates, booking state, and session chat aligned without refresh rituals.",
  },
  {
    title: "Player-owned data",
    body: "Bring your own Firebase project — keys stay in .env, rules stay in your repo, deployments stay yours.",
  },
  {
    title: "Ranked for clarity",
    body: "Profiles emphasize what a pro is best at teaching, not vanity stats that age out every patch.",
  },
] as const;

export function FeaturesGrid() {
  return (
    <section className="border-b border-ui">
      <div className="border-b border-ui px-8 py-12 md:px-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.36em] text-muted">Why players stay</p>
        <h2 className="mt-3 font-display text-3xl tracking-[0.08em] text-fg">Built like infrastructure</h2>
      </div>
      <div className="grid md:grid-cols-2">
        {items.map((item) => (
          <article
            key={item.title}
            className="border-b border-ui px-8 py-10 md:border-r md:border-ui md:[&:nth-child(2n)]:border-r-0"
          >
            <h3 className="font-display text-xl tracking-[0.12em] text-fg">{item.title}</h3>
            <p className="mt-3 font-serif text-sm leading-relaxed text-muted">{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
