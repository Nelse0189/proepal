import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { firebaseReady, getFirestoreDb } from "@/firebase";
import type { UserProfile } from "@/types";

function mapUserDoc(data: Record<string, unknown>): UserProfile {
  return {
    isPro: data.isPro === true,
    displayName: typeof data.displayName === "string" ? data.displayName : null,
    email: typeof data.email === "string" ? data.email : null,
    stripeConnectAccountId:
      typeof data.stripeConnectAccountId === "string" ? data.stripeConnectAccountId : null,
    stripeConnectChargesEnabled: data.stripeConnectChargesEnabled === true,
    stripeConnectPayoutsEnabled: data.stripeConnectPayoutsEnabled === true,
    stripeConnectDetailsSubmitted: data.stripeConnectDetailsSubmitted === true,
  };
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserProfile | null) => void,
): Unsubscribe {
  if (!firebaseReady) {
    onData(null);
    return () => {};
  }
  const db = getFirestoreDb();
  const ref = doc(db, "users", uid);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(mapUserDoc(snap.data() as Record<string, unknown>));
    },
    (err) => {
      console.error("users profile listener:", err);
      onData(null);
    },
  );
}

/** Creates a customer row or refreshes safe fields without touching `isPro`. */
export async function ensureCustomerProfile(user: User): Promise<void> {
  if (!firebaseReady) return;
  const db = getFirestoreDb();
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      isPro: false,
      displayName: user.displayName ?? null,
      email: user.email ?? null,
      createdAt: serverTimestamp(),
    });
    return;
  }
  await updateDoc(ref, {
    displayName: user.displayName ?? null,
    email: user.email ?? null,
    lastSeen: serverTimestamp(),
  });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  if (!firebaseReady) return null;
  const db = getFirestoreDb();
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return mapUserDoc(snap.data() as Record<string, unknown>);
}
