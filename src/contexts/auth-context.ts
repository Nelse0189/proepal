import type { User } from "firebase/auth";
import { createContext, useContext } from "react";
import type { UserProfile } from "@/types";

export type AuthContextValue = {
  user: User | null;
  loading: boolean;
  /** True until the first `users/{uid}` snapshot resolves (or Firebase is off). */
  profileLoading: boolean;
  userProfile: UserProfile | null;
  /** Elevated access — set `isPro: true` on `users/{uid}` in the Firebase console. */
  isPro: boolean;
  firebaseConfigured: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  /** Link X (Twitter) to the signed-in account. Requires Twitter enabled in Firebase Auth console. */
  linkTwitterAccount: () => Promise<void>;
  /** Remove Twitter from the signed-in account and clear stored handle in Firestore. */
  unlinkTwitterAccount: () => Promise<void>;
  /** Reload the Firebase user (e.g. after updating profile or linking providers). */
  refreshAuthUser: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
