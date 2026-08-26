export interface PricingPlan {
  planId: string;
  name: string;
  priceTHB: number;
  tokens: number;
  description: string;
}

export const pricingPlans: PricingPlan[] = [
  {
    planId: "starter",
    name: "แพ็กเกจเริ่มต้น",
    priceTHB: 299,
    tokens: 25000,
    description: "เหมาะสำหรับผู้เริ่มต้นหรือทดลองสร้างเว็บขนาดเล็ก",
  },
  {
    planId: "standard",
    name: "แพ็กเกจยอดนิยม",
    priceTHB: 499,
    tokens: 50000,
    description: "เหมาะสำหรับทำเว็บธุรกิจและแก้ไขหน้าเว็บทั่วไป",
  },
  {
    planId: "pro",
    name: "แพ็กเกจจัดเต็ม",
    priceTHB: 999,
    tokens: 100000,
    description: "เหมาะสำหรับใช้งานหนัก สร้างและแก้ไขเว็บต่อเนื่อง",
  },
];

export function getPlanById(planId: string): PricingPlan | undefined {
  return pricingPlans.find((p) => p.planId === planId);
}

export function tokensToThb(planId: string, extraTokens: number): number | null {
  const plan = getPlanById(planId);
  if (!plan) return null;
  const rate = plan.priceTHB / plan.tokens;
  return Math.ceil(extraTokens * rate);
}
