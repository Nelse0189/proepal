import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/contexts/auth-context";
import type { Booking, ChatMessage } from "@/types";
import { getBooking, sendMessage, subscribeMessages } from "@/lib/bookingsRepository";
import { formatScheduledStart } from "@/lib/bookingDisplay";
import { requestCheckoutSessionUrl } from "@/lib/paymentsClient";

function formatMoney(amountCents: number | null, currency: string | null): string {
  if (amountCents == null || !Number.isFinite(amountCents)) return "—";
  const cur = (currency ?? "usd").toUpperCase();
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: cur }).format(amountCents / 100);
  } catch {
    return `$${(amountCents / 100).toFixed(2)}`;
  }
}

function formatWhen(message: ChatMessage): string {
  const ts = message.createdAt;
  if (ts && "toDate" in ts && typeof ts.toDate === "function") {
    return ts.toDate().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return "--:--";
}

type Gate =
  | { kind: "loading" }
  | { kind: "local-demo" }
  | { kind: "offline" }
  | { kind: "need-auth" }
  | { kind: "not-found" }
  | { kind: "denied" }
  | { kind: "ok"; booking: Booking };

export function BookingPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, firebaseConfigured } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [payBusy, setPayBusy] = useState(false);

  const checkoutFlow = useMemo(() => {
    const q = new URLSearchParams(location.search);
    if (q.get("checkout") === "success") return "success" as const;
    if (q.get("checkout") === "cancel") return "cancel" as const;
    return null;
  }, [location.search]);

  const isLocal = Boolean(bookingId?.startsWith("local-"));

  const gate = useMemo<Gate>(() => {
    if (!bookingId) return { kind: "not-found" };
    if (isLocal) return { kind: "local-demo" };
    if (!firebaseConfigured) return { kind: "offline" };
    if (loading) return { kind: "loading" };
    if (!user) return { kind: "need-auth" };
    if (!booking) return { kind: "not-found" };
    const isPlayer = booking.playerId === user.uid;
    const isAssignedPro = booking.proId === user.uid;
    if (!isPlayer && !isAssignedPro) return { kind: "denied" };
    return { kind: "ok", booking };
  }, [booking, bookingId, firebaseConfigured, isLocal, loading, user]);

  useEffect(() => {
    if (!bookingId) return;
    let cancelled = false;
    (async () => {
      try {
        const row = await getBooking(bookingId);
        if (!cancelled) setBooking(row);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load booking");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  useEffect(() => {
    if (!bookingId) return;
    return subscribeMessages(bookingId, setMessages);
  }, [bookingId]);

  useEffect(() => {
    if (!bookingId || checkoutFlow !== "success") return;
    let cancelled = false;
    let ticks = 0;
    const id = window.setInterval(() => {
      ticks += 1;
      if (cancelled || ticks > 24) {
        window.clearInterval(id);
        return;
      }
      void (async () => {
        try {
          const b = await getBooking(bookingId);
          if (!cancelled && b) {
            setBooking(b);
            if (b.paymentStatus === "paid") window.clearInterval(id);
          }
        } catch {
          /* ignore */
        }
      })();
    }, 1500);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [bookingId, checkoutFlow]);

  async function onSend() {
    if (!bookingId || !user) return;
    const trimmed = text.trim();
    if (!trimmed) return;
    setError(null);
    try {
      await sendMessage({
        bookingId,
        authorId: user.uid,
        authorName: user.displayName ?? user.email ?? "Player",
        text: trimmed,
      });
      setText("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send message");
    }
  }

  if (!bookingId) {
    return (
      <div className="px-5 py-10 sm:px-8 sm:py-12 md:px-12">
        <p className="font-mono text-[12px] text-signal-ui">Missing booking id.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-0 lg:grid-cols-12">
      <section className="border-b border-ui lg:col-span-5 lg:border-b-0 lg:border-r">
        <div className="border-b border-ui px-5 py-8 sm:px-8 sm:py-10 md:px-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Booking</p>
          <h1 className="mt-3 font-display text-2xl tracking-[0.12em] text-fg md:text-3xl">Session thread</h1>
          <p className="mt-2 break-all font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
            Ref · {bookingId.slice(0, 8)}
          </p>
          <p className="mt-4 font-serif text-sm leading-relaxed text-muted">
            This conversation is private to you and your coach. Use it to share goals, replay codes, and lobby
            details before the session.
          </p>
          <div className="mt-6 border border-ui p-4 font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span>Status</span>
              <span className="text-fg">{booking?.status ?? (isLocal ? "draft" : "pending")}</span>
            </div>
            {booking && formatScheduledStart(booking) ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <span>Scheduled</span>
                <span className="text-right text-fg">{formatScheduledStart(booking)}</span>
              </div>
            ) : null}
            {booking && !isLocal ? (
              <>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span>Payment</span>
                  <span className="text-fg">{booking.paymentStatus}</span>
                </div>
                {booking.amountCents != null ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <span>Total</span>
                    <span className="text-fg">{formatMoney(booking.amountCents, booking.currency)}</span>
                  </div>
                ) : null}
                {booking.platformFeeCents != null && booking.amountCents != null ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <span>Platform fee</span>
                    <span className="text-fg">{formatMoney(booking.platformFeeCents, booking.currency)}</span>
                  </div>
                ) : null}
              </>
            ) : null}
          </div>
          {gate.kind === "ok" &&
          booking &&
          user &&
          booking.playerId === user.uid &&
          booking.paymentStatus !== "paid" &&
          !isLocal ? (
            <div className="mt-6 border border-ui p-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-muted">Checkout</p>
              <p className="mt-2 font-serif text-sm text-muted">
                Pay the session deposit in Stripe Checkout. Your card is processed by Stripe; the pro receives their
                share after platform fees.
              </p>
              <button
                type="button"
                disabled={payBusy}
                className="mt-4 w-full border border-ui bg-stone-200/80 py-3 font-mono text-[11px] uppercase tracking-[0.28em] text-fg hover:bg-stone-300/90 disabled:opacity-40 dark:bg-parchment/5 dark:hover:bg-parchment/10"
                onClick={() => {
                  setError(null);
                  setPayBusy(true);
                  void (async () => {
                    try {
                      const url = await requestCheckoutSessionUrl(booking.id);
                      window.location.assign(url);
                    } catch (e) {
                      setError(e instanceof Error ? e.message : "Could not start checkout.");
                      setPayBusy(false);
                    }
                  })();
                }}
              >
                {payBusy ? "Redirecting…" : "Pay with card"}
              </button>
              <p className="mt-3 font-serif text-xs text-muted">
                See <Link to="/refunds">refunds & disputes</Link> before paying.
              </p>
            </div>
          ) : null}
          <Link
            to="/play"
            className="mt-8 inline-flex font-mono text-[11px] uppercase tracking-[0.28em] text-accent hover-fg"
          >
            Back to roster
          </Link>
        </div>
      </section>
      <section className="lg:col-span-7">
        <div className="border-b border-ui px-5 py-5 sm:px-6 sm:py-6 md:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Session chat</p>
        </div>
        {checkoutFlow === "success" ? (
          <div className="border-b border-ui px-5 py-3 font-serif text-sm text-muted sm:px-6 md:px-10">
            Payment received—confirming with Stripe. This page refreshes automatically until the booking shows paid.
          </div>
        ) : null}
        {checkoutFlow === "cancel" ? (
          <div className="border-b border-ui px-5 py-3 font-serif text-sm text-muted sm:px-6 md:px-10">
            Checkout was cancelled. You can try again when you are ready.
          </div>
        ) : null}
        {error ? (
          <div className="border-b border-ui bg-alert-bar px-5 py-3 font-mono text-[12px] text-signal-ui sm:px-6 md:px-10">
            {error}
          </div>
        ) : null}
        {gate.kind === "loading" ? (
          <div className="px-5 py-10 font-mono text-[12px] text-muted sm:px-6 md:px-10">Loading booking…</div>
        ) : null}
        {gate.kind === "need-auth" ? (
          <div className="space-y-4 px-5 py-10 sm:px-6 md:px-10">
            <p className="font-serif text-sm text-muted">Sign in to read and send messages for this booking.</p>
            <button
              type="button"
              className="w-full border border-ui bg-stone-200/80 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.28em] text-fg hover:bg-stone-300/90 dark:bg-parchment/5 dark:hover:bg-parchment/10 sm:w-auto"
              onClick={() =>
                navigate(
                  `/login?redirect=${encodeURIComponent(bookingId ? `/bookings/${bookingId}` : "/play")}`,
                )
              }
            >
              Go to login
            </button>
          </div>
        ) : null}
        {gate.kind === "denied" ? (
          <div className="px-5 py-10 font-serif text-sm text-muted sm:px-6 md:px-10">
            You do not have access to this booking.
          </div>
        ) : null}
        {gate.kind === "not-found" ? (
          <div className="px-5 py-10 font-serif text-sm text-muted sm:px-6 md:px-10">
            That booking could not be loaded.
          </div>
        ) : null}
        {gate.kind === "local-demo" ? (
          <div className="px-5 py-10 font-serif text-sm text-muted sm:px-6 md:px-10">
            This is a preview booking. Sign in and request a session from a coach to create a real booking with
            chat and secure checkout.
          </div>
        ) : null}
        {gate.kind === "offline" ? (
          <div className="px-5 py-10 font-serif text-sm text-muted sm:px-6 md:px-10">
            Bookings are temporarily unavailable. Please try again in a few minutes.
          </div>
        ) : null}
        {gate.kind === "ok" ? (
          <div className="flex min-h-[420px] flex-col">
            <div className="flex-1 space-y-3 px-5 py-5 sm:px-6 sm:py-6 md:px-10">
              {messages.length === 0 ? (
                <p className="font-serif text-sm text-muted">No messages yet. Open with a short plan for the hour.</p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="border border-ui-soft p-3">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                      <span className="text-fg">{m.authorName}</span>
                      <span>{formatWhen(m)}</span>
                    </div>
                    <p className="mt-2 break-words font-serif text-sm text-stone-900/90 dark:text-parchment/90">
                      {m.text}
                    </p>
                  </div>
                ))
              )}
            </div>
            <div className="border-t border-ui bg-panel-deep px-5 py-4 sm:px-6 md:px-10">
              <label className="font-mono text-[11px] uppercase tracking-[0.26em] text-muted" htmlFor="msg">
                Message
              </label>
              <div className="mt-2 flex flex-col gap-3 md:flex-row">
                <textarea
                  id="msg"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={3}
                  className="w-full resize-none border border-ui bg-panel px-3 py-2 font-serif text-sm text-fg outline-none focus:border-violet-700 dark:focus:border-orchid md:flex-1"
                />
                <button
                  type="button"
                  className="w-full border border-ui bg-stone-200/80 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.28em] text-fg hover:bg-stone-300/90 dark:bg-parchment/5 dark:hover:bg-parchment/10 md:w-auto"
                  onClick={() => void onSend()}
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
