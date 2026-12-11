import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell, NavegacaoMobile } from "@/components/app-shell";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://rcsconcursoscomia.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "RCS Concursos com IA — Simulados e Questões Comentadas",
  description:
    "Treine exatamente o que cai na sua prova com questões comentadas por IA no estilo da banca. Edital Italva 2026 e qualquer concurso.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteUrl,
    siteName: "RCS Concursos com IA",
    title: "RCS Concursos com IA — Treine no estilo da sua banca",
    description:
      "Simulados com o peso oficial do edital e Modo Resolver comentado para Técnico em Radiologia, Técnico em Enfermagem, Professor de Matemática e qualquer edital.",
  },
  twitter: {
    card: "summary_large_image",
    title: "RCS Concursos com IA — Simulados e Questões Comentadas",
    description:
      "Edital verticalizado por IA, perfil real da banca e questões comentadas passo a passo.",
  },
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
