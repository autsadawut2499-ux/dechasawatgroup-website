import Stripe from "stripe";

/** Server-only Stripe client. Never import this into client components. */
export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not set");
  }
  // Uses the SDK's pinned LatestApiVersion (see stripe package ApiVersion).
  return new Stripe(key);
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

/** THB uses two decimal places on Stripe → amount in satang. */
export function toStripeAmountThb(baht: number): number {
  return Math.round(Math.max(0, baht) * 100);
}
