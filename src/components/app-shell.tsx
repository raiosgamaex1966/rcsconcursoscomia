"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Database, ExternalLink, FileSearch, FileText, GraduationCap, KeyRound, LayoutDashboard, LogOut, Sparkles } from "lucide-react";
import { AiConfigModal, useAiOverride } from "@/components/ai-config-modal";

const NAVEGACAO_ADMIN = [
  { href: "/painel", label: "Visão geral", icon: LayoutDashboard },
  { href: "/editais", label: "Editais", icon: FileText },
  { href: "/bancas", label: "Bancas", icon: FileSearch },
  { href: "/gerar", label: "Gerar questões", icon: Sparkles },
  { href: "/banco", label: "Banco de questões", icon: Database },
  { href: "/treino", label: "Modo treino", icon: GraduationCap },
];

const NAVEGACAO_ALUNO = [
  { href: "/treino", label: "Modo treino", icon: GraduationCap },
  { href: "/banco", label: "Banco de questões", icon: Database },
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

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-6">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">QuestIA</p>
            <p className="text-xs text-slate-500">Questões comentadas</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navegacao.map((item) => {
            const ativo = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const Icone = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  ativo
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icone className={`h-4 w-4 ${ativo ? "text-indigo-600" : "text-slate-400"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-2 border-t border-slate-100 p-4">
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
          >
            <span>Página de vendas</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <p className="text-xs leading-relaxed text-slate-500">
            Gere blocos por tema ou PDF, revise os distratores e exporte para o seu estudo.
          </p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold">QuestIA</span>
          </div>
          <p className="hidden text-sm text-slate-500 lg:block">
            Gerador e banco de questões comentadas para concursos
          </p>
          <div className="flex items-center gap-2">
            {role === "aluno" ? (
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                Área do Aluno
              </span>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setModalIa(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <KeyRound className="h-3.5 w-3.5 text-indigo-600" />
                  {aiOverride.apiKey ? `IA: ${aiOverride.provider}` : "Configurar IA"}
                </button>
                <Link
                  href="/gerar"
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
                >
                  <Sparkles className="h-4 w-4" />
                  Gerar bloco
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={sair}
              title="Sair da conta"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-rose-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </header>
        <main className="px-4 py-6 pb-20 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
      <AiConfigModal
        aberto={modalIa}
        onFechar={() => setModalIa(false)}
        aiOverride={aiOverride}
        onSalvar={salvar}
      />
    </div>
  );
}

export function NavegacaoMobile() {
  const pathname = usePathname();
  const escondido = isPublicShellHidden(pathname);
  const role = useUserRole(escondido);
  const navegacao = role === "aluno" ? NAVEGACAO_ALUNO : NAVEGACAO_ADMIN;

  if (escondido) {
    return null;
  }
  return (
    <nav
      className={`fixed inset-x-0 bottom-0 z-30 grid border-t border-slate-200 bg-white lg:hidden ${
        role === "aluno" ? "grid-cols-2" : "grid-cols-6"
      }`}
    >
      {navegacao.map((item) => {
        const ativo = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icone = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-1 py-2 text-[11px] font-medium ${
              ativo ? "text-indigo-600" : "text-slate-500"
            }`}
          >
            <Icone className="h-4 w-4" />
            {item.label.replace(" questões", "")}
          </Link>
        );
      })}
    </nav>
  );
}