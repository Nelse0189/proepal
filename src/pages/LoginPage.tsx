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
        <div className="border-b border-ui px-8 py-10 md:px-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Account</p>
          <h1 className="mt-3 font-display text-3xl tracking-[0.1em] text-fg md:text-4xl">Customer login</h1>
          <p className="mt-4 max-w-xl font-serif text-sm leading-relaxed text-muted">
            Sign in with Google to request sessions, track your bookings, and use the booking chat. Pro roster access
            is controlled separately in Firestore.
          </p>
        </div>
        <div className="px-8 py-10 md:px-12">
          {!firebaseConfigured ? (
            <p className="font-serif text-sm text-muted">
              Firebase is not configured in this build. Add keys from <code className="font-mono text-[11px]">.env</code>{" "}
              to enable authentication.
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
                className="border border-ui bg-stone-200/80 px-8 py-3 font-mono text-[11px] uppercase tracking-[0.28em] text-fg hover:bg-stone-300/90 dark:bg-parchment/5 dark:hover:bg-parchment/10"
                onClick={() => {
                  setSignInError(null);
                  void (async () => {
                    try {
                      await signInWithGoogle();
                    } catch (e) {
                      setSignInError(e instanceof Error ? e.message : "Sign-in failed. Check the browser console.");
                    }
                  })();
                }}
              >
                Continue with Google
              </button>
              <p className="max-w-lg font-serif text-xs leading-relaxed text-muted">
                Google sign-in may briefly open a popup on your{" "}
                <code className="font-mono text-[10px]">firebaseapp.com</code> domain; allow popups for localhost. If
                sign-in fails, confirm <code className="font-mono text-[10px]">VITE_FIREBASE_AUTH_DOMAIN</code> is your
                Firebase web app host (e.g. <code className="font-mono text-[10px]">*.web.app</code> vs{" "}
                <code className="font-mono text-[10px]">*.firebaseapp.com</code> when deployed). See Firebase{" "}
                <a
                  className="text-accent hover-fg"
                  href="https://firebase.google.com/docs/auth/web/redirect-best-practices"
                  rel="noreferrer"
                  target="_blank"
                >
                  redirect best practices
                </a>
                .
              </p>
              <p className="max-w-lg font-serif text-xs leading-relaxed text-muted">
                After you sign in, you are a customer by default. To grant someone the pro dashboard, create or edit{" "}
                <code className="font-mono text-[10px]">users/&lt;theirUid&gt;</code> in the Firebase console and set{" "}
                <code className="font-mono text-[10px]">isPro</code> to <code className="font-mono text-[10px]">true</code>
                . Bookings must use their Auth UID as <code className="font-mono text-[10px]">proId</code> (for example
                a <code className="font-mono text-[10px]">proProfiles</code> document id that matches their UID). Paid
                sessions use Stripe; see <Link to="/terms">terms</Link> and <Link to="/refunds">refunds</Link>.
              </p>
            </div>
          )}
        </div>
      </section>
      <aside className="lg:col-span-5">
        <div className="border-b border-ui px-8 py-10 md:px-10">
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
