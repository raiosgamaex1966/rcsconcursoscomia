"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Cpu,
  Database,
  ExternalLink,
  FileSearch,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Sparkles,
} from "lucide-react";
import { AiConfigModal, useAiOverride } from "@/components/ai-config-modal";

const NAVEGACAO_ADMIN = [
  { href: "/painel", label: "Visão Geral", icon: LayoutDashboard },
  { href: "/editais", label: "Editais & Verticalizar", icon: FolderKanban },
  { href: "/bancas", label: "Perfis de Banca", icon: FileSearch },
  { href: "/gerar", label: "Gerar Questões", icon: Sparkles },
  { href: "/banco", label: "Banco & Curadoria", icon: Database },
  { href: "/treino", label: "Simulado & Desempenho", icon: GraduationCap },
];

const NAVEGACAO_ALUNO = [
  { href: "/treino", label: "Simulado & Desempenho", icon: GraduationCap },
  { href: "/banco", label: "Banco de Questões", icon: Database },
];

function useUserRole(skip: boolean) {
  const [role, setRole] = useState<"admin" | "aluno">("admin");

  useEffect(() => {
    if (skip) return;
    let ativo = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { role?: "admin" | "aluno" } | null) => {
        if (ativo && data?.role) {
          setRole(data.role);
        }
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [skip]);

  return role;
}

function isPublicShellHidden(pathname: string) {
  return pathname === "/" || pathname.startsWith("/vendas") || pathname.startsWith("/login");
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [modalIa, setModalIa] = useState(false);
  const { aiOverride, salvar } = useAiOverride();
  const escondido = isPublicShellHidden(pathname);
  const role = useUserRole(escondido);
  const navegacao = role === "aluno" ? NAVEGACAO_ALUNO : NAVEGACAO_ADMIN;

  if (escondido) {
    return <>{children}</>;
  }

  async function sair() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const iaBadgeStyle = aiOverride.apiKey
    ? "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100/70"
    : "bg-blue-50 border-blue-200 text-blue-800 hover:bg-blue-100/70";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md no-print">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            <Link href={role === "aluno" ? "/treino" : "/painel"} className="flex items-center gap-3 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-teal-600 text-white shadow-xs transition group-hover:opacity-95">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold tracking-tight text-slate-900">
                    RCS <span className="text-blue-600">Concursos</span>
                  </span>
                  <span className="hidden sm:inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-blue-800">
                    {role === "aluno" ? "Área do Aluno" : "Multi-Editais"}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {role === "aluno"
                    ? "Treino no estilo da banca com Modo Resolver comentado"
                    : "Verticalizador de Editais, Motor IA Multi-Matérias e Banco Comentado"}
                </p>
              </div>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              {role === "aluno" ? (
                <span className="inline-flex items-center rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 sm:hidden">
                  Área do Aluno
                </span>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setModalIa(true)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${iaBadgeStyle}`}
                  >
                    <Cpu className="h-4 w-4 shrink-0" />
                    <span className="hidden sm:inline">Motor IA:</span>
                    <span className="font-mono font-bold">
                      {aiOverride.apiKey ? aiOverride.provider : "Auto"}
                    </span>
                  </button>
                  <Link
                    href="/"
                    className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Página de vendas
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/gerar"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Gerar bloco
                  </Link>
                </>
              )}
              <button
                type="button"
                onClick={sair}
                title="Sair da conta"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sair</span>
              </button>
            </div>
          </div>

          <nav className="flex items-center gap-1 overflow-x-auto -mb-px pt-0.5">
            {navegacao.map((item) => {
              const Icone = item.icon;
              const ativo = pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-xs sm:text-[13px] font-bold whitespace-nowrap transition ${
                    ativo
                      ? "border-blue-600 text-blue-700"
                      : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  <Icone className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>

      <footer className="mt-8 border-t border-slate-200 bg-white py-4 no-print">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>
            <strong>RCS Concursos</strong> — Plataforma Multi-Editais de Questões Comentadas
          </span>
          <span className="font-mono text-[11px]">
            Instituto Ação · Edital Italva 01/2026 · Modo Resolver Comentado
          </span>
        </div>
      </footer>

      <AiConfigModal
        aberto={modalIa}
        onFechar={() => setModalIa(false)}
        aiOverride={aiOverride}
        onSalvar={salvar}
      />
    </div>
  );
}
