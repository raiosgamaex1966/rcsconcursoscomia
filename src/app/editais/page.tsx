"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  FileText,
  Layers,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useAiOverride } from "@/components/ai-config-modal";
import { CARGOS_PRIORITARIOS_PRESETS, type CargoPreset } from "@/lib/cargos-presets";
import type { Edital, EditalMateria } from "@/lib/types";

const INPUT =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const LABEL = "mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500";

type MateriaRascunho = {
  cargo: string;
  area: string;
  disciplina: string;
  topicosTexto: string;
  pesoProva: number;
};

type EditalRascunho = {
  titulo: string;
  orgao: string;
  banca: string;
  ano: number;
  nomeArquivo: string;
  materias: MateriaRascunho[];
};

export default function EditaisPage() {
  const { aiOverride } = useAiOverride();
  const inputArquivo = useRef<HTMLInputElement>(null);

  const [editais, setEditais] = useState<Edital[]>([]);
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  // Upload e seleção de páginas
  const [nomeArquivo, setNomeArquivo] = useState("");
  const [cargoAlvo, setCargoAlvo] = useState("");
  const [paginasTexto, setPaginasTexto] = useState<string[]>([]);
  const [paginasSelecionadas, setPaginasSelecionadas] = useState<number[]>([]);
  const [textoManual, setTextoManual] = useState("");
  const [lendoPdf, setLendoPdf] = useState(false);

  // Análise IA e Rascunho editável
  const [analisando, setAnalisando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [rascunho, setRascunho] = useState<EditalRascunho | null>(null);

  // Simulado Completo do Edital
  const [cargoSelecionadoPorEdital, setCargoSelecionadoPorEdital] = useState<
    Record<string, string>
  >({});
  const [gerandoSimuladoId, setGerandoSimuladoId] = useState<string | null>(null);
  const [progressoSimulado, setProgressoSimulado] = useState("");
  const [criandoPreset, setCriandoPreset] = useState<string | null>(null);

  // Material Correlato por Matéria
  const [materiaEditandoMaterial, setMateriaEditandoMaterial] = useState<string | null>(null);
  const [rascunhoMaterial, setRascunhoMaterial] = useState("");
  const [salvandoMaterial, setSalvandoMaterial] = useState(false);

  const carregarEditais = useCallback(async (silencioso = false) => {
    if (!silencioso) setCarregandoLista(true);
    try {
      const resp = await fetch("/api/editais");
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro ?? "Falha ao carregar editais.");
      setEditais(dados.editais ?? []);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar editais.");
    } finally {
      setCarregandoLista(false);
    }
  }, []);

  useEffect(() => {
    void fetch("/api/editais")
      .then((resp) => resp.json())
      .then((dados) => {
        setEditais(dados.editais ?? []);
      })
      .catch((e) => {
        setErro(e instanceof Error ? e.message : "Erro ao carregar editais.");
      })
      .finally(() => {
        setCarregandoLista(false);
      });
  }, []);

  const textoParaAnalise = useMemo(() => {
    if (paginasTexto.length > 0) {
      return paginasSelecionadas
        .map((num) => paginasTexto[num - 1])
        .filter(Boolean)
        .join("\n\n");
    }
    return textoManual.trim();
  }, [paginasTexto, paginasSelecionadas, textoManual]);

  async function processarArquivo(arquivo: File) {
    setErro("");
    setSucesso("");
    setLendoPdf(true);
    setRascunho(null);
    try {
      const formData = new FormData();
      formData.append("arquivo", arquivo);
      const resp = await fetch("/api/pdf", { method: "POST", body: formData });
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro ?? "Falha ao ler arquivo.");

      setNomeArquivo(dados.nome ?? arquivo.name);
      const paginas: string[] = dados.paginasTexto ?? [dados.texto];
      const sugeridas: number[] = dados.paginasSugeridas ?? paginas.map((_, i) => i + 1);
      setPaginasTexto(paginas);
      setPaginasSelecionadas(sugeridas);
      setTextoManual("");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao ler o PDF.");
    } finally {
      setLendoPdf(false);
    }
  }

  async function analisarComIa() {
    setErro("");
    setSucesso("");
    if (textoParaAnalise.length < 30) {
      setErro("Selecione ao menos uma página do PDF ou cole o conteúdo programático do edital.");
      return;
    }
    setAnalisando(true);
    try {
      const resp = await fetch("/api/editais/analisar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          texto: textoParaAnalise,
          nomeArquivo: nomeArquivo || "Edital.pdf",
          cargoAlvo: cargoAlvo.trim() || undefined,
          aiOverride: aiOverride.apiKey || aiOverride.provider !== "auto" ? aiOverride : undefined,
        }),
      });
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro ?? "Falha ao analisar edital.");

      const ed = dados.edital;
      setRascunho({
        titulo: ed.titulo,
        orgao: ed.orgao,
        banca: ed.banca,
        ano: ed.ano,
        nomeArquivo: nomeArquivo || "Texto colado",
        materias: ed.materias.map(
          (m: {
            cargo: string;
            area: string;
            disciplina: string;
            topicos: string[];
            pesoProva: number;
          }) => ({
            cargo: m.cargo,
            area: m.area,
            disciplina: m.disciplina,
            topicosTexto: m.topicos.join("\n"),
            pesoProva: m.pesoProva,
          }),
        ),
      });
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao estruturar edital com IA.");
    } finally {
      setAnalisando(false);
    }
  }

  async function salvarEdital() {
    if (!rascunho) return;
    setErro("");
    setSalvando(true);
    try {
      const payload = {
        titulo: rascunho.titulo,
        orgao: rascunho.orgao,
        banca: rascunho.banca,
        ano: Number(rascunho.ano) || 2026,
        nomeArquivo: rascunho.nomeArquivo,
        materias: rascunho.materias
          .filter((m) => m.disciplina.trim())
          .map((m) => {
            const topicos = m.topicosTexto
              .split(/\n+/)
              .map((t) => t.trim())
              .filter(Boolean);
            return {
              cargo: m.cargo.trim() || "Geral / Todos os Cargos",
              area: m.area.trim() || "Conhecimentos Gerais",
              disciplina: m.disciplina.trim(),
              topicos,
              conteudoProgramatico: topicos.join("; "),
              pesoProva: Number(m.pesoProva) || 10,
            };
          }),
      };

      const resp = await fetch("/api/editais", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro ?? "Falha ao salvar edital.");

      setSucesso(`Edital "${dados.edital.titulo}" salvo com ${dados.edital.materias.length} matéria(s)!`);
      setRascunho(null);
      setPaginasTexto([]);
      setPaginasSelecionadas([]);
      setTextoManual("");
      setNomeArquivo("");
      await carregarEditais();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao salvar edital.");
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(id: string) {
    setErro("");
    try {
      const resp = await fetch(`/api/editais/${id}`, { method: "DELETE" });
      if (!resp.ok) throw new Error("Falha ao excluir edital.");
      await carregarEditais();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao excluir.");
    }
  }

  async function gerarSimuladoEdital(edital: Edital, materiasDoCargo: EditalMateria[]) {
    if (!materiasDoCargo.length) return;
    setErro("");
    setSucesso("");
    setGerandoSimuladoId(edital.id);
    let totalGeradas = 0;

    try {
      for (let i = 0; i < materiasDoCargo.length; i += 1) {
        const mat = materiasDoCargo[i];
        const qtd = Math.min(Math.max(Math.round(mat.peso_prova / 2), 2), 8);
        setProgressoSimulado(
          `Gerando ${qtd} questões de ${mat.disciplina} (${i + 1}/${materiasDoCargo.length})...`,
        );

        const resp = await fetch("/api/gerar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            editalId: edital.id,
            materiaId: mat.id,
            area: mat.area,
            disciplina: mat.disciplina,
            tema: `${edital.titulo} — ${mat.disciplina}`,
            contexto: mat.conteudo_programatico || mat.topicos.join("\n"),
            bancaEstilo: edital.banca || "Múltipla Escolha / Concurso",
            modalidade: "multipla_escolha",
            dificuldade: "media",
            alternativas: edital.banca?.toLowerCase().includes("ação") ? 5 : 4,
            quantidade: qtd,
            aiOverride: aiOverride.apiKey || aiOverride.provider !== "auto" ? aiOverride : undefined,
          }),
        });
        const dados = await resp.json();
        if (!resp.ok) {
          throw new Error(`Erro em ${mat.disciplina}: ${dados.erro ?? "falha na geração"}`);
        }
        totalGeradas += dados.questoes?.length ?? 0;
      }
      setSucesso(
        `Simulado gerado! ${totalGeradas} questões salvas no banco para "${edital.titulo}".`,
      );
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao gerar simulado.");
    } finally {
      setGerandoSimuladoId(null);
      setProgressoSimulado("");
    }
  }

  async function criarPorPreset(preset: CargoPreset) {
    setErro("");
    setSucesso("");
    setCriandoPreset(preset.chave);
    try {
      const resp = await fetch("/api/editais", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo: `Edital Prefeitura de Italva 01/2026 — ${preset.nomeCargo}`,
          orgao: "Prefeitura Municipal de Italva - RJ",
          banca: preset.bancaSugerida,
          ano: preset.anoSugerido,
          nomeArquivo: "Edital_Italva_01_2026.pdf",
          materias: preset.materias.map((m) => ({
            cargo: m.cargo,
            area: m.area,
            disciplina: m.disciplina,
            topicos: m.topicos,
            conteudoProgramatico: m.topicos.join("; "),
            pesoProva: m.pesoProva,
          })),
        }),
      });
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro ?? "Falha ao criar edital do preset.");
      setSucesso(`Edital "${dados.edital.titulo}" criado com as matérias oficiais!`);
      await carregarEditais();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao criar preset.");
    } finally {
      setCriandoPreset(null);
    }
  }

  async function salvarMaterialMateria(materiaId: string) {
    setSalvandoMaterial(true);
    setErro("");
    try {
      const resp = await fetch(`/api/editais/materias/${materiaId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialApoio: rascunhoMaterial }),
      });
      const dados = await resp.json();
      if (!resp.ok) throw new Error(dados.erro ?? "Falha ao salvar material.");
      setSucesso("Material correlato salvo na matéria!");
      setMateriaEditandoMaterial(null);
      await carregarEditais(true);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao salvar material.");
    } finally {
      setSalvandoMaterial(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Editais &amp; Matérias Verticalizadas
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Suba qualquer edital (ex.: Prefeitura de Italva 2026) ou carregue um dos cargos
          prioritários pré-configurados abaixo. Você também pode anexar materiais correlatos em cada
          matéria para a IA usar na geração.
        </p>
      </div>

      {/* Presets Prontos Edital Italva 2026 */}
      <section className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-indigo-950">
              Cargos Prioritários Prontos — Edital Italva 01/2026 (Instituto Ação · 5 alternativas)
            </h2>
            <p className="text-xs text-indigo-800/80">
              Clique para criar o edital já verticalizado com os conteúdos programáticos e pesos oficiais:
            </p>
          </div>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {CARGOS_PRIORITARIOS_PRESETS.map((preset) => (
            <button
              key={preset.chave}
              type="button"
              disabled={criandoPreset !== null}
              onClick={() => criarPorPreset(preset)}
              className="flex flex-col items-start justify-between rounded-xl border border-indigo-200 bg-white p-3.5 text-left transition hover:border-indigo-400 hover:shadow-xs disabled:opacity-60"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{preset.nomeCargo}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                  {preset.descricao}
                </p>
              </div>
              <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                {criandoPreset === preset.chave ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Criando...
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" /> Carregar edital pronto
                  </>
                )}
              </span>
            </button>
          ))}
        </div>
      </section>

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

      {/* Card de Upload e Análise */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">1. Subir Edital ou Colar Conteúdo Programático</h2>

        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <div>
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
              className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-8 text-center transition hover:border-indigo-400 hover:bg-indigo-50/30"
            >
              {lendoPdf ? (
                <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
              ) : (
                <UploadCloud className="h-7 w-7 text-indigo-600" />
              )}
              <span className="text-sm font-semibold text-slate-800">
                {nomeArquivo ? `Arquivo carregado: ${nomeArquivo}` : "Clique para enviar o PDF do Edital"}
              </span>
              <span className="text-xs text-slate-500">
                Suporta PDF (até 25 MB), TXT ou MD. Detecta automaticamente as páginas de conteúdo.
              </span>
            </button>

            {paginasTexto.length > 0 && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-700">
                    Páginas do PDF ({paginasSelecionadas.length}/{paginasTexto.length} selecionadas)
                  </p>
                  <div className="flex gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setPaginasSelecionadas(paginasTexto.map((_, i) => i + 1))}
                      className="text-indigo-600 hover:underline"
                    >
                      Todas
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaginasSelecionadas([])}
                      className="text-slate-500 hover:underline"
                    >
                      Limpar
                    </button>
                  </div>
                </div>
                <div className="mt-2 flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
                  {paginasTexto.map((_, idx) => {
                    const num = idx + 1;
                    const marcada = paginasSelecionadas.includes(num);
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() =>
                          setPaginasSelecionadas((prev) =>
                            prev.includes(num) ? prev.filter((p) => p !== num) : [...prev, num].sort((a, b) => a - b),
                          )
                        }
                        className={`rounded-md px-2 py-1 text-xs font-medium transition ${
                          marcada
                            ? "bg-indigo-600 text-white"
                            : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        Pág. {num}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="mb-3">
              <label className={LABEL}>
                Cargo desejado (opcional — extrai só o que cai para o seu cargo)
              </label>
              <input
                type="text"
                value={cargoAlvo}
                onChange={(e) => setCargoAlvo(e.target.value)}
                placeholder="Ex.: Técnico em Radiologia, Enfermeiro, Auxiliar Administrativo..."
                className={INPUT}
              />
            </div>
            <label className={LABEL}>Ou cole o conteúdo programático diretamente</label>
            <textarea
              rows={6}
              value={paginasTexto.length > 0 ? textoParaAnalise : textoManual}
              onChange={(e) => {
                if (paginasTexto.length > 0) {
                  setPaginasTexto([]);
                  setPaginasSelecionadas([]);
                }
                setTextoManual(e.target.value);
              }}
              placeholder="Cole aqui o Anexo de Conteúdo Programático do Edital (Português, Matemática, Legislação Municipal, Específicas...)"
              className={INPUT}
            />
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={analisarComIa}
                disabled={analisando || textoParaAnalise.length < 30}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {analisando ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Estruturando edital...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Analisar e Separar por Área/Matéria
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Preview Editável antes de Salvar */}
        {rascunho && (
          <div className="mt-6 border-t border-slate-200 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-slate-900">
                2. Revise a Estrutura Extraída ({rascunho.materias.length} matérias)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setRascunho((prev) =>
                    prev
                      ? {
                          ...prev,
                          materias: [
                            ...prev.materias,
                            {
                              cargo: "Geral / Todos os Cargos",
                              area: "Conhecimentos Específicos",
                              disciplina: "Nova Disciplina",
                              topicosTexto: "",
                              pesoProva: 10,
                            },
                          ],
                        }
                      : null,
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar matéria
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <label className={LABEL}>Título do Edital</label>
                <input
                  value={rascunho.titulo}
                  onChange={(e) => setRascunho({ ...rascunho, titulo: e.target.value })}
                  className={INPUT}
                />
              </div>
              <div>
                <label className={LABEL}>Órgão / Prefeitura</label>
                <input
                  value={rascunho.orgao}
                  onChange={(e) => setRascunho({ ...rascunho, orgao: e.target.value })}
                  className={INPUT}
                />
              </div>
              <div>
                <label className={LABEL}>Banca / Ano</label>
                <div className="flex gap-2">
                  <input
                    value={rascunho.banca}
                    onChange={(e) => setRascunho({ ...rascunho, banca: e.target.value })}
                    placeholder="Banca"
                    className={INPUT}
                  />
                  <input
                    type="number"
                    value={rascunho.ano}
                    onChange={(e) => setRascunho({ ...rascunho, ano: Number(e.target.value) })}
                    className="w-24 rounded-lg border border-slate-300 px-2 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {rascunho.materias.map((mat, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="grid gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-3">
                      <label className={LABEL}>Cargo</label>
                      <input
                        value={mat.cargo}
                        onChange={(e) => {
                          const copia = [...rascunho.materias];
                          copia[idx] = { ...mat, cargo: e.target.value };
                          setRascunho({ ...rascunho, materias: copia });
                        }}
                        className={INPUT}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className={LABEL}>Área</label>
                      <input
                        value={mat.area}
                        onChange={(e) => {
                          const copia = [...rascunho.materias];
                          copia[idx] = { ...mat, area: e.target.value };
                          setRascunho({ ...rascunho, materias: copia });
                        }}
                        className={INPUT}
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label className={LABEL}>Disciplina / Matéria</label>
                      <input
                        value={mat.disciplina}
                        onChange={(e) => {
                          const copia = [...rascunho.materias];
                          copia[idx] = { ...mat, disciplina: e.target.value };
                          setRascunho({ ...rascunho, materias: copia });
                        }}
                        className={INPUT}
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label className={LABEL}>Qtd.</label>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={mat.pesoProva}
                        onChange={(e) => {
                          const copia = [...rascunho.materias];
                          copia[idx] = { ...mat, pesoProva: Number(e.target.value) };
                          setRascunho({ ...rascunho, materias: copia });
                        }}
                        className={INPUT}
                      />
                    </div>
                    <div className="flex items-end sm:col-span-1">
                      <button
                        type="button"
                        onClick={() => {
                          const copia = rascunho.materias.filter((_, i) => i !== idx);
                          setRascunho({ ...rascunho, materias: copia });
                        }}
                        className="rounded-lg border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50"
                        title="Remover matéria"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3">
                    <label className={LABEL}>Tópicos do Edital (um por linha)</label>
                    <textarea
                      rows={3}
                      value={mat.topicosTexto}
                      onChange={(e) => {
                        const copia = [...rascunho.materias];
                        copia[idx] = { ...mat, topicosTexto: e.target.value };
                        setRascunho({ ...rascunho, materias: copia });
                      }}
                      className={INPUT}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setRascunho(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Descartar
              </button>
              <button
                type="button"
                onClick={salvarEdital}
                disabled={salvando || rascunho.materias.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                Salvar Edital no Banco
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Lista de Editais Salvos */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Editais Cadastrados</h2>

        {carregandoLista ? (
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando editais...
          </div>
        ) : editais.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <FileText className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-medium text-slate-700">
              Nenhum edital cadastrado ainda.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Suba o PDF do seu concurso acima (ex.: Prefeitura de Italva 2026) para separar todas
              as matérias por área e cargo.
            </p>
          </div>
        ) : (
          editais.map((edital) => {
            const materias = edital.materias ?? [];
            const cargos = Array.from(new Set(materias.map((m) => m.cargo)));
            const cargoAtivo = cargoSelecionadoPorEdital[edital.id] ?? "todos";
            const materiasFiltradas =
              cargoAtivo === "todos"
                ? materias
                : materias.filter(
                    (m) =>
                      m.cargo === cargoAtivo ||
                      m.cargo.toLowerCase().includes("geral") ||
                      m.cargo.toLowerCase().includes("comum"),
                  );

            const porArea = new Map<string, EditalMateria[]>();
            for (const m of materiasFiltradas) {
              const arr = porArea.get(m.area) ?? [];
              arr.push(m);
              porArea.set(m.area, arr);
            }

            return (
              <div
                key={edital.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                        {edital.ano}
                      </span>
                      {edital.banca && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          {edital.banca}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-lg font-bold text-slate-900">{edital.titulo}</h3>
                    <p className="text-xs text-slate-500">
                      {edital.orgao || "Concurso Público"} · {materias.length} matéria(s) · Arquivo:{" "}
                      {edital.nome_arquivo || "—"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {cargos.length > 1 && (
                      <select
                        value={cargoAtivo}
                        onChange={(e) =>
                          setCargoSelecionadoPorEdital((prev) => ({
                            ...prev,
                            [edital.id]: e.target.value,
                          }))
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                      >
                        <option value="todos">Todos os cargos ({materias.length})</option>
                        {cargos.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    )}

                    <button
                      type="button"
                      disabled={gerandoSimuladoId === edital.id}
                      onClick={() => gerarSimuladoEdital(edital, materiasFiltradas)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {gerandoSimuladoId === edital.id ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          {progressoSimulado || "Gerando..."}
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          Gerar Simulado Completo
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => excluir(edital.id)}
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                      title="Excluir edital"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  {Array.from(porArea.entries()).map(([areaNome, mats]) => (
                    <div key={areaNome}>
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        <Layers className="h-3.5 w-3.5 text-indigo-500" />
                        {areaNome}
                      </div>
                      <div className="grid gap-3 md:grid-cols-2">
                        {mats.map((m) => (
                          <div
                            key={m.id}
                            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <BookOpen className="h-4 w-4 shrink-0 text-indigo-600" />
                                  <h4 className="text-sm font-semibold text-slate-900">
                                    {m.disciplina}
                                  </h4>
                                </div>
                                <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
                                  {m.cargo}
                                </span>
                              </div>
                              {m.topicos.length > 0 && (
                                <ul className="mt-2 list-disc space-y-0.5 pl-4 text-xs text-slate-600">
                                  {m.topicos.slice(0, 4).map((t, i) => (
                                    <li key={i} className="line-clamp-1">
                                      {t}
                                    </li>
                                  ))}
                                  {m.topicos.length > 4 && (
                                    <li className="list-none text-[11px] font-medium text-indigo-600">
                                      +{m.topicos.length - 4} tópico(s)...
                                    </li>
                                  )}
                                </ul>
                              )}
                            </div>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5">
                              <span className="text-[11px] text-slate-500">
                                Peso: {m.peso_prova} questões
                                {m.material_apoio ? (
                                  <span className="ml-1.5 rounded bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-700">
                                    Com material
                                  </span>
                                ) : null}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (materiaEditandoMaterial === m.id) {
                                      setMateriaEditandoMaterial(null);
                                    } else {
                                      setMateriaEditandoMaterial(m.id);
                                      setRascunhoMaterial(m.material_apoio || "");
                                    }
                                  }}
                                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                >
                                  Material correlato
                                </button>
                                <Link
                                  href={`/gerar?editalId=${encodeURIComponent(edital.id)}&materiaId=${encodeURIComponent(m.id)}`}
                                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200 transition hover:bg-indigo-50"
                                >
                                  <Sparkles className="h-3 w-3" />
                                  Gerar questões
                                </Link>
                              </div>
                            </div>

                            {materiaEditandoMaterial === m.id && (
                              <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                                <label className={LABEL}>
                                  Apostila / Resumo / Lei de Apoio (usado pela IA ao gerar questões desta matéria)
                                </label>
                                <textarea
                                  rows={4}
                                  value={rascunhoMaterial}
                                  onChange={(e) => setRascunhoMaterial(e.target.value)}
                                  placeholder="Cole aqui o resumo, texto de lei ou apostila desta matéria..."
                                  className={INPUT}
                                />
                                <div className="flex justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setMateriaEditandoMaterial(null)}
                                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-600"
                                  >
                                    Fechar
                                  </button>
                                  <button
                                    type="button"
                                    disabled={salvandoMaterial}
                                    onClick={() => salvarMaterialMateria(m.id)}
                                    className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                                  >
                                    {salvandoMaterial ? "Salvando..." : "Salvar material"}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
