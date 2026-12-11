import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Database,
  Download,
  FileQuestion,
  GraduationCap,
  Sparkles,
} from "lucide-react";

import { SeedButton } from "@/components/seed-button";
import { DificuldadeBadge, StatusBadge } from "@/components/status-badge";
import { garantirSeed } from "@/lib/seed";
import { listarQuestoes, obterEstatisticas } from "@/lib/questoes";
import { labelDificuldade, labelStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await garantirSeed();
  const [stats, recentes] = await Promise.all([
    obterEstatisticas(),
    listarQuestoes({ limite: 6, ordenacao: "recentes" }),
  ]);

  const cards = [
    {
      label: "Questões no banco",
      valor: stats.total,
      icon: Database,
      cor: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Aprovadas",
      valor: stats.porStatus.aprovada ?? 0,
      icon: CheckCircle2,
      cor: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Pendentes",
      valor: stats.porStatus.pendente ?? 0,
      icon: Clock3,
      cor: "bg-amber-50 text-amber-600",
    },
    {
      label: "Para revisar",
      valor: stats.porStatus.revisar ?? 0,
      icon: AlertCircle,
      cor: "bg-sky-50 text-sky-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-600">Painel de estudos</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Seu banco de questões comentadas
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Gere questões por tema ou a partir do edital em PDF, revise cada distrator e exporte em
            JSON, Markdown ou CSV.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <SeedButton />
          <Link
            href="/editais"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            Subir Edital
          </Link>
          <Link
            href="/gerar"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Sparkles className="h-4 w-4" /> Gerar bloco de questões
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icone = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{card.label}</p>
                <span className={`grid h-9 w-9 place-items-center rounded-xl ${card.cor}`}>
                  <Icone className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{card.valor}</p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Questões recentes</h2>
              <p className="text-xs text-slate-500">Últimas inclusões no banco</p>
            </div>
            <Link
              href="/banco"
              className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800"
            >
              Ver banco <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {recentes.questoes.map((questao) => (
              <li key={questao.id} className="flex items-start justify-between gap-4 px-5 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-indigo-600">{questao.id}</span>
                    <StatusBadge
                      status={questao.status_revisao}
                      label={labelStatus(questao.status_revisao)}
                    />
                    <DificuldadeBadge
                      dificuldade={questao.dificuldade}
                      label={labelDificuldade(questao.dificuldade)}
                    />
                  </div>
                  <p className="mt-1 truncate text-sm font-medium text-slate-800">
                    {questao.subtema || questao.disciplina}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{questao.enunciado}</p>
                </div>
                <Link
                  href={`/banco?busca=${questao.id}`}
                  className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Abrir
                </Link>
              </li>
            ))}
            {!recentes.questoes.length && (
              <li className="px-5 py-10 text-center text-sm text-slate-500">
                Nenhuma questão ainda. Gere um bloco para começar.
              </li>
            )}
          </ul>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white shadow-sm">
            <Sparkles className="h-6 w-6 text-indigo-200" />
            <h2 className="mt-4 text-lg font-semibold">Gere a partir do edital</h2>
            <p className="mt-2 text-sm leading-relaxed text-indigo-100">
              Envie o PDF do conteúdo programático, selecione os trechos e gere lotes de 5 a 15
              questões com gabarito e análise de cada distrator.
            </p>
            <Link
              href="/gerar"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50"
            >
              Abrir painel de geração <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Ações rápidas</h2>
            <div className="mt-4 space-y-2">
              <Link
                href="/treino"
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/50"
              >
                <span className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-indigo-600" /> Iniciar modo treino
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
              <a
                href="/api/export?formato=md"
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/50"
              >
                <span className="flex items-center gap-2">
                  <Download className="h-4 w-4 text-indigo-600" /> Exportar banco em Markdown
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </a>
              <a
                href="/api/export?formato=csv"
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/50"
              >
                <span className="flex items-center gap-2">
                  <FileQuestion className="h-4 w-4 text-indigo-600" /> Exportar banco em CSV
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </a>
            </div>
          </div>

          {stats.porArea.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">Distribuição por área</h2>
              <div className="mt-4 space-y-3">
                {stats.porArea.map((item) => {
                  const maior = Math.max(...stats.porArea.map((area) => area.total), 1);
                  return (
                    <div key={item.area}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">{item.area}</span>
                        <span className="text-slate-500">{item.total}</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-indigo-500"
                          style={{ width: `${Math.max((item.total / maior) * 100, 6)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
