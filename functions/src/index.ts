/**
 * Stripe Connect + Checkout for marketplace splits.
 *
 * Manual Stripe Dashboard checklist (first-time setup):
 * - Enable Connect (Express accounts).
 * - Create webhook endpoint pointing to this project's `stripeWebhook` URL
 *   (Events: checkout.session.completed, account.updated, payment_intent.payment_failed).
 * - Set secrets: `firebase functions:secrets:set STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`.
 * - Set params for deploy (functions/.env or Firebase console): APP_ORIGIN = your hosting URL.
 */

import { initializeApp, getApps } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { setGlobalOptions } from "firebase-functions";
import { onCall, onRequest, HttpsError } from "firebase-functions/v2/https";
import { defineSecret, defineString } from "firebase-functions/params";
import Stripe from "stripe";

const REGION = "us-central1";

const stripeSecretKey = defineSecret("STRIPE_SECRET_KEY");
const stripeWebhookSecret = defineSecret("STRIPE_WEBHOOK_SECRET");
const appOrigin = defineString("APP_ORIGIN", { default: "http://localhost:5173" });
const platformFeePercent = defineString("PLATFORM_FEE_PERCENT", { default: "10" });
const connectCountry = defineString("STRIPE_CONNECT_COUNTRY", { default: "US" });

setGlobalOptions({ region: REGION, maxInstances: 10 });

if (!getApps().length) {
  initializeApp();
}

const db = getFirestore();

function stripeClient(): Stripe {
  return new Stripe(stripeSecretKey.value(), {
    typescript: true,
  });
}

function parseFeePercent(): number {
  const raw = platformFeePercent.value();
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 0 || n > 100) return 10;
  return n;
}

async function requirePro(uid: string): Promise<void> {
  const snap = await db.doc(`users/${uid}`).get();
  if (!snap.exists || snap.get("isPro") !== true) {
    throw new HttpsError("permission-denied", "Pro access is not enabled for this account.");
  }
}

export const getStripeExpressOnboardingLink = onCall(
  { secrets: [stripeSecretKey] },
  async (request) => {
    if (!request.auth?.uid) {
      throw new HttpsError("unauthenticated", "Sign in first.");
    }
    const uid = request.auth.uid;
    await requirePro(uid);

    const stripe = stripeClient();
    const userRef = db.doc(`users/${uid}`);
    const userSnap = await userRef.get();
    const email = (request.auth.token.email as string | undefined) ?? userSnap.get("email") ?? undefined;

    let accountId = userSnap.get("stripeConnectAccountId") as string | undefined;
    if (!accountId) {
      const account = await stripe.accounts.create({
        type: "express",
        country: connectCountry.value(),
        email,
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        metadata: { firebaseUid: uid },
      });
      accountId = account.id;
      await userRef.set(
        {
          stripeConnectAccountId: accountId,
          stripeConnectChargesEnabled: account.charges_enabled ?? false,
          stripeConnectPayoutsEnabled: account.payouts_enabled ?? false,
          stripeConnectUpdatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
    }

    const origin = appOrigin.value().replace(/\/$/, "");
    const link = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: `${origin}/pro/dashboard?stripe_refresh=1`,
      return_url: `${origin}/pro/dashboard?stripe_return=1`,
      type: "account_onboarding",
    });

    return { url: link.url };
  },
);

