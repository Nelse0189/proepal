import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/auth-context";
import { SessionRequestModal } from "@/components/SessionRequestModal";
import type { Booking, ProProfile } from "@/types";
import { formatScheduledStart } from "@/lib/bookingDisplay";
import { createBooking, subscribeMyBookings } from "@/lib/bookingsRepository";
import { requestCheckoutSessionUrl } from "@/lib/paymentsClient";
import { fetchPros } from "@/lib/prosRepository";

function formatWhen(booking: Booking): string {
  const scheduled = formatScheduledStart(booking);
  if (scheduled) return scheduled;
  const ts = booking.createdAt;
  if (ts && "toDate" in ts && typeof ts.toDate === "function") {
    return ts.toDate().toLocaleString();
  }
  return "pending";
}

export function ProsPage() {
  const navigate = useNavigate();
  const { user, userProfile, firebaseConfigured } = useAuth();
  const [pros, setPros] = useState<ProProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activePro, setActivePro] = useState<ProProfile | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const rows = await fetchPros();
        if (!cancelled) setPros(rows);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load roster");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setBookings([]);
      return;
    }
    let cancelled = false;
    let unsub: (() => void) | undefined;
    void user.getIdToken(true).then(() => {
      if (cancelled) return;
      unsub = subscribeMyBookings(user.uid, setBookings);
    });
    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [user]);

  const rosterLabel = useMemo(() => {
    if (!firebaseConfigured) return "Preview roster";
    return "Live roster";
  }, [firebaseConfigured]);

  async function handleSessionContinue(input: { notes: string; scheduledStartAt: Date }) {
    if (!activePro) return;
    setSaving(true);
    setError(null);
    const { notes, scheduledStartAt } = input;
    try {
      if (!firebaseConfigured) {
        const notesPayload = [notes.trim(), `Requested session: ${scheduledStartAt.toLocaleString()}`]
          .filter(Boolean)
          .join("\n\n");
        const id = await createBooking({
          proId: activePro.id,
          playerId: "guest",
          playerDisplayName: "Guest",
          notes: notesPayload,
        });
        setActivePro(null);
        navigate(`/bookings/${id}`);
        return;
      }
      if (!user) {
        setActivePro(null);
        navigate(`/login?redirect=${encodeURIComponent("/play")}`);
        return;
      }
      const id = await createBooking({
        proId: activePro.id,
        playerId: user.uid,
        playerDisplayName: userProfile?.displayName ?? user.displayName ?? user.email ?? "Player",
        notes: notes.trim(),
        scheduledStartAt,
      });
      setActivePro(null);
      try {
        const url = await requestCheckoutSessionUrl(id);
        window.location.assign(url);
      } catch (e) {
        setError(
          e instanceof Error
            ? `${e.message} You can complete payment on the booking page.`
            : "Checkout could not start. You can pay from the booking page.",
        );
        navigate(`/bookings/${id}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create booking");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-0 lg:grid-cols-12">
      <section className="border-b border-ui lg:col-span-8 lg:border-b-0 lg:border-r">
        <div className="border-b border-ui px-5 py-8 sm:px-8 sm:py-10 md:px-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.36em] text-muted">{rosterLabel}</p>
          <h1 className="mt-3 font-display text-2xl tracking-[0.1em] text-fg sm:text-3xl md:text-4xl">Player portal</h1>
          <p className="mt-4 max-w-2xl font-serif text-sm leading-relaxed text-muted">
            Choose a pro, pick a date and time, describe what you want from the hour, then pay a deposit in Stripe
            Checkout. You&apos;ll coordinate in the booking thread after paying.
          </p>
        </div>
        {error ? (
          <div className="border-b border-ui bg-alert-bar px-5 py-4 font-mono text-[12px] text-signal-ui sm:px-8 md:px-12">
            {error}
          </div>
        ) : null}
        <div className="divide-y divide-stone-200 dark:divide-parchment/35">
          {loading ? (
            <div className="px-5 py-12 font-mono text-[12px] text-muted sm:px-8 md:px-12">Loading roster…</div>
          ) : (
            pros.map((pro) => (
              <div key={pro.id} className="grid gap-0 md:grid-cols-12">
                <div className="border-b border-ui px-5 py-7 sm:px-8 sm:py-8 md:col-span-8 md:border-b-0 md:border-r md:px-10">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h2 className="font-display text-xl tracking-[0.1em] text-fg sm:text-2xl sm:tracking-[0.12em]">
                      {pro.displayName}
                    </h2>
                    <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-accent">{pro.handle}</span>
                  </div>
                  <p className="mt-3 font-serif text-sm leading-relaxed text-muted">{pro.bio}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {pro.tags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-ui px-2 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col justify-between px-5 py-7 sm:px-8 sm:py-8 md:col-span-4">
                  <dl className="space-y-3 font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border border-ui-soft px-3 py-2">
                      <dt>Role</dt>
                      <dd className="text-fg">{pro.role}</dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border border-ui-soft px-3 py-2">
                      <dt>Rank</dt>
                      <dd className="text-fg">{pro.rank}</dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border border-ui-soft px-3 py-2">
                      <dt>Region</dt>
                      <dd className="text-fg">{pro.region}</dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border border-ui-soft px-3 py-2">
                      <dt>Rate</dt>
                      <dd className="text-fg">${pro.ratePerHourUsd} / hr</dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    className="mt-6 w-full border border-ui bg-stone-200/80 py-3 font-mono text-[11px] uppercase tracking-[0.28em] text-fg hover:bg-stone-300/90 dark:bg-parchment/5 dark:hover:bg-parchment/10"
                    onClick={() => {
                      setActivePro(pro);
                      setError(null);
                    }}
                  >
                    Request session
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
      <aside className="lg:col-span-4">
        <div className="border-b border-ui px-5 py-7 sm:px-8 sm:py-8 md:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Your bookings</p>
          {!user ? (
            <p className="mt-3 font-serif text-sm leading-relaxed text-muted">
              <Link className="text-accent hover-fg" to={`/login?redirect=${encodeURIComponent("/play")}`}>
                Sign in
              </Link>{" "}
              with Google to create bookings and unlock the per-session chat channel.
            </p>
          ) : bookings.length === 0 ? (
            <p className="mt-3 font-serif text-sm leading-relaxed text-muted">No active requests yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {bookings.map((b) => (
                <li key={b.id} className="border border-ui p-3">
                  <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                    <span>{formatWhen(b)}</span>
                    <span className="text-accent">{b.status}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 font-serif text-sm text-stone-900/90 dark:text-parchment/90">
                    {b.notes || "No brief"}
                  </p>
                  <Link
                    className="mt-3 inline-flex font-mono text-[11px] uppercase tracking-[0.24em] text-accent hover-fg"
                    to={`/bookings/${b.id}`}
                  >
                    Open thread
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="px-5 py-7 sm:px-8 sm:py-8 md:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">How booking works</p>
          <ol className="mt-4 list-decimal space-y-2 pl-5 font-serif text-sm text-muted">
            <li>Pick a pro and propose a date and time.</li>
            <li>Share a short brief — goals, role, rank, replay codes.</li>
            <li>Pay the session fee securely through Stripe Checkout.</li>
            <li>Coordinate in the booking thread right up to lobby time.</li>
          </ol>
        </div>
      </aside>
      {activePro ? (
        <SessionRequestModal
          pro={activePro}
          firebaseConfigured={firebaseConfigured}
          userSignedIn={Boolean(user)}
          saving={saving}
          error={error}
          onClose={() => {
            setActivePro(null);
            setError(null);
          }}
          onContinue={handleSessionContinue}
        />
      ) : null}
    </div>
  );
}
