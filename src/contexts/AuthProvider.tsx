import {
  browserPopupRedirectResolver,
  getAdditionalUserInfo,
  GoogleAuthProvider,
  getRedirectResult,
  linkWithPopup,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  TwitterAuthProvider,
  unlink,
  type User,
} from "firebase/auth";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { AuthContext, type AuthContextValue } from "@/contexts/auth-context";
import { firebaseReady, getFirebaseAuth } from "@/firebase";
import { ensureCustomerProfile, subscribeUserProfile, updateUserProfileFields } from "@/lib/usersRepository";
import type { UserProfile } from "@/types";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(firebaseReady);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  useEffect(() => {
    if (!firebaseReady) {
      setLoading(false);
      return;
    }
    const auth = getFirebaseAuth();
    void getRedirectResult(auth).catch(() => {
      /* stale or cancelled redirect */
    });
    return onAuthStateChanged(auth, (next) => {
      setUser(next);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!firebaseReady || !user) {
      setUserProfile(null);
      setProfileLoading(false);
      return;
    }
    setProfileLoading(true);
    let cancelled = false;
    let unsub: (() => void) | undefined;

    void (async () => {
      try {
        // Ensure Firestore sees a fresh ID token before rules run on listeners/writes.
        await user.getIdToken(true);
        if (cancelled) return;
        await ensureCustomerProfile(user);
        if (cancelled) return;
        unsub = subscribeUserProfile(user.uid, (next) => {
          if (cancelled) return;
          setUserProfile(next);
          setProfileLoading(false);
        });
      } catch {
        if (!cancelled) setProfileLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [user]);

  const signInWithGoogle = useCallback(async () => {
    if (!firebaseReady) return;
    const auth = getFirebaseAuth();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      await signInWithPopup(auth, provider, browserPopupRedirectResolver);
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err ? String((err as { code: string }).code) : "";
      if (code === "auth/popup-blocked") {
        throw new Error(
          "Your browser blocked the Google sign-in window. Allow popups for this site and try again.",
        );
      }
      throw err;
    }
  }, []);

  const signOutUser = useCallback(async () => {
    if (!firebaseReady) return;
    await signOut(getFirebaseAuth());
  }, []);

  const refreshAuthUser = useCallback(async () => {
    if (!firebaseReady) return;
    const auth = getFirebaseAuth();
    const current = auth.currentUser;
    if (!current) return;
    await current.reload();
    setUser(auth.currentUser);
  }, []);

  const linkTwitterAccount = useCallback(async () => {
    if (!firebaseReady) return;
    const auth = getFirebaseAuth();
    const current = auth.currentUser;
    if (!current) throw new Error("Sign in first.");
    const provider = new TwitterAuthProvider();
    try {
      const cred = await linkWithPopup(current, provider, browserPopupRedirectResolver);
      const info = getAdditionalUserInfo(cred);
      const handle = typeof info?.username === "string" ? info.username : null;
      await updateUserProfileFields(cred.user.uid, { twitterHandle: handle });
      await cred.user.reload();
      setUser(getFirebaseAuth().currentUser);
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err ? String((err as { code: string }).code) : "";
      if (code === "auth/popup-blocked") {
        throw new Error(
          "Your browser blocked the Twitter window. Allow popups for this site and try again.",
        );
      }
      if (code === "auth/credential-already-in-use") {
        throw new Error("That Twitter account is already linked to a different Pro Lounge login.");
      }
      if (code === "auth/provider-already-linked") {
        throw new Error("Twitter is already linked to this account.");
      }
      throw err;
    }
  }, []);

  const unlinkTwitterAccount = useCallback(async () => {
    if (!firebaseReady) return;
    const auth = getFirebaseAuth();
    const current = auth.currentUser;
    if (!current) throw new Error("Sign in first.");
    await unlink(current, TwitterAuthProvider.PROVIDER_ID);
    await updateUserProfileFields(current.uid, { twitterHandle: null });
    await current.reload();
    setUser(getFirebaseAuth().currentUser);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      profileLoading,
      userProfile,
      isPro: userProfile?.isPro === true,
      firebaseConfigured: firebaseReady,
      signInWithGoogle,
      signOutUser,
      linkTwitterAccount,
      unlinkTwitterAccount,
      refreshAuthUser,
    }),
    [
      linkTwitterAccount,
      loading,
      profileLoading,
      refreshAuthUser,
      signInWithGoogle,
      signOutUser,
      unlinkTwitterAccount,
      user,
      userProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
