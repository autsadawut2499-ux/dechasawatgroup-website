"use client";

import type { ReactNode } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingContactButton } from "@/components/layout/FloatingContactButton";

/** Shared dark chrome for every public Digital Store page. */
export function StoreShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-luxury-navy text-white antialiased">
      <Navbar forceSolid theme="dark" />
      {children}
      <Footer theme="dark" />
      <FloatingContactButton />
    </div>
  );
}
