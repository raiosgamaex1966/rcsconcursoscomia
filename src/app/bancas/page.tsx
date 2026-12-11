"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  FileSearch,
  Loader2,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useAiOverride } from "@/components/ai-config-modal";
import type { BancaPerfil, Dificuldade, Modalidade } from "@/lib/types";

const INPUT =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const LABEL = "mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500";

type BancaRascunho = {
  nome: string;
  modalidadePadrao: Modalidade;
  qtdAlternativas: 4 | 5;
  estiloEnunciado: string;
  padraoDistratores: string;
  nivelDificuldade: Dificuldade;
  observacoes: string;
};

export default function BancasPage() {
  const { aiOverride } = useAiOverride();
  const inputArquivo = useRef<HTMLInputElement>(null);

  const [bancas, setBancas] = useState<BancaPerfil[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const [nomeBanca, setNomeBanca] = useState("");
  const [nomeArquivo, setNomeArquivo] = useState("");
  const [textoProva, setTextoProva] = useState("");
  const [lendoPdf, setLendoPdf] = useState(false);
  const [analisando, setAnalisando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [rascunho, setRascunho] = useState<BancaRascunho | null>(null);

  async function recarregar() {
    const resp = await fetch("/api/bancas");
    const dados = await resp.json();
    if (resp.ok) setBancas(dados.bancas ?? []);
  }

  useEffect(() => {
    void fetch("/api/bancas")
      .then((r) => r.json())
      .then((d) => setBancas(d.bancas ?? []))
      .catch(() => undefined)
      .finally(() => setCarregando(false));
  }, []);

  async function processarArquivo(arquivo: File) {
    setErro("");
    setSucesso("");
    setLendoPdf(true);
    try {
      const formData = new FormData();
      formData.append("arquivo", arquivo);
      const resp = await fetch("/api/pdf", { method: "POST", body: formData });
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro ?? "Falha ao ler arquivo.");
      setNomeArquivo(dados.nome ?? arquivo.name);
      setTextoProva(dados.texto ?? "");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao ler PDF da prova.");
    } finally {
      setLendoPdf(false);
    }
  }

  async function analisarProva() {
    setErro("");
    setSucesso("");
    if (textoProva.trim().length < 50) {
      setErro("Envie o PDF de uma prova anterior ou cole o texto de algumas questões.");
      return;
    }
    setAnalisando(true);
    try {
      const resp = await fetch("/api/bancas/analisar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          texto: textoProva.trim(),
          nomeArquivo: nomeArquivo || "Prova.pdf",
          nomeBanca: nomeBanca.trim() || undefined,
          aiOverride: aiOverride.apiKey || aiOverride.provider !== "auto" ? aiOverride : undefined,
        }),
      });
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro ?? "Falha ao analisar prova.");
      const b = dados.banca;
      setRascunho({
        nome: b.nome,
        modalidadePadrao: b.modalidade_padrao,
        qtdAlternativas: b.qtd_alternativas,
        estiloEnunciado: b.estilo_enunciado,
        padraoDistratores: b.padrao_distratores,
        nivelDificuldade: b.nivel_dificuldade,
        observacoes: b.observacoes,
      });
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao analisar prova anterior.");
    } finally {
      setAnalisando(false);
    }
  }

  async function salvarBanca() {
    if (!rascunho || !rascunho.nome.trim()) return;
    setErro("");
    setSalvando(true);
    try {
      const resp = await fetch("/api/bancas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rascunho),
      });
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro ?? "Falha ao salvar perfil.");
      setSucesso(`Perfil da banca "${dados.banca.nome}" salvo com sucesso!`);
      setRascunho(null);
      setTextoProva("");
      setNomeArquivo("");
      setNomeBanca("");
      await recarregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao salvar perfil.");
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(id: string) {
    const resp = await fetch(`/api/bancas/${id}`, { method: "DELETE" });
    if (resp.ok) await recarregar();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Perfis de Banca (Provas Anteriores)
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Suba provas anteriores de uma banca (ex.: Instituto Ação, IBFC, Cebraspe). A IA analisa a
          organização, quantidade de alternativas (4, 5 ou Certo/Errado) e estilo dos enunciados
          para usar como parâmetro na criação de novas questões.
        </p>
      </div>

      {erro && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {erro}
        </div>
      )}
      {sucesso && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{sucesso}</span>
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">
          1. Analisar Prova Anterior da Banca
        </h2>

        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label className={LABEL}>Nome da Banca (opcional)</label>
              <input
                value={nomeBanca}
                onChange={(e) => setNomeBanca(e.target.value)}
                placeholder="Ex.: Instituto Ação, IBFC, Cebraspe..."
                className={INPUT}
              />
            </div>

            <input
              ref={inputArquivo}
              type="file"
              accept=".pdf,.txt,.md,application/pdf,text/plain"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) processarArquivo(f);
              }}
            />
            <button
              type="button"
              onClick={() => inputArquivo.current?.click()}
              disabled={lendoPdf}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-7 text-center transition hover:border-indigo-400 hover:bg-indigo-50/30"
            >
              {lendoPdf ? (
                <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
              ) : (
                <UploadCloud className="h-7 w-7 text-indigo-600" />
              )}
              <span className="text-sm font-semibold text-slate-800">
                {nomeArquivo ? `Prova carregada: ${nomeArquivo}` : "Enviar PDF de Prova Anterior"}
              </span>
              <span className="text-xs text-slate-500">
                A IA lerá os enunciados e alternativas para mapear o estilo da banca.
              </span>
            </button>
          </div>

          <div>
            <label className={LABEL}>Ou cole questões de uma prova anterior</label>
            <textarea
              rows={7}
              value={textoProva}
              onChange={(e) => setTextoProva(e.target.value)}
              placeholder="Cole aqui o texto extraído de uma prova aplicada pela banca..."
              className={INPUT}
            />
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={analisarProva}
                disabled={analisando || textoProva.trim().length < 50}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {analisando ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analisando estilo da banca...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Analisar Padrão da Banca
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {rascunho && (
          <div className="mt-6 border-t border-slate-200 pt-6">
            <h3 className="text-base font-semibold text-slate-900">
              2. Conferir Perfil Extraído
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <label className={LABEL}>Nome da Banca</label>
                <input
                  value={rascunho.nome}
                  onChange={(e) => setRascunho({ ...rascunho, nome: e.target.value })}
                  className={INPUT}
                />
              </div>
              <div>
                <label className={LABEL}>Modalidade Padrão</label>
                <select
                  value={rascunho.modalidadePadrao}
                  onChange={(e) =>
                    setRascunho({ ...rascunho, modalidadePadrao: e.target.value as Modalidade })
                  }
                  className={INPUT}
                >
                  <option value="multipla_escolha">Múltipla Escolha</option>
                  <option value="certo_errado">Certo / Errado</option>
                </select>
              </div>
              <div>
                <label className={LABEL}>Alternativas</label>
                <select
                  value={rascunho.qtdAlternativas}
                  onChange={(e) =>
                    setRascunho({ ...rascunho, qtdAlternativas: Number(e.target.value) as 4 | 5 })
                  }
                  className={INPUT}
                >
                  <option value={4}>4 alternativas (A–D)</option>
                  <option value={5}>5 alternativas (A–E)</option>
                </select>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL}>Estilo de Enunciado</label>
                <textarea
                  rows={3}
                  value={rascunho.estiloEnunciado}
                  onChange={(e) => setRascunho({ ...rascunho, estiloEnunciado: e.target.value })}
                  className={INPUT}
                />
              </div>
              <div>
                <label className={LABEL}>Padrão de Distratores</label>
                <textarea
                  rows={3}
                  value={rascunho.padraoDistratores}
                  onChange={(e) => setRascunho({ ...rascunho, padraoDistratores: e.target.value })}
                  className={INPUT}
                />
              </div>
            </div>

            <div className="mt-4">
              <label className={LABEL}>Observações para a IA</label>
              <textarea
                rows={2}
                value={rascunho.observacoes}
                onChange={(e) => setRascunho({ ...rascunho, observacoes: e.target.value })}
                className={INPUT}
              />
            </div>

            <div className="mt-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setRascunho(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={salvarBanca}
                disabled={salvando}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                Salvar Perfil da Banca
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Bancas Salvas</h2>
        {carregando ? (
          <p className="text-sm text-slate-500">Carregando...</p>
        ) : bancas.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <FileSearch className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-medium text-slate-700">
              Nenhum perfil de banca salvo ainda.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {bancas.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{b.nome}</h3>
                    <p className="mt-0.5 text-xs text-indigo-700">
                      {b.modalidade_padrao === "certo_errado"
                        ? "Certo / Errado"
                        : `Múltipla escolha (${b.qtd_alternativas} alternativas)`}{" "}
                      · Dificuldade: {b.nivel_dificuldade}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => excluir(b.id)}
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {b.estilo_enunciado && (
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">
                    <span className="font-semibold text-slate-800">Enunciado:</span>{" "}
                    {b.estilo_enunciado}
                  </p>
                )}
                {b.padrao_distratores && (
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    <span className="font-semibold text-slate-800">Distratores:</span>{" "}
                    {b.padrao_distratores}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
