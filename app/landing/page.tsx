"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Menu,
  X,
  Check,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
} from "lucide-react";

const navLinks = [
  { label: "Home", href: "home" },
  { label: "Services", href: "services" },
  { label: "Pricing", href: "pricing" },
  { label: "Portfolio", href: "portfolio" },
  { label: "Contact", href: "contact" },
];

const services = [
  {
    title: "Web Design",
    description:
      "Beautiful, conversion-focused websites crafted to represent your brand and grow your business.",
  },
  {
    title: "Development",
    description:
      "Clean, scalable code with modern frameworks and best practices for long-term performance.",
  },
  {
    title: "SEO & Marketing",
    description:
      "Data-driven strategies to increase visibility, traffic, and qualified leads for your business.",
  },
  {
    title: "Maintenance",
    description:
      "Ongoing support, updates, and monitoring so your site stays secure and always online.",
  },
];

const plans = [
  {
    name: "Basic",
    price: "$499",
    period: "/project",
    features: ["1-page landing", "Responsive layout", "Basic SEO setup", "Email support"],
  },
  {
    name: "Pro",
    price: "$999",
    period: "/project",
    features: [
      "5-page website",
      "CMS integration",
      "Advanced SEO",
      "Analytics setup",
      "Priority support",
    ],
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "$2,499",
    period: "/project",
    features: [
      "Custom web application",
      "Scalable architecture",
      "Dedicated account manager",
      "SLA & 24/7 support",
    ],
  },
];

const projects = [
  { title: "E-commerce Platform", category: "Development" },
  { title: "Brand Identity", category: "Design" },
  { title: "Mobile Banking App", category: "Fintech" },
  { title: "Restaurant Website", category: "Hospitality" },
  { title: "Real Estate Portal", category: "Property" },
  { title: "Startup Landing Page", category: "Marketing" },
];

