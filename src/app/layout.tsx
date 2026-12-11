import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell, NavegacaoMobile } from "@/components/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "QuestIA — Gerador de Questões Comentadas",
  description:
    "Gere questões de concurso por tema ou PDF, revise distratores, treine e exporte seu banco comentado.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="bg-slate-50 pb-16 text-slate-900 antialiased lg:pb-0"
      >
        <AppShell>{children}</AppShell>
        <NavegacaoMobile />
      </body>
    </html>
  );
}
