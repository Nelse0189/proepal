import {
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { AuthContext, type AuthContextValue } from "@/contexts/auth-context";
import { firebaseReady, getFirebaseAuth } from "@/firebase";
import { ensureCustomerProfile, subscribeUserProfile } from "@/lib/usersRepository";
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
    void ensureCustomerProfile(user).catch(() => {});
    const unsub = subscribeUserProfile(user.uid, (next) => {
      if (cancelled) return;
      setUserProfile(next);
      setProfileLoading(false);
    });
    return () => {
      cancelled = true;
      unsub();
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
    }),
    [loading, profileLoading, signInWithGoogle, signOutUser, user, userProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
