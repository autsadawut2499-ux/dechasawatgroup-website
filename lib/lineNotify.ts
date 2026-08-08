/**
 * Admin order alerts.
 *
 * LINE Notify was shut down in 2025 — this helper uses the LINE Messaging API
 * push endpoint when LINE_CHANNEL_ACCESS_TOKEN + LINE_ADMIN_USER_ID are set.
 * Optionally also POSTs JSON to STORE_ORDER_WEBHOOK_URL (Discord/Make/etc.).
 */

export async function notifyAdminNewStoreOrder(message: string): Promise<{
  lineSent: boolean;
  webhookSent: boolean;
  errors: string[];
}> {
  const errors: string[] = [];
  let lineSent = false;
  let webhookSent = false;

  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN?.trim();
  const adminUserId = process.env.LINE_ADMIN_USER_ID?.trim();

  if (token && adminUserId) {
    try {
      const res = await fetch("https://api.line.me/v2/bot/message/push", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          to: adminUserId,
          messages: [{ type: "text", text: message.slice(0, 4500) }],
        }),
      });
      if (!res.ok) {
        const body = await res.text();
        errors.push(`LINE Messaging API ${res.status}: ${body}`);
      } else {
        lineSent = true;
      }
    } catch (err) {
      errors.push(err instanceof Error ? err.message : "LINE push failed");
    }
  } else {
    errors.push("LINE_CHANNEL_ACCESS_TOKEN / LINE_ADMIN_USER_ID not configured");
  }

  const webhook = process.env.STORE_ORDER_WEBHOOK_URL?.trim();
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message, source: "dechasawat-store-order" }),
      });
      if (!res.ok) {
        errors.push(`Webhook ${res.status}`);
      } else {
        webhookSent = true;
      }
    } catch (err) {
      errors.push(err instanceof Error ? err.message : "Webhook failed");
    }
  }

  return { lineSent, webhookSent, errors };
}
