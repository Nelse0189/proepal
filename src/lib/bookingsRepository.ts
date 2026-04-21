import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { firebaseReady, getFirestoreDb } from "@/firebase";
import type { Booking, BookingPaymentStatus, BookingStatus, ChatMessage } from "@/types";

function parsePaymentStatus(value: unknown): BookingPaymentStatus {
  const s = typeof value === "string" ? value : "";
  if (s === "requires_action" || s === "paid" || s === "failed" || s === "refunded") return s;
  return "unpaid";
}

function parseMoneyInt(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export async function createBooking(input: {
  proId: string;
  playerId: string;
  playerDisplayName: string;
  notes: string;
  scheduledStartAt?: Date;
}): Promise<string> {
  if (!firebaseReady) {
    return `local-${crypto.randomUUID()}`;
  }
  const db = getFirestoreDb();
  const payload: Record<string, unknown> = {
    proId: input.proId,
    playerId: input.playerId,
    playerDisplayName: input.playerDisplayName,
    notes: input.notes,
    status: "requested" satisfies BookingStatus,
    paymentStatus: "unpaid" satisfies BookingPaymentStatus,
    createdAt: serverTimestamp(),
  };
  if (input.scheduledStartAt) {
    payload.scheduledStartAt = Timestamp.fromDate(input.scheduledStartAt);
  }
  const ref = await addDoc(collection(db, "bookings"), payload);
  return ref.id;
}

function mapBookingDoc(d: { id: string; data: () => Record<string, unknown> }): Booking {
  const data = d.data();
  return {
    id: d.id,
    proId: String(data.proId ?? ""),
    playerId: String(data.playerId ?? ""),
    playerDisplayName: String(data.playerDisplayName ?? ""),
    notes: String(data.notes ?? ""),
    scheduledStartAt: (data.scheduledStartAt as Timestamp | undefined) ?? null,
    status: (data.status as BookingStatus) ?? "requested",
    createdAt: (data.createdAt as Timestamp | undefined) ?? null,
    paymentStatus: parsePaymentStatus(data.paymentStatus),
    amountCents: parseMoneyInt(data.amountCents),
    platformFeeCents: parseMoneyInt(data.platformFeeCents),
    currency: typeof data.currency === "string" ? data.currency : null,
  };
}

function sortBookingsNewestFirst(rows: Booking[]): Booking[] {
  return [...rows].sort((a, b) => {
    const ta = a.createdAt && "seconds" in a.createdAt ? a.createdAt.seconds : 0;
    const tb = b.createdAt && "seconds" in b.createdAt ? b.createdAt.seconds : 0;
    return tb - ta;
  });
}

export function subscribeMyBookings(
  playerId: string,
  onData: (rows: Booking[]) => void,
): Unsubscribe {
  if (!firebaseReady) {
    onData([]);
    return () => {};
  }
  const db = getFirestoreDb();
  const q = query(collection(db, "bookings"), where("playerId", "==", playerId));
  return onSnapshot(
    q,
    (snap) => {
      const rows = sortBookingsNewestFirst(snap.docs.map((doc) => mapBookingDoc(doc)));
      onData(rows);
    },
    (err) => {
      console.error("subscribeMyBookings:", err);
      onData([]);
    },
  );
}

export function subscribeProBookings(
  proId: string,
  onData: (rows: Booking[]) => void,
): Unsubscribe {
  if (!firebaseReady) {
    onData([]);
    return () => {};
  }
  const db = getFirestoreDb();
  const q = query(collection(db, "bookings"), where("proId", "==", proId));
  return onSnapshot(
    q,
    (snap) => {
      const rows = sortBookingsNewestFirst(snap.docs.map((doc) => mapBookingDoc(doc)));
      onData(rows);
    },
    (err) => {
      console.error("subscribeProBookings:", err);
      onData([]);
    },
  );
}

export function subscribeMessages(
  bookingId: string,
  onData: (rows: ChatMessage[]) => void,
): Unsubscribe {
  if (!firebaseReady || bookingId.startsWith("local-")) {
    onData([]);
    return () => {};
  }
  const db = getFirestoreDb();
  const q = query(
    collection(db, "bookings", bookingId, "messages"),
    orderBy("createdAt", "asc"),
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows: ChatMessage[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          authorId: String(data.authorId ?? ""),
          authorName: String(data.authorName ?? ""),
          text: String(data.text ?? ""),
          createdAt: (data.createdAt as Timestamp | undefined) ?? null,
        };
      });
      onData(rows);
    },
    (err) => {
      console.error("subscribeMessages:", err);
      onData([]);
    },
  );
}

export async function sendMessage(input: {
  bookingId: string;
  authorId: string;
  authorName: string;
  text: string;
}): Promise<void> {
  if (!firebaseReady || input.bookingId.startsWith("local-")) return;
  const db = getFirestoreDb();
  await addDoc(collection(db, "bookings", input.bookingId, "messages"), {
    authorId: input.authorId,
    authorName: input.authorName,
    text: input.text,
    createdAt: serverTimestamp(),
  });
}

export async function getBooking(bookingId: string): Promise<Booking | null> {
  if (!firebaseReady || bookingId.startsWith("local-")) return null;
  const db = getFirestoreDb();
  const snap = await getDoc(doc(db, "bookings", bookingId));
  if (!snap.exists()) return null;
  const data = snap.data() as Record<string, unknown>;
  return {
    id: snap.id,
    proId: String(data.proId ?? ""),
    playerId: String(data.playerId ?? ""),
    playerDisplayName: String(data.playerDisplayName ?? ""),
    notes: String(data.notes ?? ""),
    scheduledStartAt: (data.scheduledStartAt as Timestamp | undefined) ?? null,
    status: (data.status as BookingStatus) ?? "requested",
    createdAt: (data.createdAt as Timestamp | undefined) ?? null,
    paymentStatus: parsePaymentStatus(data.paymentStatus),
    amountCents: parseMoneyInt(data.amountCents),
    platformFeeCents: parseMoneyInt(data.platformFeeCents),
    currency: typeof data.currency === "string" ? data.currency : null,
  };
}
