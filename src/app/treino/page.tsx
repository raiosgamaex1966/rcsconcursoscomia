"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Loader2,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { DificuldadeBadge } from "@/components/status-badge";
import { labelDificuldade, labelModalidade, type Questao } from "@/lib/types";

const INPUT = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const LABEL = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500";

type Resposta = { escolhida: string; correta: boolean };

function embaralhar<T>(itens: T[]): T[] {
  const copia = [...itens];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export default function TreinoPage() {
  const [fase, setFase] = useState<"config" | "treino" | "fim">("config");
  const [areas, setAreas] = useState<string[]>([]);
  const [subtemas, setSubtemas] = useState<string[]>([]);
  const [editais, setEditais] = useState<Array<{ id: string; titulo: string; banca?: string }>>([]);
  const [editalId, setEditalId] = useState("todos");
  const [area, setArea] = useState("todas");
  const [subtema, setSubtema] = useState("todos");
  const [apenasAprovadas, setApenasAprovadas] = useState(false);
  const [quantidade, setQuantidade] = useState(10);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  const [questoes, setQuestoes] = useState<Questao[]>([]);
  const [indice, setIndice] = useState(0);
  const [selecionada, setSelecionada] = useState("");
  const [confirmada, setConfirmada] = useState(false);
  const [respostas, setRespostas] = useState<Record<string, Resposta>>({});

  useEffect(() => {
    fetch("/api/questoes?limite=1&facetas=1")
      .then((resposta) => resposta.json())
      .then((dados) => {
        if (dados.facetas) {
          setAreas(dados.facetas.areas ?? []);
          setSubtemas(dados.facetas.subtemas ?? []);
          setEditais(dados.facetas.editais ?? []);
        }
      })
      .catch(() => undefined);
  }, []);

  async function iniciar() {
    setCarregando(true);
    setErro("");
    try {
      const params = new URLSearchParams({ limite: "200", ordenacao: "recentes" });
      if (editalId !== "todos") params.set("editalId", editalId);
      if (area !== "todas") params.set("area", area);
      if (subtema !== "todos") params.set("subtema", subtema);
      if (apenasAprovadas) params.set("status", "aprovada");
      const resposta = await fetch(`/api/questoes?${params.toString()}`);
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro ?? "Falha ao carregar questões.");
      const disponiveis = (dados.questoes as Questao[]).filter(
        (questao) => questao.status_revisao !== "descartada",
      );
      if (!disponiveis.length) {
        throw new Error("Não há questões disponíveis para os filtros escolhidos.");
      }
      const selecionadas = embaralhar(disponiveis).slice(0, Math.max(quantidade, 1));
      setQuestoes(selecionadas);
      setIndice(0);
      setSelecionada("");
      setConfirmada(false);
      setRespostas({});
      setFase("treino");
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao iniciar o treino.");
    } finally {
      setCarregando(false);
    }
  }

  function confirmar() {
    const questao = questoes[indice];
    if (!questao || !selecionada || confirmada) return;
    setRespostas((atuais) => ({
      ...atuais,
      [questao.id]: { escolhida: selecionada, correta: selecionada === questao.gabarito },
    }));
    setConfirmada(true);
  }

  function avancar() {
    if (indice + 1 >= questoes.length) {
      setFase("fim");
      return;
    }
    setIndice((atual) => atual + 1);
    setSelecionada("");
    setConfirmada(false);
  }

  const questao = questoes[indice];
  const acertos = Object.values(respostas).filter((resposta) => resposta.correta).length;

  if (fase === "config") {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <p className="text-sm font-medium text-indigo-600">Modo treino</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Resolva como em uma prova
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            O gabarito e os comentários ficam ocultos até você confirmar a resposta. Ao final, veja
            seu aproveitamento e revise os erros.
          </p>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            {editais.length > 0 && (
              <div className="sm:col-span-2">
                <label className={LABEL}>Edital</label>
                <select
                  className={INPUT}
                  value={editalId}
                  onChange={(event) => setEditalId(event.target.value)}
                >
                  <option value="todos">Todos os editais e questões avulsas</option>
                  {editais.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.titulo}
                      {item.banca ? ` · Banca: ${item.banca}` : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className={LABEL}>Área</label>
              <select className={INPUT} value={area} onChange={(event) => setArea(event.target.value)}>
                <option value="todas">Todas as áreas</option>
                {areas.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL}>Subtema</label>
              <select
                className={INPUT}
                value={subtema}
                onChange={(event) => setSubtema(event.target.value)}
              >
                <option value="todos">Todos os subtemas</option>
                {subtemas.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL}>Quantidade de questões</label>
              <input
                className={INPUT}
                type="number"
                min={1}
                max={50}
                value={quantidade}
                onChange={(event) => setQuantidade(Number(event.target.value))}
              />
            </div>
          </div>

          {erro && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {erro}
            </div>
          )}

          <button
            type="button"
            onClick={iniciar}
            disabled={carregando}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
          >
            {carregando ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <GraduationCap className="h-4 w-4" />
            )}
            {carregando ? "Preparando..." : "Iniciar treino"}
          </button>
        </section>
      </div>
    );
  }

  if (fase === "fim") {
    const percentual = questoes.length ? Math.round((acertos / questoes.length) * 100) : 0;
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
            <GraduationCap className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-slate-950">Treino concluído</h1>
          <p className="mt-2 text-sm text-slate-600">
            Você acertou {acertos} de {questoes.length} questões.
          </p>
          <p className="mt-4 text-5xl font-semibold tracking-tight text-indigo-600">{percentual}%</p>
          {(() => {
            const porDisc = new Map<string, { total: number; acertos: number }>();
            for (const q of questoes) {
              const atual = porDisc.get(q.disciplina) ?? { total: 0, acertos: 0 };
              atual.total += 1;
              if (respostas[q.id]?.correta) atual.acertos += 1;
              porDisc.set(q.disciplina, atual);
            }
            const entradas = Array.from(porDisc.entries());
            if (entradas.length <= 1) return null;
            return (
              <div className="mt-5 grid gap-2 text-left sm:grid-cols-2">
                {entradas.map(([disc, dados]) => {
                  const pct = Math.round((dados.acertos / dados.total) * 100);
                  return (
                    <div
                      key={disc}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-slate-700">{disc}</span>
                      <span className="font-semibold text-indigo-700">
                        {dados.acertos}/{dados.total} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })()}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setQuestoes(embaralhar(questoes));
                setIndice(0);
                setSelecionada("");
                setConfirmada(false);
                setRespostas({});
                setFase("treino");
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" /> Refazer este bloco
            </button>
            <button
              type="button"
              onClick={() => setFase("config")}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Novo treino <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Revisão das respostas</h2>
          {questoes.map((item, posicao) => {
            const resposta = respostas[item.id];
            return (
              <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Questão {posicao + 1} · {item.id} · {item.subtema}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-800">{item.enunciado}</p>
                  </div>
                  {resposta?.correta ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
                  )}
                </div>
                <div className="mt-3 space-y-1.5 text-sm">
                  <p className="text-slate-600">
                    Sua resposta:{" "}
                    <span className={resposta?.correta ? "font-semibold text-emerald-700" : "font-semibold text-rose-700"}>
                      {resposta?.escolhida ?? "—"}
                    </span>
                  </p>
                  <p className="text-slate-600">
                    Gabarito: <span className="font-semibold text-emerald-700">{item.gabarito}</span>
                  </p>
                  <p className="mt-2 rounded-lg bg-slate-50 p-3 leading-relaxed text-slate-600">
                    {item.comentario_correta}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <Link href="/banco" className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600">
          Ir para o banco de questões <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (!questao) return null;
  const letras = Object.keys(questao.alternativas).sort();
  const respostaAtual = respostas[questao.id];

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Questão {indice + 1} de {questoes.length}
          </p>
          <h1 className="mt-0.5 text-lg font-semibold text-slate-900">
            {questao.subtema || questao.disciplina}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <DificuldadeBadge
            dificuldade={questao.dificuldade}
            label={labelDificuldade(questao.dificuldade)}
          />
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
            {labelModalidade(questao.modalidade)}
          </span>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            {acertos} acerto(s)
          </span>
        </div>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${((indice + (confirmada ? 1 : 0)) / questoes.length) * 100}%` }}
        />
      </div>

      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-slate-800">
          {questao.enunciado}
        </p>
        <div className="mt-5 space-y-2.5">
          {letras.map((letra) => {
            const ehGabarito = letra === questao.gabarito;
            const ehEscolhida = letra === selecionada;
            let estilo = "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/40";
            if (confirmada) {
              if (ehGabarito) estilo = "border-emerald-300 bg-emerald-50";
              else if (ehEscolhida) estilo = "border-rose-300 bg-rose-50";
              else estilo = "border-slate-200 bg-slate-50/60 opacity-70";
            } else if (ehEscolhida) {
              estilo = "border-indigo-400 bg-indigo-50 ring-2 ring-indigo-100";
            }
            return (
              <button
                key={letra}
                type="button"
                disabled={confirmada}
                onClick={() => setSelecionada(letra)}
                className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${estilo}`}
              >
                <span
                  className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full font-mono text-xs font-semibold ${
                    confirmada && ehGabarito
                      ? "bg-emerald-600 text-white"
                      : confirmada && ehEscolhida
                        ? "bg-rose-600 text-white"
                        : ehEscolhida
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {letra}
                </span>
                <span className="leading-relaxed text-slate-700">{questao.alternativas[letra]}</span>
                {confirmada && ehGabarito && (
                  <CheckCircle2 className="ml-auto h-5 w-5 shrink-0 text-emerald-600" />
                )}
                {confirmada && ehEscolhida && !ehGabarito && (
                  <XCircle className="ml-auto h-5 w-5 shrink-0 text-rose-600" />
                )}
              </button>
            );
          })}
        </div>

        {!confirmada ? (
          <button
            type="button"
            onClick={confirmar}
            disabled={!selecionada}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Confirmar resposta <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <div className="mt-6 space-y-4">
            <div
              className={`rounded-xl border p-4 ${
                respostaAtual?.correta
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-rose-200 bg-rose-50"
              }`}
            >
              <p
                className={`flex items-center gap-2 text-sm font-semibold ${
                  respostaAtual?.correta ? "text-emerald-800" : "text-rose-800"
                }`}
              >
                {respostaAtual?.correta ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <XCircle className="h-5 w-5" />
                )}
                {respostaAtual?.correta
                  ? "Resposta correta!"
                  : `Resposta incorreta. O gabarito é ${questao.gabarito}.`}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {questao.comentario_correta}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Análise dos distratores
              </h3>
              <div className="mt-2 space-y-2">
                {Object.entries(questao.comentario_distratores).map(([letra, comentario]) => (
                  <div key={letra} className="flex gap-2 text-sm">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-slate-200 font-mono text-[11px] font-semibold text-slate-600">
                      {letra}
                    </span>
                    <p className="leading-relaxed text-slate-600">{comentario}</p>
                  </div>
                ))}
              </div>
              {questao.referencia && (
                <p className="mt-3 border-t border-slate-200 pt-2 text-xs text-slate-500">
                  <span className="font-medium">Referência:</span> {questao.referencia}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={avancar}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              {indice + 1 >= questoes.length ? "Ver resultado" : "Próxima questão"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </article>
    </div>
  );
}