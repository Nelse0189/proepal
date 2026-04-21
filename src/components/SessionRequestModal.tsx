import { useEffect, useMemo, useState } from "react";
import type { ProProfile } from "@/types";

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function toDateInputValue(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function toTimeInputValue(d: Date): string {
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function defaultSessionStart(): Date {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(18, 0, 0, 0);
  return d;
}

function combineLocalDateTime(dateStr: string, timeStr: string): Date {
  const [y, m, d] = dateStr.split("-").map((x) => Number(x));
  const [hh, mm] = timeStr.split(":").map((x) => Number(x));
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}

type Props = {
  pro: ProProfile;
  firebaseConfigured: boolean;
  userSignedIn: boolean;
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onContinue: (input: { notes: string; scheduledStartAt: Date }) => void | Promise<void>;
};

export function SessionRequestModal({
  pro,
  firebaseConfigured,
  userSignedIn,
  saving,
  error,
  onClose,
  onContinue,
}: Props) {
  const [notes, setNotes] = useState("");
  const [dateStr, setDateStr] = useState(() => toDateInputValue(defaultSessionStart()));
  const [timeStr, setTimeStr] = useState(() => toTimeInputValue(defaultSessionStart()));
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    const base = defaultSessionStart();
    setDateStr(toDateInputValue(base));
    setTimeStr(toTimeInputValue(base));
    setNotes("");
    setLocalError(null);
  }, [pro.id]);

  const minDateStr = useMemo(() => toDateInputValue(new Date()), []);

  const scheduledStartAt = useMemo(
    () => combineLocalDateTime(dateStr, timeStr),
    [dateStr, timeStr],
  );

  async function handleContinue() {
    setLocalError(null);
    const now = Date.now();
    if (scheduledStartAt.getTime() < now - 30_000) {
      setLocalError("Choose a date and time in the future.");
      return;
    }
    await onContinue({ notes: notes.trim(), scheduledStartAt });
  }

  const primaryLabel = !firebaseConfigured
    ? "Create local request"
    : !userSignedIn
      ? "Sign in to continue"
      : saving
        ? "Starting checkout…"
        : "Continue to checkout";

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm md:items-center">
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto border border-ui bg-panel p-6 shadow-lg dark:shadow-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-modal-title"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Schedule a session</p>
            <h3 id="session-modal-title" className="mt-2 font-display text-2xl tracking-[0.12em] text-fg">
              {pro.displayName}
            </h3>
            <p className="mt-1 font-mono text-[11px] text-muted">
              ${pro.ratePerHourUsd} / hr · {pro.region}
            </p>
          </div>
          <button
            type="button"
            className="shrink-0 font-mono text-[11px] uppercase tracking-[0.26em] text-muted hover-fg"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-[0.26em] text-muted" htmlFor="session-date">
              Date
            </label>
            <input
              id="session-date"
              type="date"
              min={minDateStr}
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="mt-2 w-full border border-ui bg-panel-deep px-3 py-2 font-serif text-sm text-fg outline-none focus:border-violet-700 dark:focus:border-orchid"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-[0.26em] text-muted" htmlFor="session-time">
              Time
            </label>
            <input
              id="session-time"
              type="time"
              step={900}
              value={timeStr}
              onChange={(e) => setTimeStr(e.target.value)}
              className="mt-2 w-full border border-ui bg-panel-deep px-3 py-2 font-serif text-sm text-fg outline-none focus:border-violet-700 dark:focus:border-orchid"
            />
          </div>
        </div>

        <label className="mt-6 block font-mono text-[11px] uppercase tracking-[0.26em] text-muted" htmlFor="brief">
          Session notes
        </label>
        <textarea
          id="brief"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={5}
          className="mt-2 w-full resize-none border border-ui bg-panel-deep px-3 py-2 font-serif text-sm text-fg outline-none focus:border-violet-700 dark:focus:border-orchid"
          placeholder="Goals, heroes, replay codes, how you want the hour to run…"
        />

        {localError ? (
          <div className="mt-4 border border-ui bg-alert-bar px-3 py-2 font-mono text-[12px] text-signal-ui">{localError}</div>
        ) : null}
        {error ? (
          <div className="mt-4 border border-ui bg-alert-bar px-3 py-2 font-mono text-[12px] text-signal-ui">{error}</div>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-0 border border-ui">
          <button
            type="button"
            className="flex-1 border-r border-ui bg-stone-200/80 py-3 font-mono text-[11px] uppercase tracking-[0.28em] text-fg hover:bg-stone-300/90 disabled:opacity-40 dark:bg-parchment/5 dark:hover:bg-parchment/10"
            disabled={saving}
            onClick={() => void handleContinue()}
          >
            {primaryLabel}
          </button>
          <button
            type="button"
            className="px-5 font-mono text-[11px] uppercase tracking-[0.28em] text-muted hover-fg"
            disabled={saving}
            onClick={onClose}
          >
            Cancel
          </button>
        </div>

        {!firebaseConfigured ? (
          <p className="mt-4 font-serif text-xs leading-relaxed text-muted">
            Demo mode creates a local booking id only. Add Firebase keys to save the schedule, chat, and pay with Stripe.
          </p>
        ) : userSignedIn ? (
          <p className="mt-4 font-serif text-xs leading-relaxed text-muted">
            After your booking is created, you&apos;ll be sent to Stripe Checkout to pay the session deposit. You can
            always return here from your email receipt or booking link.
          </p>
        ) : (
          <p className="mt-4 font-serif text-xs leading-relaxed text-muted">
            Sign in with Google to save your slot and continue to secure checkout.
          </p>
        )}
      </div>
    </div>
  );
}
