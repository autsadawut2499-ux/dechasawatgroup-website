"use client";

import Link from "next/link";
import { Facebook, Instagram, Linkedin, ShieldCheck, Sparkles } from "lucide-react";
import { useSiteStore } from "@/store/useSiteStore";
import { Container } from "@/components/ui/Container";
import { AnimatedSection } from "@/components/ui/AnimatedSection";
import { resolveNavHref } from "@/lib/utils";

const socials = [
  { icon: Facebook, href: "#", label: "Facebook" },
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Linkedin, href: "#", label: "LinkedIn" },
];

export function Footer() {
  const { navbar, footer, contact } = useSiteStore((state) => state.content);

  return (
    <footer className="relative border-t border-ink/5 bg-surface-off">
      <Container className="py-16">
        <AnimatedSection className="grid grid-cols-1 gap-12 md:grid-cols-4">
          <div className="md:col-span-2">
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
              <span className="text-lg font-bold text-ink">
                {navbar.logoText}
                <span className="text-brand-blue">{navbar.logoSubText}</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">
              {footer.description}
            </p>
            <div className="mt-6 flex gap-3">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 text-ink-soft transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:bg-brand-gradient hover:text-white hover:shadow-card"
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wide text-ink">เมนู</h4>
            <ul className="mt-4 space-y-3">
              {navbar.links.map((link) => (
                <li key={link.id}>
                  <a href={resolveNavHref(link.href)} className="text-sm text-ink-soft transition-colors hover:text-brand-blue">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wide text-ink">ติดต่อเรา</h4>
            <address className="mt-4 space-y-3 text-sm not-italic text-ink-soft">
              <p>
                <a href={`mailto:${contact.email}`} className="transition-colors hover:text-brand-blue">
                  {contact.email}
                </a>
              </p>
              <p>
                <a href={`tel:${contact.phone.replace(/[^0-9+]/g, "")}`} className="transition-colors hover:text-brand-blue">
                  {contact.phone}
                </a>
              </p>
              <p className="leading-relaxed">{contact.address}</p>
            </address>
          </div>
        </AnimatedSection>

        <div className="mt-12 flex flex-col items-center gap-3 border-t border-ink/5 pt-8 text-center text-xs text-ink-faint sm:flex-row sm:justify-between">
          <span>{footer.copyright}</span>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-ink-faint/70 transition-colors hover:text-brand-blue"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            ผู้ดูแลระบบ
          </Link>
        </div>
      </Container>
    </footer>
  );
}
