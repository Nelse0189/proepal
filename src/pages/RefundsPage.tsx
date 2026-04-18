import { Link } from "react-router-dom";

export function RefundsPage() {
  return (
    <div className="px-8 py-12 md:px-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Legal</p>
      <h1 className="mt-3 font-display text-3xl tracking-[0.1em] text-fg">Refunds & disputes</h1>
      <div className="mt-8 max-w-2xl space-y-4 font-serif text-sm leading-relaxed text-muted">
        <p>
          Refund policy is decided by the platform operator and should be kept consistent with how you message customers
          in the app. A practical default is: customers may request a full refund before the scheduled session begins;
          partial refunds after partial delivery are at your discretion.
        </p>
        <p>
          Card payments are processed by Stripe. Chargebacks and disputes are handled under Stripe’s dispute flow. You
          should decide in advance whether loss from a reversed charge is absorbed by the platform, shared with the pro,
          or borne by the pro, and document that choice in your own operator terms.
        </p>
        <p>
          Stripe Tax and jurisdictional sales tax are not configured in this codebase; consult Stripe or a tax advisor
          before going live in multiple regions.
        </p>
      </div>
      <Link className="mt-10 inline-flex font-mono text-[11px] uppercase tracking-[0.28em] text-accent hover-fg" to="/terms">
        Terms of use
      </Link>
    </div>
  );
}
