"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Sparkles } from "lucide-react";

interface Plan {
  planId: string;
  name: string;
  priceTHB: number;
  tokens: number;
  description: string;
}

export default function PlansPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/plans")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "โหลดแพ็กเกจไม่ได้");
        setPlans(data.plans || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const selectPlan = (planId: string) => {
    localStorage.setItem("skynine_selected_plan", planId);
    router.push(`/editor?plan=${planId}`);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-slate-600">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        กำลังโหลดแพ็กเกจ...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <h1 className="mb-3 text-3xl font-bold text-slate-900">
            เลือกแพ็กเกจ AI Token
          </h1>
          <p className="text-slate-600">
            ยิ่งสร้างหรือแก้ไขเว็บมาก ยิ่งต้องการ Token มาก
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.planId}
              className={`relative flex flex-col rounded-2xl border bg-white p-6 shadow-sm transition hover:shadow-md ${
                plan.planId === "standard"
                  ? "border-blue-500 ring-1 ring-blue-500"
                  : "border-slate-200"
              }`}
            >
              {plan.planId === "standard" && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-1 text-xs font-medium text-white">
                  ยอดนิยม
                </span>
              )}

              <div className="mb-4">
                <h2 className="text-xl font-semibold text-slate-900">
                  {plan.name}
                </h2>
                <p className="mt-1 text-sm text-slate-500">{plan.description}</p>
              </div>

              <div className="mb-6">
                <span className="text-3xl font-bold text-slate-900">
                  ฿{plan.priceTHB.toLocaleString()}
                </span>
              </div>

              <div className="mb-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                <div className="mb-1 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  <span className="font-medium">
                    {plan.tokens.toLocaleString()} Tokens
                  </span>
                </div>
                <p className="text-slate-500">
                  สร้าง/แก้ไขเว็บได้ตามปริมาณโค้ดที่ใช้
                </p>
              </div>

              <button
                onClick={() => selectPlan(plan.planId)}
                className={`mt-auto flex w-full items-center justify-center gap-2 rounded-xl py-3 font-medium transition ${
                  plan.planId === "standard"
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                }`}
              >
                <Check className="h-4 w-4" />
                เลือกแพ็กเกจนี้
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
