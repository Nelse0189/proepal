import { httpsCallable, type FunctionsError } from "firebase/functions";
import { firebaseReady, getFirebaseFunctions } from "@/firebase";

function mapCallableError(err: unknown): Error {
  if (typeof err === "object" && err !== null && "message" in err) {
    const fe = err as FunctionsError;
    return new Error(typeof fe.message === "string" ? fe.message : "Request failed");
  }
  return err instanceof Error ? err : new Error(String(err));
}

export async function requestStripeOnboardingUrl(): Promise<string> {
  if (!firebaseReady) throw new Error("Firebase is not configured.");
  try {
    const callable = httpsCallable(getFirebaseFunctions(), "getStripeExpressOnboardingLink");
    const res = await callable({});
    const data = res.data as { url?: string };
    if (!data?.url) throw new Error("Missing onboarding URL.");
    return data.url;
  } catch (e) {
    throw mapCallableError(e);
  }
}

export async function requestCheckoutSessionUrl(bookingId: string): Promise<string> {
  if (!firebaseReady) throw new Error("Firebase is not configured.");
  try {
    const callable = httpsCallable(getFirebaseFunctions(), "createCheckoutSession");
    const res = await callable({ bookingId });
    const data = res.data as { url?: string };
    if (!data?.url) throw new Error("Missing checkout URL.");
    return data.url;
  } catch (e) {
    throw mapCallableError(e);
  }
}
