import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
});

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
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-blue-600 selection:text-white"
      >
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
