"use client";

import { useState } from "react";
import { BookOpen, Check, ChevronDown, ChevronUp, Pencil, Trash2, X } from "lucide-react";

import { DificuldadeBadge, StatusBadge } from "@/components/status-badge";
import {
  DIFICULDADES,
  STATUS_REVISAO,
  formatarData,
  labelDificuldade,
  labelModalidade,
  labelStatus,
  type Questao,
} from "@/lib/types";

const INPUT = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const LABEL = "mb-1 block text-xs font-medium text-slate-600";

type Draft = {
  area: string;
  disciplina: string;
  subtema: string;
  banca_estilo: string;
  ano: string;
  dificuldade: string;
  enunciado: string;
  alternativas: Record<string, string>;
  gabarito: string;
  comentario_correta: string;
  comentario_distratores: Record<string, string>;
  referencia: string;
  status_revisao: string;
};

function paraDraft(questao: Questao): Draft {
  return {
    area: questao.area,
    disciplina: questao.disciplina,
    subtema: questao.subtema,
    banca_estilo: questao.banca_estilo,
    ano: questao.ano?.toString() ?? "",
    dificuldade: questao.dificuldade,
    enunciado: questao.enunciado,
    alternativas: { ...questao.alternativas },
    gabarito: questao.gabarito,
    comentario_correta: questao.comentario_correta,
    comentario_distratores: { ...questao.comentario_distratores },
    referencia: questao.referencia,
    status_revisao: questao.status_revisao,
  };
}

