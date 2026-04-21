import type { Timestamp } from "firebase/firestore";

export type ProProfile = {
  id: string;
  displayName: string;
  handle: string;
  role: string;
  rank: string;
  region: string;
  ratePerHourUsd: number;
  bio: string;
  tags: string[];
};

export type BookingStatus = "requested" | "confirmed" | "completed" | "cancelled";

export type BookingPaymentStatus =
  | "unpaid"
  | "requires_action"
  | "paid"
  | "failed"
  | "refunded";

export type Booking = {
  id: string;
  proId: string;
  playerId: string;
  playerDisplayName: string;
  notes: string;
  /** When the player wants the session to start (timezone: stored as absolute instant). */
  scheduledStartAt: Timestamp | null;
  status: BookingStatus;
  createdAt: Timestamp | null;
  paymentStatus: BookingPaymentStatus;
  amountCents: number | null;
  platformFeeCents: number | null;
  currency: string | null;
};

export type ChatMessage = {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: Timestamp | null;
};

/** Firestore `users/{uid}` — set `isPro` in the Firebase console to grant pro dashboard access. */
export type UserProfile = {
  isPro: boolean;
  displayName: string | null;
  email: string | null;
  /** Profile photo URL (custom upload or synced from a linked provider). */
  photoURL?: string | null;
  /** X (Twitter) username without @, set when the player links Twitter in account settings. */
  twitterHandle?: string | null;
  /** Written only by Cloud Functions / Stripe webhooks. */
  stripeConnectAccountId?: string | null;
  stripeConnectChargesEnabled?: boolean;
  stripeConnectPayoutsEnabled?: boolean;
  stripeConnectDetailsSubmitted?: boolean;
};
