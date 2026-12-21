"use client";

import type { ReactNode } from "react";
import { AuthModal } from "@/components/store/AuthModal";
import { CartDrawer } from "@/components/store/CartDrawer";
import { CheckoutModal } from "@/components/store/CheckoutModal";
import { CourseDetailModal } from "@/components/store/CourseDetailModal";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { ToastStack } from "./ToastStack";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg)] text-[var(--ink)]">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[var(--z-toast)] focus:rounded-lg focus:bg-[var(--primary)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[var(--primary-ink)] focus:shadow-lg"
      >
        Pular para o conteúdo
      </a>
      <Navbar />
      <main id="conteudo-principal" className="flex-1">
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <CourseDetailModal />
      <CheckoutModal />
      <AuthModal />
      <ToastStack />
    </div>
  );
}
