"use client";

import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ShieldCheck, Sparkles } from "lucide-react";
import { loginAdmin, isAdminAuthenticated, ADMIN_PIN_LENGTH } from "@/lib/auth";
import { FloatingShapes } from "@/components/ui/FloatingShapes";
import { cn } from "@/lib/utils";

const EMPTY_PIN = Array<string>(ADMIN_PIN_LENGTH).fill("");

export default function AdminLoginPage() {
  const router = useRouter();
  const [digits, setDigits] = useState<string[]>(EMPTY_PIN);
  const [error, setError] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (isAdminAuthenticated()) {
      router.replace("/admin");
    }
  }, [router]);

  const attemptLogin = (pin: string) => {
    if (loginAdmin(pin)) {
      router.push("/admin");
      return;
    }
    setError(true);
    setShakeKey((k) => k + 1);
    setDigits(EMPTY_PIN);
    requestAnimationFrame(() => inputRefs.current[0]?.focus());
  };

  const fillFrom = (startIndex: number, rawValue: string) => {
    const chars = rawValue.replace(/\D/g, "").split("");
    if (chars.length === 0) return;

    setError(false);
    setDigits((prev) => {
      const next = [...prev];
      let cursor = startIndex;
      for (const char of chars) {
        if (cursor >= ADMIN_PIN_LENGTH) break;
        next[cursor] = char;
        cursor += 1;
      }

      const focusIndex = Math.min(cursor, ADMIN_PIN_LENGTH - 1);
      requestAnimationFrame(() => inputRefs.current[focusIndex]?.focus());

      if (next.every((d) => d !== "")) {
        attemptLogin(next.join(""));
      }
      return next;
    });
  };

  const handleChange = (index: number, rawValue: string) => {
    const value = rawValue.replace(/\D/g, "");
    if (!value) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }
    fillFrom(index, value);
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      setDigits((prev) => {
        const next = [...prev];
        next[index - 1] = "";
        return next;
      });
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < ADMIN_PIN_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    fillFrom(0, e.clipboardData.getData("text"));
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface-off px-6">
      <FloatingShapes variant="hero" />

      <motion.div
        key={shakeKey}
        initial={{ opacity: 0, y: 24 }}
        animate={
          error
            ? { opacity: 1, y: 0, x: [0, -10, 10, -8, 8, 0] }
            : { opacity: 1, y: 0 }
        }
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-md rounded-xl2 border border-ink/5 bg-white/90 p-10 shadow-glow backdrop-blur-xl"
      >
        <div className="flex flex-col items-center text-center">
          <motion.span
            whileHover={{ rotate: 10, scale: 1.08 }}
            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-card"
          >
            <ShieldCheck className="h-7 w-7" />
          </motion.span>
          <h1 className="mt-6 text-2xl font-bold text-ink">Admin Dashboard</h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-soft">
            <Sparkles className="h-3.5 w-3.5 text-brand-purple" />
            Dechasawatgroup Content Management
          </p>
        </div>

        <div className="mt-8">
          <label className="mb-4 block text-center text-sm font-medium text-ink">
            กรอกรหัส PIN 6 หลักเพื่อเข้าสู่ระบบผู้ดูแล
          </label>

          <div className="flex items-center justify-center gap-2 sm:gap-3">
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="one-time-code"
                maxLength={1}
                value={digit}
                autoFocus={index === 0}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                aria-label={`หลักที่ ${index + 1} ของรหัส PIN`}
                className={cn(
                  "h-14 w-11 rounded-xl border bg-white text-center text-2xl font-bold tracking-widest text-ink transition-all duration-200 focus:outline-none focus:ring-4 sm:h-16 sm:w-14",
                  error
                    ? "border-red-400 focus:border-red-400 focus:ring-red-400/10"
                    : "border-ink/10 focus:border-brand-blue focus:ring-brand-blue/10"
                )}
              />
            ))}
          </div>

          {error ? (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 text-center text-xs font-medium text-red-500"
            >
              รหัส PIN ไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง
            </motion.p>
          ) : (
            <p className="mt-4 text-center text-xs text-ink-faint">
              ระบบจะเข้าสู่แดชบอร์ดโดยอัตโนมัติเมื่อกรอกครบ 6 หลัก
            </p>
          )}
        </div>
      </motion.div>
    </main>
  );
}
