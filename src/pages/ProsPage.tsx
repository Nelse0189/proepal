import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/auth-context";
import type { Booking, ProProfile } from "@/types";
import { createBooking, subscribeMyBookings } from "@/lib/bookingsRepository";
import { fetchPros } from "@/lib/prosRepository";

function formatWhen(booking: Booking): string {
  const ts = booking.createdAt;
  if (ts && "toDate" in ts && typeof ts.toDate === "function") {
    return ts.toDate().toLocaleString();
  }
  return "pending";
}

export function ProsPage() {
  const navigate = useNavigate();
  const { user, firebaseConfigured } = useAuth();
  const [pros, setPros] = useState<ProProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activePro, setActivePro] = useState<ProProfile | null>(null);
  const [notes, setNotes] = useState("");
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
    return subscribeMyBookings(user.uid, setBookings);
  }, [user]);

  const rosterLabel = useMemo(() => {
    if (!firebaseConfigured) return "Demo roster (Firestore not configured)";
    return "Live roster";
  }, [firebaseConfigured]);

  async function submitBooking() {
    if (!activePro) return;
    setSaving(true);
    setError(null);
    try {
      if (!firebaseConfigured) {
        const id = await createBooking({
          proId: activePro.id,
          playerId: "guest",
          playerDisplayName: "Guest",
          notes,
        });
        setActivePro(null);
        setNotes("");
        navigate(`/bookings/${id}`);
        return;
      }
      if (!user) {
        navigate(`/login?redirect=${encodeURIComponent("/play")}`);
        return;
      }
      const id = await createBooking({
        proId: activePro.id,
        playerId: user.uid,
        playerDisplayName: user.displayName ?? user.email ?? "Player",
        notes,
      });
      setActivePro(null);
      setNotes("");
      navigate(`/bookings/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create booking");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-0 lg:grid-cols-12">
      <section className="border-b border-ui lg:col-span-8 lg:border-b-0 lg:border-r">
        <div className="border-b border-ui px-8 py-10 md:px-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.36em] text-muted">{rosterLabel}</p>
          <h1 className="mt-3 font-display text-3xl tracking-[0.1em] text-fg md:text-4xl">Player portal</h1>
          <p className="mt-4 max-w-2xl font-serif text-sm leading-relaxed text-muted">
            Choose a pro, send a focused brief, and jump into a booking thread. This is the same surface area a
            production marketplace would ship: roster discovery, auth, bookings, and realtime chat.
          </p>
        </div>
        {error ? (
          <div className="border-b border-ui bg-alert-bar px-8 py-4 font-mono text-[12px] text-signal-ui">{error}</div>
        ) : null}
        <div className="divide-y divide-stone-200 dark:divide-parchment/35">
          {loading ? (
            <div className="px-8 py-12 font-mono text-[12px] text-muted md:px-12">Loading roster…</div>
          ) : (
            pros.map((pro) => (
              <div key={pro.id} className="grid gap-0 md:grid-cols-12">
                <div className="border-b border-ui px-8 py-8 md:col-span-8 md:border-b-0 md:border-r md:px-10">
                  <div className="flex flex-wrap items-baseline gap-3">
                    <h2 className="font-display text-2xl tracking-[0.12em] text-fg">{pro.displayName}</h2>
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
                <div className="flex flex-col justify-between px-8 py-8 md:col-span-4 md:px-8">
                  <dl className="space-y-3 font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
                    <div className="flex items-center justify-between gap-4 border border-ui-soft px-3 py-2">
                      <dt>Role</dt>
                      <dd className="text-fg">{pro.role}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 border border-ui-soft px-3 py-2">
                      <dt>Rank</dt>
                      <dd className="text-fg">{pro.rank}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 border border-ui-soft px-3 py-2">
                      <dt>Region</dt>
                      <dd className="text-fg">{pro.region}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 border border-ui-soft px-3 py-2">
                      <dt>Rate</dt>
                      <dd className="text-fg">${pro.ratePerHourUsd} / hr</dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    className="mt-6 w-full border border-ui bg-stone-200/80 py-3 font-mono text-[11px] uppercase tracking-[0.28em] text-fg hover:bg-stone-300/90 dark:bg-parchment/5 dark:hover:bg-parchment/10"
                    onClick={() => {
                      setActivePro(pro);
                      setNotes("");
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
        <div className="border-b border-ui px-8 py-8 md:px-10">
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
        <div className="px-8 py-8 md:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Firebase checklist</p>
          <ol className="mt-4 list-decimal space-y-2 pl-5 font-serif text-sm text-muted">
            <li>Create a Firebase project and enable Google auth.</li>
            <li>Create a Firestore database in production mode.</li>
            <li>Deploy the rules file included in /firebase/firestore.rules.</li>
            <li>Copy web app keys into .env (see .env.example).</li>
          </ol>
        </div>
      </aside>
      {activePro ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm md:items-center">
          <div className="w-full max-w-lg border border-ui bg-panel p-6 shadow-lg dark:shadow-none">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Session request</p>
                <h3 className="mt-2 font-display text-2xl tracking-[0.12em] text-fg">{activePro.displayName}</h3>
              </div>
              <button
                type="button"
                className="font-mono text-[11px] uppercase tracking-[0.26em] text-muted hover-fg"
                onClick={() => setActivePro(null)}
              >
                Close
              </button>
            </div>
            <label className="mt-6 block font-mono text-[11px] uppercase tracking-[0.26em] text-muted" htmlFor="brief">
              Brief
            </label>
            <textarea
              id="brief"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={5}
              className="mt-2 w-full resize-none border border-ui bg-panel-deep px-3 py-2 font-serif text-sm text-fg outline-none focus:border-violet-700 dark:focus:border-orchid"
              placeholder="What do you want to improve this session?"
            />
            <div className="mt-6 flex flex-wrap gap-0 border border-ui">
              <button
                type="button"
                className="flex-1 border-r border-ui bg-stone-200/80 py-3 font-mono text-[11px] uppercase tracking-[0.28em] text-fg hover:bg-stone-300/90 disabled:opacity-40 dark:bg-parchment/5 dark:hover:bg-parchment/10"
                disabled={saving}
                onClick={() => void submitBooking()}
              >
                {!firebaseConfigured ? "Create local request" : !user ? "Sign in to continue" : saving ? "Submitting…" : "Submit request"}
              </button>
              <button
                type="button"
                className="px-5 font-mono text-[11px] uppercase tracking-[0.28em] text-muted hover-fg"
                onClick={() => setActivePro(null)}
              >
                Cancel
              </button>
            </div>
            {!firebaseConfigured ? (
              <p className="mt-4 font-serif text-xs leading-relaxed text-muted">
                Demo mode creates a local booking id only. Add Firebase keys to persist requests and chat.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
