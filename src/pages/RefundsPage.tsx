import { Link } from "react-router-dom";

export function RefundsPage() {
  return (
    <div className="px-5 py-10 sm:px-8 sm:py-12 md:px-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Legal</p>
      <h1 className="mt-3 font-display text-3xl tracking-[0.1em] text-fg">Refunds & disputes</h1>
      <div className="mt-8 max-w-2xl space-y-4 font-serif text-sm leading-relaxed text-muted">
        <p>
          You may request a full refund any time before your scheduled session begins. Once the session has
          started, refunds are handled case by case based on what was delivered.
        </p>
        <p>
          Card payments are processed securely by Stripe. If you experience a billing problem, please contact
          Pro Lounge support first so we can review the booking before a dispute is filed — this is usually the
          fastest path to resolution.
        </p>
        <p>
          Applicable sales tax and VAT may be added at checkout depending on your region. If you have questions
          about a specific charge, reach out and reference the booking on your receipt.
        </p>
      </div>
      <Link className="mt-10 inline-flex font-mono text-[11px] uppercase tracking-[0.28em] text-accent hover-fg" to="/terms">
        Terms of use
      </Link>
    </div>
  );
}
