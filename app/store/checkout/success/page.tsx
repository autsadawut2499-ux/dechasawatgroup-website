import { redirect } from "next/navigation";

interface LegacySuccessProps {
  searchParams: { session_id?: string };
}

/** Legacy URL — Guest Checkout now lands on /success. */
export default function LegacyStoreCheckoutSuccessPage({ searchParams }: LegacySuccessProps) {
  const sessionId = (searchParams.session_id || "").trim();
  if (sessionId) {
    redirect(`/success?session_id=${encodeURIComponent(sessionId)}`);
  }
  redirect("/success");
}
