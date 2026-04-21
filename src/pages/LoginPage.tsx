import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/auth-context";

function safeRedirect(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/play";
  return raw;
}

export function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user, loading, firebaseConfigured, signInWithGoogle } = useAuth();
  const [signInError, setSignInError] = useState<string | null>(null);
  const next = safeRedirect(params.get("redirect"));

  useEffect(() => {
    if (!loading && user) {
      navigate(next, { replace: true });
    }
  }, [loading, navigate, next, user]);

  return (
    <div className="grid gap-0 lg:grid-cols-12">
      <section className="border-b border-ui lg:col-span-7 lg:border-b-0 lg:border-r">
        <div className="border-b border-ui px-5 py-8 sm:px-8 sm:py-10 md:px-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Account</p>
          <h1 className="mt-3 font-display text-2xl tracking-[0.1em] text-fg sm:text-3xl md:text-4xl">Player login</h1>
          <p className="mt-4 max-w-xl font-serif text-sm leading-relaxed text-muted">
            Sign in with Google to request sessions, track your bookings, and use the booking chat. Pro roster access
            is controlled separately in Firestore.
          </p>
        </div>
        <div className="px-5 py-8 sm:px-8 sm:py-10 md:px-12">
          {!firebaseConfigured ? (
            <p className="font-serif text-sm text-muted">
              Sign-in is temporarily unavailable. Please try again in a few minutes.
            </p>
          ) : loading ? (
            <p className="font-mono text-[12px] text-muted">Checking session…</p>
          ) : (
            <div className="space-y-6">
              {signInError ? (
                <div className="border border-ui bg-alert-bar px-4 py-3 font-mono text-[12px] text-signal-ui">
                  {signInError}
                </div>
              ) : null}
              <button
                type="button"
                className="w-full border border-ui bg-stone-200/80 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.28em] text-fg hover:bg-stone-300/90 dark:bg-parchment/5 dark:hover:bg-parchment/10 sm:w-auto sm:px-8"
                onClick={() => {
                  setSignInError(null);
                  void (async () => {
                    try {
                      await signInWithGoogle();
                    } catch (e) {
                      setSignInError(e instanceof Error ? e.message : "Sign-in failed. Please try again.");
                    }
                  })();
                }}
              >
                Continue with Google
              </button>
              <p className="max-w-lg font-serif text-xs leading-relaxed text-muted">
                Google sign-in opens a secure popup. If nothing appears, allow popups for this site and try
                again. By continuing you agree to our <Link className="text-accent hover-fg" to="/terms">terms</Link>{" "}
                and <Link className="text-accent hover-fg" to="/refunds">refund policy</Link>.
              </p>
              <p className="max-w-lg font-serif text-xs leading-relaxed text-muted">
                Coach accounts are activated by the Pro Lounge team. If you&apos;re a player, you can book a
                session as soon as you finish signing in.
              </p>
            </div>
          )}
        </div>
      </section>
      <aside className="lg:col-span-5">
        <div className="border-b border-ui px-5 py-8 sm:px-8 sm:py-10 md:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Links</p>
          <ul className="mt-4 space-y-3 font-mono text-[11px] uppercase tracking-[0.22em]">
            <li>
              <Link className="text-accent hover-fg" to="/play">
                Player portal (book a pro)
              </Link>
            </li>
            <li>
              <Link className="text-accent hover-fg" to="/">
                Home
              </Link>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
