"use client";

import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";
import { useSiteStore } from "@/store/useSiteStore";
import { useContactMessages } from "@/hooks/useContactMessages";
import { CONTACT_SERVICE_OPTIONS } from "@/lib/contactForm";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { AnimatedSection } from "@/components/ui/AnimatedSection";
import { Button } from "@/components/ui/Button";
import { FloatingShapes } from "@/components/ui/FloatingShapes";

const inputClasses =
  "w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink-faint transition-all duration-300 focus:border-brand-blue focus:outline-none focus:ring-4 focus:ring-brand-blue/10";

const EMPTY_FORM = {
  name: "",
  phone: "",
  serviceType: "",
  message: "",
};

export function Contact() {
  const { contact } = useSiteStore((state) => state.content);
  const { addMessage } = useContactMessages();
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  if (!contact.enabled) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.serviceType || !form.message || sending) return;
    setSending(true);
    try {
      await addMessage(form);
      setForm(EMPTY_FORM);
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 4000);
    } catch (err) {
      console.error("[Contact] Failed to send message:", err);
    } finally {
      setSending(false);
    }
  };

  const infoItems = [
    { icon: Mail, label: "อีเมล", value: contact.email },
    { icon: Phone, label: "โทรศัพท์", value: contact.phone },
    { icon: MapPin, label: "ที่อยู่", value: contact.address },
  ];

  return (
    <section id="contact" className="relative overflow-hidden bg-white py-24 lg:py-32">
      <FloatingShapes variant="contact" />
      <Container className="relative">
        <SectionHeading eyebrow={contact.eyebrow} title={contact.title} subtitle={contact.subtitle} />

        <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-5">
          <AnimatedSection delay={0.1} className="lg:col-span-2">
            <div className="relative h-full overflow-hidden rounded-xl2 bg-brand-gradient p-8 text-white shadow-glow sm:p-10">
              <div className="absolute -right-10 -top-10 h-40 w-40 animate-float rounded-full bg-white/10 blur-2xl" />
              <div className="absolute -bottom-10 -left-10 h-40 w-40 animate-float-slow rounded-full bg-white/10 blur-2xl" />
              <p className="relative text-sm leading-relaxed text-white/90">{contact.description}</p>
              <div className="relative mt-10 space-y-6">
                {infoItems.map((item) => (
                  <motion.div
                    key={item.label}
                    whileHover={{ x: 6 }}
                    className="flex items-start gap-4"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
                      <item.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="text-xs uppercase tracking-wide text-white/70">{item.label}</div>
                      <div className="mt-1 text-sm font-medium">{item.value}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={0.2} className="lg:col-span-3">
            <form
              onSubmit={handleSubmit}
              className="relative rounded-xl2 border border-ink/5 bg-surface-off p-8 shadow-soft sm:p-10"
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-ink">บริการที่สนใจ</label>
                <select
                  required
                  value={form.serviceType}
                  onChange={(e) => setForm((f) => ({ ...f, serviceType: e.target.value }))}
                  className={inputClasses}
                >
                  <option value="" disabled>
                    เลือกประเภทบริการ
                  </option>
                  {CONTACT_SERVICE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-ink">ชื่อ-นามสกุล</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className={inputClasses}
                    placeholder="ชื่อของคุณ"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-ink">เบอร์โทรศัพท์ติดต่อกลับ</label>
                  <input
                    required
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    className={inputClasses}
                    placeholder="08x-xxx-xxxx"
                  />
                </div>
              </div>
              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium text-ink">ข้อความ</label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  className={inputClasses}
                  placeholder="เล่ารายละเอียดโปรเจกต์ของคุณให้เราฟัง..."
                />
              </div>
              <Button type="submit" disabled={sending} className="mt-6 w-full sm:w-auto">
                {sending ? "กำลังส่ง..." : "ส่งข้อความ"}
                <Send className="h-4 w-4" />
              </Button>

              <AnimatePresence>
                {submitted && (
                  <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 12, scale: 0.95 }}
                    className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-600"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    ส่งข้อความสำเร็จ! ทีมงานจะติดต่อกลับโดยเร็วที่สุด
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </AnimatedSection>
        </div>
      </Container>
    </section>
  );
}