export function QuestaoView({
  questao,
  selecionada = false,
  onSelecionar,
  onAtualizada,
  onExcluida,
  expandido = false,
  modoResolver = false,
  somenteLeitura = false,
}: {
  questao: Questao;
  selecionada?: boolean;
  onSelecionar?: (id: string, checked: boolean) => void;
  onAtualizada?: (questao: Questao) => void;
  onExcluida?: (id: string) => void;
  expandido?: boolean;
  modoResolver?: boolean;
  somenteLeitura?: boolean;
}) {
  const [editando, setEditando] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => paraDraft(questao));
  const [comentariosAbertos, setComentariosAbertos] = useState(expandido);
  const [respostaUsuario, setRespostaUsuario] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function patch(payload: Record<string, unknown>): Promise<Questao | null> {
    setSalvando(true);
    setErro("");
    try {
      const resposta = await fetch(`/api/questoes/${encodeURIComponent(questao.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro ?? "Falha ao salvar.");
      onAtualizada?.(dados.questao);
      return dados.questao as Questao;
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao salvar.");
      return null;
    } finally {
      setSalvando(false);
    }
  }

  async function salvar() {
    if (!draft.enunciado.trim()) {
      setErro("O enunciado não pode ficar vazio.");
      return;
    }
    const ano = draft.ano.trim() ? Number(draft.ano) : null;
    const atualizada = await patch({
      area: draft.area,
      disciplina: draft.disciplina,
      subtema: draft.subtema,
      banca_estilo: draft.banca_estilo,
      ano: Number.isFinite(ano) ? ano : null,
      dificuldade: draft.dificuldade,
      enunciado: draft.enunciado,
      alternativas: draft.alternativas,
      gabarito: draft.gabarito,
      comentario_correta: draft.comentario_correta,
      comentario_distratores: draft.comentario_distratores,
      referencia: draft.referencia,
      status_revisao: draft.status_revisao,
    });
    if (atualizada) setEditando(false);
  }

  async function excluir() {
    if (!window.confirm(`Excluir a questão ${questao.id}? Esta ação não pode ser desfeita.`)) return;
    setSalvando(true);
    setErro("");
    try {
      const resposta = await fetch(`/api/questoes/${encodeURIComponent(questao.id)}`, {
        method: "DELETE",
      });
      if (!resposta.ok) {
        const dados = await resposta.json();
        throw new Error(dados.erro ?? "Falha ao excluir.");
      }
      onExcluida?.(questao.id);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao excluir.");
    } finally {
      setSalvando(false);
    }
  }

  const letras = Object.keys(questao.alternativas).sort();

  return (
    <article
      className={`rounded-2xl border bg-white shadow-sm transition ${
        selecionada ? "border-indigo-400 ring-2 ring-indigo-100" : "border-slate-200"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex min-w-0 items-start gap-3">
          {onSelecionar && (
            <input
              type="checkbox"
              checked={selecionada}
              onChange={(event) => onSelecionar(questao.id, event.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              aria-label={`Selecionar ${questao.id}`}
            />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-indigo-600">{questao.id}</span>
              {!somenteLeitura && (
                <StatusBadge status={questao.status_revisao} label={labelStatus(questao.status_revisao)} />
              )}
              <DificuldadeBadge
                dificuldade={questao.dificuldade}
                label={labelDificuldade(questao.dificuldade)}
              />
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
                {labelModalidade(questao.modalidade)}
              </span>
            </div>
            <h3 className="mt-1.5 text-sm font-semibold text-slate-900">
              {questao.subtema || questao.disciplina}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {questao.area} · {questao.banca_estilo || "Concurso"} · {questao.ano ?? "—"} · criada em{" "}
              {formatarData(questao.criado_em)}
            </p>
          </div>
        </div>
        {!somenteLeitura && (
          <div className="flex items-center gap-2">
            <select
              value={questao.status_revisao}
              onChange={(event) => patch({ status_revisao: event.target.value })}
              disabled={salvando}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700 outline-none focus:border-indigo-500"
              aria-label="Status de revisão"
            >
              {STATUS_REVISAO.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            {!editando && (
              <button
                type="button"
                onClick={() => {
                  setDraft(paraDraft(questao));
                  setEditando(true);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
              >
                <Pencil className="h-3.5 w-3.5" /> Editar
              </button>
            )}
            <button
              type="button"
              onClick={excluir}
              disabled={salvando}
              className="inline-flex items-center rounded-lg border border-slate-300 p-1.5 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              aria-label="Excluir questão"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {erro && (
        <div className="mx-5 mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {erro}
        </div>
      )}

      {editando ? (
        <div className="space-y-4 px-5 py-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={LABEL}>Área</label>
              <input
                className={INPUT}
                value={draft.area}
                onChange={(event) => setDraft({ ...draft, area: event.target.value })}
              />
            </div>
            <div>
              <label className={LABEL}>Disciplina</label>
              <input
                className={INPUT}
                value={draft.disciplina}
                onChange={(event) => setDraft({ ...draft, disciplina: event.target.value })}
              />
            </div>
            <div>
              <label className={LABEL}>Subtema</label>
              <input
                className={INPUT}
                value={draft.subtema}
                onChange={(event) => setDraft({ ...draft, subtema: event.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL}>Banca/estilo</label>
                <input
                  className={INPUT}
                  value={draft.banca_estilo}
                  onChange={(event) => setDraft({ ...draft, banca_estilo: event.target.value })}
                />
              </div>
              <div>
                <label className={LABEL}>Ano</label>
                <input
                  className={INPUT}
                  value={draft.ano}
                  inputMode="numeric"
                  onChange={(event) => setDraft({ ...draft, ano: event.target.value })}
                />
              </div>
            </div>
          </div>

          <div>
            <label className={LABEL}>Enunciado</label>
            <textarea
              className={`${INPUT} min-h-28 resize-y`}
              value={draft.enunciado}
              onChange={(event) => setDraft({ ...draft, enunciado: event.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className={LABEL}>Alternativas</label>
            {Object.keys(draft.alternativas)
              .sort()
              .map((letra) => (
                <div key={letra} className="flex items-start gap-2">
                  <span className="mt-2 w-6 font-mono text-sm font-semibold text-slate-500">{letra}</span>
                  <textarea
                    className={`${INPUT} min-h-11 flex-1 resize-y`}
                    value={draft.alternativas[letra]}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        alternativas: { ...draft.alternativas, [letra]: event.target.value },
                      })
                    }
                  />
                </div>
              ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={LABEL}>Gabarito</label>
              <select
                className={INPUT}
                value={draft.gabarito}
                onChange={(event) => setDraft({ ...draft, gabarito: event.target.value })}
              >
                {Object.keys(draft.alternativas)
                  .sort()
                  .map((letra) => (
                    <option key={letra} value={letra}>
                      {letra}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className={LABEL}>Dificuldade</label>
              <select
                className={INPUT}
                value={draft.dificuldade}
                onChange={(event) => setDraft({ ...draft, dificuldade: event.target.value })}
              >
                {DIFICULDADES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL}>Status</label>
              <select
                className={INPUT}
                value={draft.status_revisao}
                onChange={(event) => setDraft({ ...draft, status_revisao: event.target.value })}
              >
                {STATUS_REVISAO.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={LABEL}>Comentário da alternativa correta</label>
            <textarea
              className={`${INPUT} min-h-24 resize-y`}
              value={draft.comentario_correta}
              onChange={(event) => setDraft({ ...draft, comentario_correta: event.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className={LABEL}>Comentário dos distratores</label>
            {Object.keys(draft.alternativas)
              .sort()
              .filter((letra) => letra !== draft.gabarito)
              .map((letra) => (
                <div key={letra} className="flex items-start gap-2">
                  <span className="mt-2 w-6 font-mono text-sm font-semibold text-slate-500">{letra}</span>
                  <textarea
                    className={`${INPUT} min-h-16 flex-1 resize-y`}
                    value={draft.comentario_distratores[letra] ?? ""}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        comentario_distratores: {
                          ...draft.comentario_distratores,
                          [letra]: event.target.value,
                        },
                      })
                    }
                  />
                </div>
              ))}
          </div>

          <div>
            <label className={LABEL}>Referência técnica/normativa</label>
            <input
              className={INPUT}
              value={draft.referencia}
              onChange={(event) => setDraft({ ...draft, referencia: event.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setEditando(false);
                setErro("");
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <X className="h-4 w-4" /> Cancelar
            </button>
            <button
              type="button"
              onClick={salvar}
              disabled={salvando}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Check className="h-4 w-4" /> {salvando ? "Salvando..." : "Salvar alterações"}
            </button>
          </div>
        </div>
      ) : (
        <div className="px-5 py-5">
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-slate-800">
            {questao.enunciado}
          </p>
          <ul className="mt-4 space-y-2">
            {letras.map((letra) => {
              const correta = letra === questao.gabarito;
              const oculto = modoResolver && respostaUsuario === null;
              const escolhida = respostaUsuario === letra;
              const mostrarVerde = !oculto && correta;
              const mostrarVermelho = !oculto && escolhida && !correta;

              return (
                <li key={letra}>
                  <button
                    type="button"
                    disabled={!modoResolver || respostaUsuario !== null}
                    onClick={() => {
                      if (!modoResolver || respostaUsuario !== null) return;
                      setRespostaUsuario(letra);
                      setComentariosAbertos(true);
                    }}
                    className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                      mostrarVerde
                        ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                        : mostrarVermelho
                          ? "border-rose-300 bg-rose-50 text-rose-900"
                          : oculto
                            ? "cursor-pointer border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40"
                            : "border-slate-200 bg-slate-50/60 text-slate-700"
                    }`}
                  >
                    <span
                      className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full font-mono text-xs font-semibold ${
                        mostrarVerde
                          ? "bg-emerald-600 text-white"
                          : mostrarVermelho
                            ? "bg-rose-600 text-white"
                            : "bg-white text-slate-500 ring-1 ring-slate-300"
                      }`}
                    >
                      {letra}
                    </span>
                    <span className="leading-relaxed">{questao.alternativas[letra]}</span>
                    {mostrarVerde && (
                      <span className="ml-auto shrink-0 text-xs font-semibold text-emerald-700">
                        {escolhida ? "Acertou!" : "Gabarito"}
                      </span>
                    )}
                    {mostrarVermelho && (
                      <span className="ml-auto shrink-0 text-xs font-semibold text-rose-700">
                        Sua escolha (Errada)
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {(!modoResolver || respostaUsuario !== null) && (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setComentariosAbertos((aberto) => !aberto)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-800"
                >
                  <BookOpen className="h-4 w-4" />
                  {comentariosAbertos ? "Ocultar comentários" : "Ver comentários e distratores"}
                  {comentariosAbertos ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                {modoResolver && respostaUsuario !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setRespostaUsuario(null);
                      setComentariosAbertos(false);
                    }}
                    className="text-xs font-medium text-slate-500 underline hover:text-slate-700"
                  >
                    Refazer questão
                  </button>
                )}
              </div>

              {comentariosAbertos && (
                <div className="mt-3 space-y-3 rounded-xl bg-slate-50 p-4">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                      Por que a {questao.gabarito} está correta
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700">
                      {questao.comentario_correta || "Sem comentário."}
                    </p>
                  </div>
                  <div className="space-y-2">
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
                    <p className="border-t border-slate-200 pt-2 text-xs text-slate-500">
                      <span className="font-medium">Referência:</span> {questao.referencia}
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </article>
  );
}