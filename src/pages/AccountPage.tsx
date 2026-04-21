import { updateProfile } from "firebase/auth";
import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/auth-context";
import { getFirebaseAuth } from "@/firebase";
import { updateUserProfileFields, uploadUserAvatar } from "@/lib/usersRepository";

const TWITTER_PROVIDER = "twitter.com";

export function AccountPage() {
  const {
    user,
    loading,
    profileLoading,
    userProfile,
    firebaseConfigured,
    linkTwitterAccount,
    unlinkTwitterAccount,
    refreshAuthUser,
  } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [saveBusy, setSaveBusy] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [twitterBusy, setTwitterBusy] = useState(false);
  const [twitterError, setTwitterError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setDisplayName(userProfile?.displayName ?? user.displayName ?? "");
  }, [user, userProfile?.displayName, user?.displayName]);

  if (!firebaseConfigured) {
    return (
      <div className="px-5 py-12 sm:px-8 md:px-12">
        <p className="font-serif text-sm text-muted">Account settings are temporarily unavailable.</p>
      </div>
    );
  }

  if (!loading && !user) {
    return <Navigate to="/login?redirect=/account" replace />;
  }

  const photoSrc = userProfile?.photoURL || user?.photoURL || null;
  const twitterLinked = user?.providerData.some((p) => p.providerId === TWITTER_PROVIDER) ?? false;
  const twitterLabel =
    userProfile?.twitterHandle != null && userProfile.twitterHandle !== ""
      ? `@${userProfile.twitterHandle}`
      : null;

  async function handleSaveDisplayName() {
    if (!user) return;
    setSaveError(null);
    setSaveNotice(null);
    const trimmed = displayName.trim();
    if (!trimmed) {
      setSaveError("Display name cannot be empty.");
      return;
    }
    setSaveBusy(true);
    try {
      const authUser = getFirebaseAuth().currentUser;
      if (!authUser) throw new Error("Session expired. Sign in again.");
      await updateProfile(authUser, { displayName: trimmed });
      await updateUserProfileFields(authUser.uid, { displayName: trimmed });
      await refreshAuthUser();
      setSaveNotice("Profile saved.");
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Could not save profile.");
    } finally {
      setSaveBusy(false);
    }
  }

  async function handleAvatarChange(fileList: FileList | null) {
    if (!user || !fileList?.[0]) return;
    const file = fileList[0];
    setSaveError(null);
    setSaveNotice(null);
    setAvatarBusy(true);
    try {
      const url = await uploadUserAvatar(user.uid, file);
      const authUser = getFirebaseAuth().currentUser;
      if (!authUser) throw new Error("Session expired. Sign in again.");
      await updateProfile(authUser, { photoURL: url });
      await updateUserProfileFields(authUser.uid, { photoURL: url });
      await refreshAuthUser();
      setSaveNotice("Profile photo updated.");
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Could not upload photo.");
    } finally {
      setAvatarBusy(false);
    }
  }

  return (
    <div className="grid gap-0 lg:grid-cols-12">
      <section className="border-b border-ui lg:col-span-7 lg:border-b-0 lg:border-r">
        <div className="border-b border-ui px-5 py-8 sm:px-8 sm:py-10 md:px-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Account</p>
          <h1 className="mt-3 font-display text-2xl tracking-[0.1em] text-fg sm:text-3xl md:text-4xl">Your profile</h1>
          <p className="mt-4 max-w-xl font-serif text-sm leading-relaxed text-muted">
            Update how you appear to pros in bookings, add a profile photo, and optionally link your X (Twitter)
            account. Enable the Twitter provider in the Firebase console (Authentication → Sign-in method) before
            linking.
          </p>
        </div>
        <div className="space-y-10 px-5 py-8 sm:px-8 sm:py-10 md:px-12">
          {loading || !user ? (
            <p className="font-mono text-[12px] text-muted">Loading account…</p>
          ) : (
            <>
              {saveError ? (
                <div className="border border-ui bg-alert-bar px-4 py-3 font-mono text-[12px] text-signal-ui">
                  {saveError}
                </div>
              ) : null}
              {saveNotice ? (
                <div className="border border-ui bg-panel-deep px-4 py-3 font-mono text-[12px] text-accent">
                  {saveNotice}
                </div>
              ) : null}

              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-muted">Profile photo</p>
                <div className="mt-4 flex flex-wrap items-center gap-6">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden border border-ui bg-panel-deep font-mono text-[10px] text-muted">
                    {photoSrc ? (
                      <img src={photoSrc} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span>No photo</span>
                    )}
                  </div>
                  <div>
                    <label className="block">
                      <span className="cursor-pointer border border-ui bg-stone-200/80 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.24em] text-fg hover:bg-stone-300/90 dark:bg-parchment/5 dark:hover:bg-parchment/10">
                        {avatarBusy ? "Uploading…" : "Upload image"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="sr-only"
                        disabled={avatarBusy || profileLoading}
                        onChange={(e) => void handleAvatarChange(e.target.files)}
                      />
                    </label>
                    <p className="mt-2 max-w-sm font-serif text-xs leading-relaxed text-muted">
                      JPEG, PNG, WebP, or GIF. Max 3 MB. Stored in your Firebase project.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="display-name" className="font-mono text-[10px] uppercase tracking-[0.26em] text-muted">
                  Display name
                </label>
                <input
                  id="display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  autoComplete="nickname"
                  className="mt-2 w-full max-w-md border border-ui bg-panel px-3 py-2 font-serif text-sm text-fg outline-none focus:border-accent"
                  disabled={profileLoading}
                />
                <p className="mt-2 max-w-lg font-serif text-xs leading-relaxed text-muted">
                  Used when you book a session. You can change it anytime.
                </p>
                <button
                  type="button"
                  disabled={saveBusy || profileLoading}
                  className="mt-4 border border-ui bg-stone-200/80 px-6 py-2 font-mono text-[10px] uppercase tracking-[0.24em] text-fg hover:bg-stone-300/90 disabled:opacity-40 dark:bg-parchment/5 dark:hover:bg-parchment/10"
                  onClick={() => void handleSaveDisplayName()}
                >
                  {saveBusy ? "Saving…" : "Save name"}
                </button>
              </div>

              <div className="border-t border-ui pt-10">
                <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-muted">X (Twitter)</p>
                <p className="mt-2 max-w-lg font-serif text-sm leading-relaxed text-muted">
                  Link Twitter to show your handle on your account. Signing in with Twitter alone is not set up here—you
                  sign in with Google, then link Twitter if you want.
                </p>
                {twitterError ? (
                  <div className="mt-4 border border-ui bg-alert-bar px-4 py-3 font-mono text-[12px] text-signal-ui">
                    {twitterError}
                  </div>
                ) : null}
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  {twitterLinked ? (
                    <>
                      <span className="font-mono text-[11px] text-accent">
                        {twitterLabel ?? "Twitter linked"}
                      </span>
                      <button
                        type="button"
                        disabled={twitterBusy}
                        className="border border-ui px-4 py-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted hover-fg disabled:opacity-40"
                        onClick={() => {
                          setTwitterError(null);
                          setTwitterBusy(true);
                          void (async () => {
                            try {
                              await unlinkTwitterAccount();
                            } catch (e) {
                              setTwitterError(e instanceof Error ? e.message : "Could not unlink Twitter.");
                            } finally {
                              setTwitterBusy(false);
                            }
                          })();
                        }}
                      >
                        {twitterBusy ? "Working…" : "Unlink Twitter"}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={twitterBusy}
                      className="border border-ui bg-stone-200/80 px-6 py-2 font-mono text-[10px] uppercase tracking-[0.24em] text-fg hover:bg-stone-300/90 disabled:opacity-40 dark:bg-parchment/5 dark:hover:bg-parchment/10"
                      onClick={() => {
                        setTwitterError(null);
                        setTwitterBusy(true);
                        void (async () => {
                          try {
                            await linkTwitterAccount();
                          } catch (e) {
                            setTwitterError(
                              e instanceof Error ? e.message : "Could not link Twitter. Check Firebase settings.",
                            );
                          } finally {
                            setTwitterBusy(false);
                          }
                        })();
                      }}
                    >
                      {twitterBusy ? "Opening Twitter…" : "Link Twitter account"}
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </section>
      <aside className="lg:col-span-5">
        <div className="border-b border-ui px-5 py-8 sm:px-8 sm:py-10 md:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted">Links</p>
          <ul className="mt-4 space-y-3 font-mono text-[11px] uppercase tracking-[0.22em]">
            <li>
              <Link className="text-accent hover-fg" to="/play">
                Player portal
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
