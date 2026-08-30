import { supabase } from "@/lib/supabaseClient";
import { getPlanById } from "@/lib/pricing";

export interface TokenInfo {
  quota: number | null;
  used: number;
}

export interface TokenDeductionResult {
  success: boolean;
  remaining: number | null;
  quota: number | null;
}

const ESTIMATED_TOKENS_PER_CALL = 16384;

export function getEstimatedTokensPerCall(): number {
  return ESTIMATED_TOKENS_PER_CALL;
}

export async function getSiteTokens(slug: string): Promise<TokenInfo | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("generated_sites")
    .select("tokens_quota, tokens_used")
    .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`)
    .single();

  if (error) {
    // schema/cache ยังไม่พร้อม ให้ทำงานต่อไปแบบไม่บันทึก token
    console.error("getSiteTokens error:", error.message);
    return null;
  }

  return {
    quota: data?.tokens_quota ?? null,
    used: data?.tokens_used ?? 0,
  };
}

export async function setSiteTokenPlan(slug: string, planId: string): Promise<void> {
  if (!supabase) return;

  const plan = getPlanById(planId);
  if (!plan) {
    console.error("setSiteTokenPlan: ไม่พบแพ็กเกจ", planId);
    return;
  }

  const { data: existing, error: selectError } = await supabase
    .from("generated_sites")
    .select("tokens_quota")
    .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`)
    .single();

  if (selectError) {
    console.error("setSiteTokenPlan select error:", selectError.message);
    return;
  }

  const quota = existing?.tokens_quota ?? plan.tokens;

  const { error } = await supabase
    .from("generated_sites")
    .update({ plan: planId, tokens_quota: quota })
    .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`);

  if (error) {
    console.error("setSiteTokenPlan update error:", error.message);
  }
}

export async function deductTokens(
  slug: string,
  amount: number
): Promise<TokenDeductionResult> {
  if (!supabase) {
    return { success: true, remaining: null, quota: null };
  }

  // Try atomic RPC first (prevents race conditions)
  const { data, error } = await supabase.rpc("deduct_tokens", {
    p_slug: slug,
    p_amount: amount,
  });

  if (!error && data && Array.isArray(data) && data.length > 0) {
    const row = data[0] as { success: boolean; remaining: number; quota: number };
    return {
      success: row.success,
      remaining: row.remaining,
      quota: row.quota,
    };
  }

  // Fallback: read, check, then update (non-atomic)
  const current = await getSiteTokens(slug);
  if (!current) return { success: true, remaining: null, quota: null };

  if (current.quota != null && current.used + amount > current.quota) {
    return {
      success: false,
      remaining: current.quota - current.used,
      quota: current.quota,
    };
  }

  const next = current.used + amount;
  const { error: updError } = await supabase
    .from("generated_sites")
    .update({ tokens_used: next })
    .or(`subdomain.eq.${slug},custom_slug.eq.${slug}`);

  if (updError) {
    console.error("deductTokens update error:", updError.message);
    // ยังคืน success เพื่อไม่ให้ขั้นตอนอื่นพัง แต่ token อาจไม่ถูกบันทึก
    return {
      success: true,
      remaining: current.quota != null ? current.quota - next : null,
      quota: current.quota,
    };
  }

  return {
    success: true,
    remaining: current.quota != null ? current.quota - next : null,
    quota: current.quota,
  };
}
