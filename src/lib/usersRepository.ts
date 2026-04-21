import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import type { User } from "firebase/auth";
import { firebaseReady, getFirebaseStorage, getFirestoreDb } from "@/firebase";
import type { UserProfile } from "@/types";

const AVATAR_MAX_BYTES = 3 * 1024 * 1024;
const AVATAR_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function mapUserDoc(data: Record<string, unknown>): UserProfile {
  return {
    isPro: data.isPro === true,
    displayName: typeof data.displayName === "string" ? data.displayName : null,
    email: typeof data.email === "string" ? data.email : null,
    photoURL: typeof data.photoURL === "string" ? data.photoURL : null,
    twitterHandle: typeof data.twitterHandle === "string" ? data.twitterHandle : null,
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
  const docRef = doc(db, "users", user.uid);
  const snap = await getDoc(docRef);
  if (!snap.exists()) {
    await setDoc(docRef, {
      isPro: false,
      displayName: user.displayName ?? null,
      email: user.email ?? null,
      photoURL: user.photoURL ?? null,
      createdAt: serverTimestamp(),
    });
    return;
  }
  const existing = snap.data() as Record<string, unknown>;
  const patch: DocumentData = {
    lastSeen: serverTimestamp(),
  };
  if (user.email) patch.email = user.email;
  if (!existing.displayName && user.displayName) patch.displayName = user.displayName;
  if (existing.photoURL == null && user.photoURL) patch.photoURL = user.photoURL;
  await updateDoc(docRef, patch);
}

export type UserProfilePatch = {
  displayName?: string | null;
  photoURL?: string | null;
  twitterHandle?: string | null;
};

export async function updateUserProfileFields(uid: string, patch: UserProfilePatch): Promise<void> {
  if (!firebaseReady) return;
  const db = getFirestoreDb();
  const docRef = doc(db, "users", uid);
  const clean: DocumentData = { profileUpdatedAt: serverTimestamp() };
  if ("displayName" in patch) clean.displayName = patch.displayName ?? null;
  if ("photoURL" in patch) clean.photoURL = patch.photoURL ?? null;
  if ("twitterHandle" in patch) clean.twitterHandle = patch.twitterHandle ?? null;
  await updateDoc(docRef, clean);
}

/** Upload a profile image to Storage and return its download URL. */
export async function uploadUserAvatar(uid: string, file: File): Promise<string> {
  if (!firebaseReady) {
    throw new Error("Firebase is not configured.");
  }
  if (!AVATAR_TYPES.has(file.type)) {
    throw new Error("Use a JPEG, PNG, WebP, or GIF image.");
  }
  if (file.size > AVATAR_MAX_BYTES) {
    throw new Error("Image must be 3 MB or smaller.");
  }
  const ext =
    file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : file.type === "image/gif" ? "gif" : "jpg";
  const storage = getFirebaseStorage();
  const objectRef = ref(storage, `avatars/${uid}/profile-${Date.now()}.${ext}`);
  await uploadBytes(objectRef, file, { contentType: file.type });
  return getDownloadURL(objectRef);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  if (!firebaseReady) return null;
  const db = getFirestoreDb();
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return mapUserDoc(snap.data() as Record<string, unknown>);
}
