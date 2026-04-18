import { collection, getDocs, limit, query } from "firebase/firestore";
import { seedPros } from "@/data/seedPros";
import { firebaseReady, getFirestoreDb } from "@/firebase";
import type { ProProfile } from "@/types";

function mapDoc(id: string, data: Record<string, unknown>): ProProfile | null {
  const displayName = typeof data.displayName === "string" ? data.displayName : "";
  const handle = typeof data.handle === "string" ? data.handle : "";
  const role = typeof data.role === "string" ? data.role : "";
  const rank = typeof data.rank === "string" ? data.rank : "";
  const region = typeof data.region === "string" ? data.region : "";
  const bio = typeof data.bio === "string" ? data.bio : "";
  const rate = typeof data.ratePerHourUsd === "number" ? data.ratePerHourUsd : Number(data.ratePerHourUsd);
  const tags = Array.isArray(data.tags) ? data.tags.filter((t): t is string => typeof t === "string") : [];
  if (!displayName || !Number.isFinite(rate)) return null;
  return {
    id,
    displayName,
    handle,
    role,
    rank,
    region,
    ratePerHourUsd: rate,
    bio,
    tags,
  };
}

export async function fetchPros(): Promise<ProProfile[]> {
  if (!firebaseReady) return seedPros;
  const db = getFirestoreDb();
  const snap = await getDocs(query(collection(db, "proProfiles"), limit(50)));
  const mapped = snap.docs
    .map((doc) => mapDoc(doc.id, doc.data() as Record<string, unknown>))
    .filter((p): p is ProProfile => Boolean(p));
  return mapped.length > 0 ? mapped : seedPros;
}
