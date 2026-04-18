import { Link } from "react-router-dom";

export function TermsPage() {
  return (
    <div className="px-8 py-12 md:px-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Legal</p>
      <h1 className="mt-3 font-display text-3xl tracking-[0.1em] text-fg">Terms of use</h1>
      <div className="mt-8 max-w-2xl space-y-4 font-serif text-sm leading-relaxed text-muted">
        <p>
          Pro Lounge is presented as an independent layout and demo experience. Payments, if enabled, are processed by
          Stripe. Your relationship for paid coaching is between you, the participating pro, and Stripe’s terms as
          applicable.
        </p>
        <p>
          You agree not to misuse the service, including attempting to interfere with billing, impersonate another user,
          or submit fraudulent booking requests.
        </p>
        <p>
          Features and copy may change without notice. Where this site links to third parties (for example Discord),
          their policies govern those interactions.
        </p>
        <p>
          For refund timing and chargebacks, see{" "}
          <Link className="text-accent hover-fg" to="/refunds">
            Refunds & disputes
          </Link>
          .
        </p>
      </div>
      <Link className="mt-10 inline-flex font-mono text-[11px] uppercase tracking-[0.28em] text-accent hover-fg" to="/">
        Home
      </Link>
    </div>
  );
}
