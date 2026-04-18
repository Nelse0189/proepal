import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/auth-context";
import type { Booking } from "@/types";
import { subscribeProBookings } from "@/lib/bookingsRepository";
import { requestStripeOnboardingUrl } from "@/lib/paymentsClient";

function formatWhen(booking: Booking): string {
  const ts = booking.createdAt;
  if (ts && "toDate" in ts && typeof ts.toDate === "function") {
    return ts.toDate().toLocaleString();
  }
  return "pending";
}

export function ProDashboardPage() {
  const { user, loading, profileLoading, isPro, firebaseConfigured, userProfile } = useAuth();
  const [rows, setRows] = useState<Booking[]>([]);
  const [stripeBusy, setStripeBusy] = useState(false);
  const [stripeErr, setStripeErr] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isPro || !firebaseConfigured) {
      setRows([]);
      return;
    }
    return subscribeProBookings(user.uid, setRows);
  }, [firebaseConfigured, isPro, user]);

  if (!firebaseConfigured) {
    return (
      <div className="px-8 py-12 md:px-12">
        <p className="font-serif text-sm text-muted">Configure Firebase to load the pro dashboard.</p>
      </div>
    );
  }

  if (!loading && !user) {
    return <Navigate to="/login?redirect=/pro/dashboard" replace />;
  }

  if (user && !profileLoading && !isPro) {
    return (
      <div className="px-8 py-12 md:px-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Pro dashboard</p>
        <h1 className="mt-3 font-display text-2xl tracking-[0.1em] text-fg md:text-3xl">Access not enabled</h1>
        <p className="mt-4 max-w-2xl font-serif text-sm leading-relaxed text-muted">
          Your account is signed in as a customer. Ask an administrator to open Firestore, select{" "}
          <code className="font-mono text-[11px]">users/{user.uid}</code>, and set the boolean field{" "}
          <code className="font-mono text-[11px]">isPro</code> to <code className="font-mono text-[11px]">true</code>.
          Orders appear when booking documents list your Auth UID in <code className="font-mono text-[11px]">proId</code>
          , which matches how <code className="font-mono text-[11px]">proProfiles</code> ids are used on the roster.
        </p>
        <Link
          className="mt-8 inline-flex font-mono text-[11px] uppercase tracking-[0.28em] text-accent hover-fg"
          to="/play"
        >
          Back to player portal
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-0 lg:grid-cols-12">
      <section className="border-b border-ui lg:col-span-12">
        <div className="border-b border-ui px-8 py-10 md:px-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Pros</p>
          <h1 className="mt-3 font-display text-3xl tracking-[0.1em] text-fg md:text-4xl">Order desk</h1>
          <p className="mt-4 max-w-3xl font-serif text-sm leading-relaxed text-muted">
            Live bookings where <code className="font-mono text-[11px]">proId</code> is your Auth UID. Open a thread to
            coordinate in the same chat your customers use.
          </p>
        </div>
        <div className="border-b border-ui bg-panel-deep px-8 py-8 md:px-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Stripe Connect</p>
          <p className="mt-3 max-w-3xl font-serif text-sm leading-relaxed text-muted">
            Customers pay with Stripe Checkout. Funds route to your connected account minus the platform fee. Finish
            onboarding before you expect paid bookings.
          </p>
          {stripeErr ? (
            <div className="mt-4 border border-ui bg-alert-bar px-4 py-3 font-mono text-[12px] text-signal-ui">
              {stripeErr}
            </div>
          ) : null}
          {!profileLoading ? (
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
                {userProfile?.stripeConnectChargesEnabled ? (
                  <span className="text-accent">Charges enabled</span>
                ) : (
                  <span>Charges not enabled</span>
                )}
              </div>
              <button
                type="button"
                disabled={stripeBusy}
                className="border border-ui bg-stone-200/80 px-5 py-2 font-mono text-[10px] uppercase tracking-[0.24em] text-fg hover:bg-stone-300/90 disabled:opacity-40 dark:bg-parchment/5 dark:hover:bg-parchment/10"
                onClick={() => {
                  setStripeErr(null);
                  setStripeBusy(true);
                  void (async () => {
                    try {
                      const url = await requestStripeOnboardingUrl();
                      window.location.assign(url);
                    } catch (e) {
                      setStripeErr(e instanceof Error ? e.message : "Could not start Stripe onboarding.");
                    } finally {
                      setStripeBusy(false);
                    }
                  })();
                }}
              >
                {stripeBusy ? "Opening Stripe…" : userProfile?.stripeConnectChargesEnabled ? "Update Stripe account" : "Connect Stripe payouts"}
              </button>
            </div>
          ) : null}
        </div>
        <div className="px-8 py-10 md:px-12">
          {profileLoading ? (
            <p className="font-mono text-[12px] text-muted">Loading access…</p>
          ) : rows.length === 0 ? (
            <p className="font-serif text-sm text-muted">No orders yet. When a customer books your profile, it lands here.</p>
          ) : (
            <ul className="divide-y divide-stone-200 dark:divide-parchment/35 border border-ui">
              {rows.map((b) => (
                <li key={b.id} className="grid gap-4 px-5 py-5 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">{formatWhen(b)}</p>
                    <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-accent">{b.status}</p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                      Pay: {b.paymentStatus}
                    </p>
                    <p className="mt-2 break-all font-mono text-[10px] text-muted">{b.id}</p>
                  </div>
                  <div className="md:col-span-6">
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">Customer</p>
                    <p className="mt-1 font-serif text-sm text-fg">{b.playerDisplayName}</p>
                    <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">Brief</p>
                    <p className="mt-1 font-serif text-sm text-muted">{b.notes || "—"}</p>
                  </div>
                  <div className="flex items-start md:col-span-2 md:justify-end">
                    <Link
                      className="inline-flex border border-ui bg-stone-200/80 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.24em] text-fg hover:bg-stone-300/90 dark:bg-parchment/5 dark:hover:bg-parchment/10"
                      to={`/bookings/${b.id}`}
                    >
                      Open thread
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
