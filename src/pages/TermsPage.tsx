import { Link } from "react-router-dom";

export function TermsPage() {
  return (
    <div className="px-5 py-10 sm:px-8 sm:py-12 md:px-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Legal</p>
      <h1 className="mt-3 font-display text-3xl tracking-[0.1em] text-fg">Terms of use</h1>
      <div className="mt-8 max-w-2xl space-y-4 font-serif text-sm leading-relaxed text-muted">
        <p>
          Pro Lounge connects players with independent coaches for scheduled one-on-one sessions. Payments are
          processed by Stripe. Your relationship for paid coaching is between you and the participating coach,
          with Pro Lounge acting as the booking platform.
        </p>
        <p>
          You agree to use the service in good faith, including not attempting to interfere with billing,
          impersonate another user, or submit fraudulent booking requests. Accounts that violate these terms
          may be suspended.
        </p>
        <p>
          Features, pricing, and availability may change over time. Where this site links to third-party
          services, their own policies govern those interactions.
        </p>
        <p>
          For refund timing and billing questions, see{" "}
          <Link className="text-accent hover-fg" to="/refunds">
            Refunds &amp; disputes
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