export default function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      setMobileOpen(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    window.alert(`Thanks ${form.name}, we received your message and will be in touch soon.`);
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Sticky Navigation */}
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-slate-100 bg-white/90 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <a href="#" className="flex items-center gap-2">
            <Image src="/logo.svg" alt="SkyNine" width={120} height={40} className="h-8 w-auto" />
          </a>

          <div className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => scrollTo(link.href)}
                className="text-sm font-medium text-slate-600 transition-colors hover:text-brand-blue"
              >
                {link.label}
              </button>
            ))}
            <button
              onClick={() => scrollTo("contact")}
              className="rounded-full bg-brand-gradient px-5 py-2 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-90"
            >
              Get Started
            </button>
          </div>

          <button
            className="rounded-md p-2 text-slate-600 md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-100 bg-white px-6 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <button
                  key={link.href}
                  onClick={() => scrollTo(link.href)}
                  className="text-left text-base font-medium text-slate-700"
                >
                  {link.label}
                </button>
              ))}
              <button
                onClick={() => scrollTo("contact")}
                className="mt-2 rounded-full bg-brand-gradient py-2 text-center font-semibold text-white"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section
        id="home"
        className="relative flex min-h-screen items-center justify-center overflow-hidden pt-16"
      >
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-50 to-sky-50" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-2">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Build a Premium Website for Your Business
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-600">
              We design, develop, and launch fast, responsive websites that help your brand stand out
              and convert visitors into customers.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button
                onClick={() => scrollTo("services")}
                className="inline-flex items-center gap-2 rounded-full bg-brand-gradient px-6 py-3 font-semibold text-white shadow-lg transition-opacity hover:opacity-90"
              >
                Explore Services
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => scrollTo("pricing")}
                className="rounded-full border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                View Pricing
              </button>
            </div>
          </div>
          <div className="relative hidden h-80 rounded-3xl bg-gradient-to-br from-brand-blue/20 to-brand-purple/20 lg:flex lg:h-[28rem]">
            <div className="absolute inset-0 flex items-center justify-center text-slate-400">
              <span className="rounded-xl bg-white/80 px-4 py-2 text-sm font-medium shadow-sm">
                Hero Graphic Placeholder
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Our Services</h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">
              Everything you need to build, launch, and grow your digital presence.
            </p>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <div
                key={service.title}
                className="group rounded-2xl bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                  <span className="text-xl font-bold">✦</span>
                </div>
                <h3 className="text-xl font-semibold text-slate-900">{service.title}</h3>
                <p className="mt-3 text-slate-600">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Pricing Plans</h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">
              Transparent pricing for every stage of your business.
            </p>
          </div>

          <div className="mt-14 grid gap-8 lg:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-3xl border p-8 transition-all hover:shadow-xl ${
                  plan.highlighted
                    ? "border-brand-blue/30 bg-gradient-to-b from-sky-50/50 to-white shadow-lg"
                    : "border-slate-200 bg-white"
                }`}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-gradient px-4 py-1 text-xs font-bold text-white">
                    Most Popular
                  </span>
                )}
                <h3 className="text-xl font-semibold text-slate-900">{plan.name}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-slate-900">{plan.price}</span>
                  <span className="text-slate-500">{plan.period}</span>
                </div>
                <ul className="mt-6 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-slate-600">
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button className="mt-8 w-full rounded-full bg-brand-gradient py-3 font-semibold text-white shadow-md transition-opacity hover:opacity-90">
                  Choose Plan
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Section */}
      <section id="portfolio" className="bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Our Portfolio</h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">
              A selection of recent projects we have delivered for clients.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <div key={project.title} className="group relative overflow-hidden rounded-2xl bg-white shadow-sm">
                <div className="h-56 w-full bg-gradient-to-br from-slate-200 to-slate-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent p-6 transition-opacity group-hover:opacity-90" />
                <div className="absolute bottom-0 left-0 p-6 text-white">
                  <span className="text-xs font-medium uppercase tracking-wide text-white/80">
                    {project.category}
                  </span>
                  <h3 className="mt-1 text-lg font-semibold">{project.title}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Footer */}
      <section id="contact" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-16 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Get in Touch</h2>
              <p className="mt-4 text-slate-600">
                Ready to start your next project? Fill out the form and we will get back to you
                within 24 hours.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div>
                  <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700">
                    Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition-colors focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition-colors focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                  />
                </div>
                <div>
                  <label htmlFor="message" className="mb-1 block text-sm font-medium text-slate-700">
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition-colors focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-brand-gradient py-3 font-semibold text-white shadow-md transition-opacity hover:opacity-90"
                >
                  Send Message
                </button>
              </form>
            </div>

            <div className="rounded-3xl bg-slate-50 p-8 lg:p-10">
              <h3 className="text-xl font-semibold text-slate-900">Contact Details</h3>
              <div className="mt-6 space-y-5">
                <a
                  href="mailto:hello@dechasawatgroup.com"
                  className="flex items-center gap-4 text-slate-600 transition-colors hover:text-brand-blue"
                >
                  <Mail className="h-5 w-5" />
                  hello@dechasawatgroup.com
                </a>
                <a
                  href="tel:+66942866661"
                  className="flex items-center gap-4 text-slate-600 transition-colors hover:text-brand-blue"
                >
                  <Phone className="h-5 w-5" />
                  094-286-6661
                </a>
                <div className="flex items-start gap-4 text-slate-600">
                  <MapPin className="h-5 w-5 shrink-0" />
                  <span>
                    201 บ้านกุดนางทุย หมู่ 9
                    <br />
                    บ้านทุ่ม, เมืองขอนแก่น 40000
                  </span>
                </div>
              </div>

              <div className="mt-8 h-48 w-full rounded-2xl bg-slate-200">
                <div className="flex h-full items-center justify-center text-slate-500">
                  Map Placeholder
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-slate-50 py-12">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2">
              <Image src="/logo.svg" alt="SkyNine" width={100} height={34} className="h-8 w-auto" />
            </div>
            <p className="text-sm text-slate-500">
              © {new Date().getFullYear()} Dechasawat Group. All rights reserved.
            </p>
            <div className="flex gap-4">
              {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm transition-colors hover:text-brand-blue"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