export const createCheckoutSession = onCall(
  { secrets: [stripeSecretKey] },
  async (request) => {
    if (!request.auth?.uid) {
      throw new HttpsError("unauthenticated", "Sign in first.");
    }
    const playerUid = request.auth.uid;
    const bookingId = String(request.data?.bookingId ?? "").trim();
    if (!bookingId) {
      throw new HttpsError("invalid-argument", "bookingId is required.");
    }

    const bookingRef = db.doc(`bookings/${bookingId}`);
    const bookingSnap = await bookingRef.get();
    if (!bookingSnap.exists) {
      throw new HttpsError("not-found", "Booking not found.");
    }
    if (bookingSnap.get("playerId") !== playerUid) {
      throw new HttpsError("permission-denied", "Only the player on this booking can pay.");
    }

    const paymentStatus = (bookingSnap.get("paymentStatus") as string | undefined) ?? "unpaid";
    if (paymentStatus === "paid") {
      throw new HttpsError("failed-precondition", "This booking is already paid.");
    }

    const proId = bookingSnap.get("proId") as string;
    if (!proId) {
      throw new HttpsError("failed-precondition", "Booking is missing proId.");
    }

    const proUserSnap = await db.doc(`users/${proId}`).get();
    const connectAccountId = proUserSnap.get("stripeConnectAccountId") as string | undefined;
    const chargesEnabled = proUserSnap.get("stripeConnectChargesEnabled") === true;
    if (!connectAccountId || !chargesEnabled) {
      throw new HttpsError(
        "failed-precondition",
        "This pro has not finished Stripe Connect onboarding yet. Try again after they enable payouts.",
      );
    }

    const proProfileSnap = await db.doc(`proProfiles/${proId}`).get();
    const rateUsd = proProfileSnap.get("ratePerHourUsd");
    const rateNum = typeof rateUsd === "number" ? rateUsd : Number(rateUsd);
    if (!Number.isFinite(rateNum) || rateNum <= 0) {
      throw new HttpsError("failed-precondition", "Pro hourly rate is not configured.");
    }

    const amountCents = Math.max(50, Math.round(rateNum * 100));
    const scheduledRaw = bookingSnap.get("scheduledStartAt") as { toDate?: () => Date } | undefined;
    const scheduledLabel =
      scheduledRaw && typeof scheduledRaw.toDate === "function"
        ? scheduledRaw.toDate().toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
        : null;

    const feePct = parseFeePercent();
    const platformFeeCents = Math.min(amountCents, Math.floor((amountCents * feePct) / 100));
    if (platformFeeCents >= amountCents) {
      throw new HttpsError("internal", "Platform fee configuration leaves no transfer amount.");
    }

    const stripe = stripeClient();
    const origin = appOrigin.value().replace(/\/$/, "");
    const successUrl = `${origin}/bookings/${bookingId}?checkout=success&session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${origin}/bookings/${bookingId}?checkout=cancel`;

    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        client_reference_id: bookingId,
        metadata: { bookingId, playerUid, proId },
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: amountCents,
              product_data: {
                name: "Pro Lounge — coaching session (1 hr)",
                description: scheduledLabel
                  ? `Session ${scheduledLabel} · ${bookingId}`
                  : `Booking ${bookingId}`,
              },
            },
          },
        ],
        payment_intent_data: {
          application_fee_amount: platformFeeCents,
          transfer_data: { destination: connectAccountId },
          metadata: { bookingId, playerUid, proId },
        },
        success_url: successUrl,
        cancel_url: cancelUrl,
      },
      { idempotencyKey: `checkout-${bookingId}` },
    );

    await bookingRef.set(
      {
        paymentStatus: "requires_action",
        stripeCheckoutSessionId: session.id,
        amountCents,
        platformFeeCents,
        currency: "usd",
        paymentUpdatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    if (!session.url) {
      throw new HttpsError("internal", "Stripe did not return a checkout URL.");
    }
    return { url: session.url };
  },
);

export const stripeWebhook = onRequest(
  {
    secrets: [stripeSecretKey, stripeWebhookSecret],
    invoker: "public",
    memory: "256MiB",
  },
  async (req, res): Promise<void> => {
    if (req.method !== "POST") {
      res.status(405).send("Method Not Allowed");
      return;
    }

    const sig = req.headers["stripe-signature"];
    if (typeof sig !== "string") {
      res.status(400).send("Missing stripe-signature");
      return;
    }

    const rawBody = (req as { rawBody?: Buffer }).rawBody;
    if (!rawBody) {
      res.status(400).send("Missing raw body (configure raw body for Stripe webhooks).");
      return;
    }

    let event: Stripe.Event;
    try {
      event = stripeClient().webhooks.constructEvent(rawBody, sig, stripeWebhookSecret.value());
    } catch (err) {
      const message = err instanceof Error ? err.message : "Invalid payload";
      res.status(400).send(`Webhook Error: ${message}`);
      return;
    }

    try {
      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object as Stripe.Checkout.Session;
          const bookingId = session.client_reference_id ?? session.metadata?.bookingId;
          if (!bookingId || typeof bookingId !== "string") {
            break;
          }
          const paymentIntentId =
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : session.payment_intent?.id;
          await db.doc(`bookings/${bookingId}`).set(
            {
              paymentStatus: "paid",
              stripePaymentIntentId: paymentIntentId ?? null,
              stripeCheckoutSessionId: session.id,
              paymentUpdatedAt: FieldValue.serverTimestamp(),
            },
            { merge: true },
          );
          break;
        }
        case "payment_intent.payment_failed": {
          const pi = event.data.object as Stripe.PaymentIntent;
          const bookingId = pi.metadata?.bookingId;
          if (bookingId) {
            await db.doc(`bookings/${bookingId}`).set(
              {
                paymentStatus: "failed",
                paymentUpdatedAt: FieldValue.serverTimestamp(),
              },
              { merge: true },
            );
          }
          break;
        }
        case "account.updated": {
          const account = event.data.object as Stripe.Account;
          const uid = account.metadata?.firebaseUid;
          if (uid) {
            await db.doc(`users/${uid}`).set(
              {
                stripeConnectChargesEnabled: account.charges_enabled ?? false,
                stripeConnectPayoutsEnabled: account.payouts_enabled ?? false,
                stripeConnectDetailsSubmitted: account.details_submitted ?? false,
                stripeConnectUpdatedAt: FieldValue.serverTimestamp(),
              },
              { merge: true },
            );
          } else {
            const acctId = account.id;
            const q = await db.collection("users").where("stripeConnectAccountId", "==", acctId).limit(5).get();
            for (const docSnap of q.docs) {
              await docSnap.ref.set(
                {
                  stripeConnectChargesEnabled: account.charges_enabled ?? false,
                  stripeConnectPayoutsEnabled: account.payouts_enabled ?? false,
                  stripeConnectDetailsSubmitted: account.details_submitted ?? false,
                  stripeConnectUpdatedAt: FieldValue.serverTimestamp(),
                },
                { merge: true },
              );
            }
          }
          break;
        }
        default:
          break;
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "handler error";
      res.status(500).send(msg);
      return;
    }

    res.json({ received: true });
  },
);
