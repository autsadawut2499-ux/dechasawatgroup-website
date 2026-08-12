"use client";

import Link from "next/link";
import { Facebook, Instagram, Linkedin, ShieldCheck, Sparkles } from "lucide-react";
import { useSiteStore } from "@/store/useSiteStore";
import { Container } from "@/components/ui/Container";
import { AnimatedSection } from "@/components/ui/AnimatedSection";
import { cn, isExternalNavHref, resolveNavHref } from "@/lib/utils";

const socials = [
  { icon: Facebook, href: "#", label: "Facebook" },
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Linkedin, href: "#", label: "LinkedIn" },
];

interface FooterProps {
  theme?: "light" | "dark";
}

export function Footer({ theme = "light" }: FooterProps = {}) {
  const { navbar, footer, contact } = useSiteStore((state) => state.content);
  const dark = theme === "dark";

  return (
    <footer
      className={cn(
        "relative border-t",
        dark ? "border-white/10 bg-luxury-charcoal" : "border-ink/5 bg-surface-off"
      )}
    >
      <Container className="py-16">
        <AnimatedSection className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <div className="flex items-center gap-2">
              {navbar.logoImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs can be any external host
                <img
                  src={navbar.logoImageUrl}
                  alt={`${navbar.logoText} ${navbar.logoSubText}`}
                  loading="lazy"
                  decoding="async"
                  className="h-9 w-9 rounded-xl object-cover"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient text-white">
                  <Sparkles className="h-4 w-4" />
                </span>
              )}
              <span className={cn("text-lg font-bold", dark ? "text-white" : "text-ink")}>
                {navbar.logoText}
                <span className={dark ? "text-brand-blue-light" : "text-brand-blue"}>{navbar.logoSubText}</span>
              </span>
            </div>
            <p
              className={cn(
                "mt-4 max-w-sm text-sm leading-relaxed",
                dark ? "text-white/60" : "text-ink-soft"
              )}
            >
              {footer.description}
            </p>
            <div className="mt-6 flex gap-3">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:bg-brand-gradient hover:text-white hover:shadow-card",
                    dark
                      ? "border-white/15 text-white/70"
                      : "border-ink/10 text-ink-soft"
                  )}
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4
              className={cn(
                "text-sm font-semibold uppercase tracking-wide",
                dark ? "text-white" : "text-ink"
              )}
            >
              เมนู
            </h4>
            <ul className="mt-4 space-y-3">
              {navbar.links.map((link) => {
                const href = resolveNavHref(link.href);
                const external = isExternalNavHref(href);
                return (
                  <li key={link.id}>
                    <a
                      href={href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className={cn(
                        "text-sm transition-colors",
                        dark
                          ? "text-white/60 hover:text-brand-blue-light"
                          : "text-ink-soft hover:text-brand-blue"
                      )}
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4
              className={cn(
                "text-sm font-semibold uppercase tracking-wide",
                dark ? "text-white" : "text-ink"
              )}
            >
              นโยบาย
            </h4>
            <ul className="mt-4 space-y-3">
              <li>
                <Link
                  href="/legal#license"
                  className={cn(
                    "text-sm transition-colors",
                    dark
                      ? "text-white/60 hover:text-brand-blue-light"
                      : "text-ink-soft hover:text-brand-blue"
                  )}
                >
                  เงื่อนไขและสิทธิ์การใช้งาน (License)
                </Link>
              </li>
              <li>
                <Link
                  href="/legal#refund"
                  className={cn(
                    "text-sm transition-colors",
                    dark
                      ? "text-white/60 hover:text-brand-blue-light"
                      : "text-ink-soft hover:text-brand-blue"
                  )}
                >
                  นโยบายการคืนเงิน
                </Link>
              </li>
              <li>
                <Link
                  href="/legal#support"
                  className={cn(
                    "text-sm transition-colors",
                    dark
                      ? "text-white/60 hover:text-brand-blue-light"
                      : "text-ink-soft hover:text-brand-blue"
                  )}
                >
                  การสนับสนุนหลังการขาย
                </Link>
              </li>
            </ul>
            <p
              className={cn(
                "mt-4 text-xs leading-relaxed",
                dark ? "text-white/40" : "text-ink-faint"
              )}
            >
              ซื้อ Template แล้วได้สิทธิ์ขาด · ไม่รับคืนเงินหลังจัดส่งไฟล์
            </p>
          </div>

          <div className="lg:col-span-3">
            <h4
              className={cn(
                "text-sm font-semibold uppercase tracking-wide",
                dark ? "text-white" : "text-ink"
              )}
            >
              ติดต่อเรา
            </h4>
            <address
              className={cn(
                "mt-4 space-y-3 text-sm not-italic",
                dark ? "text-white/60" : "text-ink-soft"
              )}
            >
              <p>
                <a
                  href={`mailto:${contact.email}`}
                  className={cn(
                    "transition-colors",
                    dark ? "hover:text-brand-blue-light" : "hover:text-brand-blue"
                  )}
                >
                  {contact.email}
                </a>
              </p>
              <p>
                <a
                  href={`tel:${contact.phone.replace(/[^0-9+]/g, "")}`}
                  className={cn(
                    "transition-colors",
                    dark ? "hover:text-brand-blue-light" : "hover:text-brand-blue"
                  )}
                >
                  {contact.phone}
                </a>
              </p>
              <p className="leading-relaxed">{contact.address}</p>
            </address>
          </div>
        </AnimatedSection>

        <div
          className={cn(
            "mt-12 flex flex-col items-center gap-3 border-t pt-8 text-center text-xs sm:flex-row sm:flex-wrap sm:justify-between",
            dark ? "border-white/10 text-white/40" : "border-ink/5 text-ink-faint"
          )}
        >
          <span>{footer.copyright}</span>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link
              href="/legal#license"
              className={cn(
                "transition-colors",
                dark ? "hover:text-brand-blue-light" : "hover:text-brand-blue"
              )}
            >
              License
            </Link>
            <Link
              href="/legal#refund"
              className={cn(
                "transition-colors",
                dark ? "hover:text-brand-blue-light" : "hover:text-brand-blue"
              )}
            >
              นโยบายคืนเงิน
            </Link>
            <Link
              href="/admin"
              className={cn(
                "inline-flex items-center gap-1.5 transition-colors",
                dark
                  ? "text-white/35 hover:text-brand-blue-light"
                  : "text-ink-faint/70 hover:text-brand-blue"
              )}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              ผู้ดูแลระบบ
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
