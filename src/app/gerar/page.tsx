"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  Loader2,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";

import { useAiOverride } from "@/components/ai-config-modal";
import { QuestaoView } from "@/components/questao-view";
import { dividirEmTrechos } from "@/lib/texto";
import type { Dificuldade, Edital, EditalMateria, Modalidade, Questao } from "@/lib/types";

const INPUT = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const LABEL = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500";

type Requisicao = { contexto: string; quantidade: number; rotulo: string };

export default function GerarPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center gap-2 p-8 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Carregando gerador...
        </div>
      }
    >
      <GerarConteudo />
    </Suspense>
  );
}

function GerarConteudo() {
  const searchParams = useSearchParams();
  const { aiOverride } = useAiOverride();

  const [editais, setEditais] = useState<Edital[]>([]);
  const [editalId, setEditalId] = useState(searchParams.get("editalId") ?? "");
  const [cargoFiltro, setCargoFiltro] = useState("todos");
  const [materiaId, setMateriaId] = useState(searchParams.get("materiaId") ?? "");
  const [topicosSelecionados, setTopicosSelecionados] = useState<string[]>([]);

  const [tema, setTema] = useState("Física das radiações: kVp, mAs e lei do inverso do quadrado da distância");
  const [area, setArea] = useState("Radiologia / Raios-X");
  const [disciplina, setDisciplina] = useState("Radiologia");
  const [subtema, setSubtema] = useState("");
  const [bancaEstilo, setBancaEstilo] = useState("Múltipla Escolha / Concurso");
  const [modalidade, setModalidade] = useState<Modalidade>("multipla_escolha");
  const [dificuldade, setDificuldade] = useState<Dificuldade>("media");
  const [alternativas, setAlternativas] = useState<4 | 5>(4);
  const [quantidade, setQuantidade] = useState(10);

  const [pdfNome, setPdfNome] = useState("");
  const [pdfTexto, setPdfTexto] = useState("");
  const [trechos, setTrechos] = useState<string[]>([]);
  const [selecionados, setSelecionados] = useState<number[]>([]);
  const [processandoPdf, setProcessandoPdf] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const inputArquivo = useRef<HTMLInputElement>(null);

  const [gerando, setGerando] = useState(false);
  const [modoResolver, setModoResolver] = useState(true);
  const [progresso, setProgresso] = useState({ atual: 0, total: 0, mensagem: "" });
  const [questoes, setQuestoes] = useState<Questao[]>([]);
  const [avisos, setAvisos] = useState<string[]>([]);
  const [erro, setErro] = useState("");

  useEffect(() => {
    fetch("/api/editais")
      .then((r) => r.json())
      .then((d) => {
        const lista: Edital[] = d.editais ?? [];
        setEditais(lista);
        const paramEdital = searchParams.get("editalId");
        const paramMateria = searchParams.get("materiaId");
        if (paramEdital && paramMateria) {
          const ed = lista.find((e) => e.id === paramEdital);
          const mat = ed?.materias?.find((m) => m.id === paramMateria);
          if (ed && mat) {
            aplicarMateria(ed, mat);
          }
        }
      })
      .catch(() => undefined);
  }, [searchParams]);

  function aplicarMateria(ed: Edital, mat: EditalMateria) {
    setEditalId(ed.id);
    setMateriaId(mat.id);
    setArea(mat.area);
    setDisciplina(mat.disciplina);
    if (ed.banca) {
      setBancaEstilo(ed.banca);
      if (ed.banca.toLowerCase().includes("ação")) {
        setAlternativas(5);
      }
    }
    setTopicosSelecionados(mat.topicos);
    setTema(`${ed.titulo} (${mat.cargo}) — ${mat.disciplina}`);
  }

  const editalAtual = editais.find((e) => e.id === editalId);
  const cargosEdital = Array.from(new Set((editalAtual?.materias ?? []).map((m) => m.cargo)));
  const materiasFiltradasEdital = (editalAtual?.materias ?? []).filter(
    (m) =>
      cargoFiltro === "todos" ||
      m.cargo === cargoFiltro ||
      m.cargo.toLowerCase().includes("geral") ||
      m.cargo.toLowerCase().includes("comum"),
  );
  const materiaAtual = editalAtual?.materias?.find((m) => m.id === materiaId);

  function atualizarTrechos(texto: string) {
    const novos = dividirEmTrechos(texto);
    setTrechos(novos);
    setSelecionados(novos.map((_, indice) => indice));
  }

  async function processarPdf(arquivo: File) {
    setErro("");
    setProcessandoPdf(true);
    try {
      const formData = new FormData();
      formData.append("arquivo", arquivo);
      const resposta = await fetch("/api/pdf", { method: "POST", body: formData });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro ?? "Falha ao processar o PDF.");
      setPdfNome(dados.nome ?? arquivo.name);
      setPdfTexto(dados.texto);
      atualizarTrechos(dados.texto);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao processar o PDF.");
      setPdfNome("");
      setPdfTexto("");
      setTrechos([]);
      setSelecionados([]);
    } finally {
      setProcessandoPdf(false);
    }
  }

  function montarRequisicoes(): Requisicao[] {
    const total = Math.min(Math.max(quantidade, 1), 50);
    const contextos = selecionados.map((indice) => trechos[indice]).filter(Boolean);
    const contextoMateria =
      materiaAtual && topicosSelecionados.length > 0
        ? `Edital: ${editalAtual?.titulo}\nCargo: ${materiaAtual.cargo}\nÁrea: ${materiaAtual.area}\nDisciplina: ${materiaAtual.disciplina}\nTópicos selecionados:\n- ${topicosSelecionados.join("\n- ")}`
        : "";
    const requisicoes: Requisicao[] = [];

    if (!contextos.length) {
      let restante = total;
      while (restante > 0) {
        const qtd = Math.min(10, restante);
        requisicoes.push({
          contexto: contextoMateria,
          quantidade: qtd,
          rotulo: materiaAtual ? `${materiaAtual.disciplina}` : "tema livre",
        });
        restante -= qtd;
      }
      return requisicoes;
    }

    const porTrecho = Math.ceil(total / contextos.length);
    contextos.forEach((contexto, indice) => {
      let restante = porTrecho;
      while (restante > 0) {
        const qtd = Math.min(10, restante);
        requisicoes.push({
          contexto,
          quantidade: qtd,
          rotulo: `trecho ${selecionados[indice] + 1} de ${trechos.length}`,
        });
        restante -= qtd;
      }
    });
    return requisicoes;
  }

  async function gerar() {
    setErro("");
    setAvisos([]);
    if (!tema.trim() && !selecionados.length) {
      setErro("Informe um tema ou envie um PDF e selecione ao menos um trecho.");
      return;
    }
    if (!area.trim() || !disciplina.trim()) {
      setErro("Preencha área e disciplina.");
      return;
    }

    const requisicoes = montarRequisicoes();
    setGerando(true);
    setProgresso({ atual: 0, total: requisicoes.length, mensagem: "Preparando geração..." });

    try {
      for (let indice = 0; indice < requisicoes.length; indice += 1) {
        const requisicao = requisicoes[indice];
        setProgresso({
          atual: indice + 1,
          total: requisicoes.length,
          mensagem: `Gerando ${requisicao.quantidade} questão(ões) · ${requisicao.rotulo}`,
        });

        const resposta = await fetch("/api/gerar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tema: tema.trim() || `Conteúdo do PDF: ${pdfNome || "edital"}`,
            contexto: requisicao.contexto || undefined,
            editalId: editalId || undefined,
            materiaId: materiaId || undefined,
            area,
            disciplina,
            subtema,
            bancaEstilo,
            modalidade,
            dificuldade,
            alternativas,
            quantidade: requisicao.quantidade,
            aiOverride: aiOverride.apiKey || aiOverride.provider !== "auto" ? aiOverride : undefined,
          }),
        });
        const dados = await resposta.json();
        if (!resposta.ok) throw new Error(dados.erro ?? "Falha na geração.");

        setQuestoes((atuais) => [...atuais, ...(dados.questoes as Questao[])]);
        if (Array.isArray(dados.avisos) && dados.avisos.length) {
          setAvisos((atuais) => [...atuais, ...dados.avisos]);
        }
      }
      setProgresso((atual) => ({ ...atual, mensagem: "Geração concluída." }));
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha na geração.");
    } finally {
      setGerando(false);
    }
  }

  const requisicoesPrevistas = montarRequisicoes();
  const totalPrevisto = requisicoesPrevistas.reduce((soma, item) => soma + item.quantidade, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <p className="text-sm font-medium text-indigo-600">Painel de geração</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
          Gerar bloco de questões comentadas
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Informe um tema livre ou envie o PDF do edital. A IA recebe instruções para se ater ao
          recorte, priorizar a norma vigente e comentar cada distrator. Toda questão entra no banco
          como <span className="font-medium">pendente</span> para revisão.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                1
              </span>
              Conteúdo de origem
            </h2>

            {editais.length > 0 && (
              <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-800">
                    <BookOpen className="h-3.5 w-3.5" /> Vincular a um Edital cadastrado (opcional)
                  </span>
                  {editalId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditalId("");
                        setMateriaId("");
                        setTopicosSelecionados([]);
                      }}
                      className="text-xs font-medium text-indigo-600 hover:underline"
                    >
                      Limpar seleção
                    </button>
                  )}
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={LABEL}>Edital</label>
                    <select
                      className={INPUT}
                      value={editalId}
                      onChange={(e) => {
                        const novoId = e.target.value;
                        setEditalId(novoId);
                        setMateriaId("");
                        setTopicosSelecionados([]);
                        const ed = editais.find((item) => item.id === novoId);
                        if (ed?.materias?.[0]) {
                          aplicarMateria(ed, ed.materias[0]);
                        }
                      }}
                    >
                      <option value="">Sem edital (tema livre / PDF avulso)</option>
                      {editais.map((ed) => (
                        <option key={ed.id} value={ed.id}>
                          {ed.titulo} ({ed.ano})
                        </option>
                      ))}
                    </select>
                  </div>

                  {editalAtual && (
                    <>
                      {cargosEdital.length > 1 && (
                        <div>
                          <label className={LABEL}>Cargo</label>
                          <select
                            className={INPUT}
                            value={cargoFiltro}
                            onChange={(e) => {
                              const novoCargo = e.target.value;
                              setCargoFiltro(novoCargo);
                              const primeira = (editalAtual.materias ?? []).find(
                                (m) =>
                                  novoCargo === "todos" ||
                                  m.cargo === novoCargo ||
                                  m.cargo.toLowerCase().includes("geral") ||
                                  m.cargo.toLowerCase().includes("comum"),
                              );
                              if (primeira) aplicarMateria(editalAtual, primeira);
                            }}
                          >
                            <option value="todos">Todos os cargos</option>
                            {cargosEdital.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                      <div>
                        <label className={LABEL}>Matéria / Cargo</label>
                        <select
                          className={INPUT}
                          value={materiaId}
                          onChange={(e) => {
                            const mat = editalAtual.materias?.find((m) => m.id === e.target.value);
                            if (mat) aplicarMateria(editalAtual, mat);
                          }}
                        >
                          {materiasFiltradasEdital.map((mat) => (
                            <option key={mat.id} value={mat.id}>
                              {mat.disciplina} · {mat.area} ({mat.cargo})
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}
                </div>

                {materiaAtual && materiaAtual.topicos.length > 0 && (
                  <div className="mt-3">
                    <p className="mb-1.5 text-xs font-semibold text-indigo-900">
                      Tópicos da matéria ({topicosSelecionados.length}/{materiaAtual.topicos.length} selecionados):
                    </p>
                    <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto">
                      {materiaAtual.topicos.map((topico) => {
                        const ativo = topicosSelecionados.includes(topico);
                        return (
                          <button
                            key={topico}
                            type="button"
                            onClick={() =>
                              setTopicosSelecionados((prev) =>
                                prev.includes(topico)
                                  ? prev.filter((t) => t !== topico)
                                  : [...prev, topico],
                              )
                            }
                            className={`rounded-lg px-2.5 py-1 text-left text-xs transition ${
                              ativo
                                ? "bg-indigo-600 text-white"
                                : "border border-indigo-200 bg-white text-slate-700 hover:bg-indigo-50"
                            }`}
                          >
                            {topico}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="mt-4">
              <label className={LABEL}>Tema / conteúdo programático</label>
              <textarea
                className={`${INPUT} min-h-24 resize-y`}
                value={tema}
                onChange={(event) => setTema(event.target.value)}
                placeholder="Ex.: Proteção radiológica — RDC ANVISA nº 611/2022, justificação, otimização e limitação de dose"
              />
            </div>

            <div className="mt-5">
              <label className={LABEL}>PDF do edital ou material (opcional)</label>
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setArrastando(true);
                }}
                onDragLeave={() => setArrastando(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setArrastando(false);
                  const arquivo = event.dataTransfer.files?.[0];
                  if (arquivo) void processarPdf(arquivo);
                }}
                className={`rounded-xl border-2 border-dashed px-5 py-7 text-center transition ${
                  arrastando ? "border-indigo-400 bg-indigo-50" : "border-slate-300 bg-slate-50/60"
                }`}
              >
                <UploadCloud className="mx-auto h-7 w-7 text-slate-400" />
                <p className="mt-2 text-sm text-slate-600">
                  Arraste um PDF ou{" "}
                  <button
                    type="button"
                    onClick={() => inputArquivo.current?.click()}
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    selecione do computador
                  </button>
                </p>
                <p className="mt-1 text-xs text-slate-400">PDF com texto · até 15 MB</p>
                <input
                  ref={inputArquivo}
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(event) => {
                    const arquivo = event.target.files?.[0];
                    if (arquivo) void processarPdf(arquivo);
                    event.target.value = "";
                  }}
                />
              </div>

              {processandoPdf && (
                <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600" /> Extraindo texto do PDF...
                </p>
              )}

              {pdfTexto && (
                <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      <FileText className="h-4 w-4 text-indigo-600" /> {pdfNome}
                      <span className="text-xs font-normal text-slate-500">
                        {pdfTexto.length.toLocaleString("pt-BR")} caracteres · {trechos.length} trecho(s)
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPdfNome("");
                        setPdfTexto("");
                        setTrechos([]);
                        setSelecionados([]);
                      }}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600"
                    >
                      <X className="h-3.5 w-3.5" /> Remover PDF
                    </button>
                  </div>
                  <details className="text-sm">
                    <summary className="cursor-pointer font-medium text-slate-600">
                      Revisar/editar texto extraído
                    </summary>
                    <textarea
                      className={`${INPUT} mt-2 min-h-48 resize-y font-mono text-xs`}
                      value={pdfTexto}
                      onChange={(event) => setPdfTexto(event.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => atualizarTrechos(pdfTexto)}
                      className="mt-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Atualizar trechos
                    </button>
                  </details>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Trechos usados na geração
                    </p>
                    <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                      {trechos.map((trecho, indice) => (
                        <label
                          key={indice}
                          className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-xs transition ${
                            selecionados.includes(indice)
                              ? "border-indigo-300 bg-indigo-50/60"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selecionados.includes(indice)}
                            onChange={(event) =>
                              setSelecionados((atuais) =>
                                event.target.checked
                                  ? [...atuais, indice]
                                  : atuais.filter((item) => item !== indice),
                              )
                            }
                            className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
                          />
                          <span className="min-w-0">
                            <span className="font-semibold text-slate-700">
                              Trecho {indice + 1} · {trecho.length.toLocaleString("pt-BR")} caracteres
                            </span>
                            <span className="mt-0.5 block line-clamp-2 leading-relaxed text-slate-500">
                              {trecho.slice(0, 220)}
                            </span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                2
              </span>
              Parâmetros de geração
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL}>Área</label>
                <input className={INPUT} value={area} onChange={(event) => setArea(event.target.value)} />
              </div>
              <div>
                <label className={LABEL}>Disciplina</label>
                <input
                  className={INPUT}
                  value={disciplina}
                  onChange={(event) => setDisciplina(event.target.value)}
                />
              </div>
              <div>
                <label className={LABEL}>Subtema (opcional)</label>
                <input
                  className={INPUT}
                  value={subtema}
                  onChange={(event) => setSubtema(event.target.value)}
                  placeholder="A IA pode sugerir"
                />
              </div>
              <div>
                <label className={LABEL}>Banca / estilo</label>
                <input
                  className={INPUT}
                  value={bancaEstilo}
                  onChange={(event) => setBancaEstilo(event.target.value)}
                  list="bancas"
                />
                <datalist id="bancas">
                  <option value="Múltipla Escolha / Concurso" />
                  <option value="Cebraspe — Certo/Errado" />
                  <option value="FGV" />
                  <option value="FCC" />
                  <option value="Vunesp" />
                  <option value="Cesgranrio" />
                </datalist>
              </div>
              <div>
                <label className={LABEL}>Modalidade</label>
                <select
                  className={INPUT}
                  value={modalidade}
                  onChange={(event) => setModalidade(event.target.value as Modalidade)}
                >
                  <option value="multipla_escolha">Múltipla escolha</option>
                  <option value="certo_errado">Certo / Errado</option>
                </select>
              </div>
              <div>
                <label className={LABEL}>Dificuldade</label>
                <select
                  className={INPUT}
                  value={dificuldade}
                  onChange={(event) => setDificuldade(event.target.value as Dificuldade)}
                >
                  <option value="facil">Fácil</option>
                  <option value="media">Média</option>
                  <option value="dificil">Difícil</option>
                </select>
              </div>
              <div>
                <label className={LABEL}>Quantidade total</label>
                <input
                  className={INPUT}
                  type="number"
                  min={1}
                  max={50}
                  value={quantidade}
                  onChange={(event) => setQuantidade(Number(event.target.value))}
                />
              </div>
              {modalidade === "multipla_escolha" && (
                <div>
                  <label className={LABEL}>Alternativas por questão</label>
                  <select
                    className={INPUT}
                    value={alternativas}
                    onChange={(event) => setAlternativas(Number(event.target.value) === 5 ? 5 : 4)}
                  >
                    <option value={4}>4 (A–D)</option>
                    <option value={5}>5 (A–E)</option>
                  </select>
                </div>
              )}
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
              <p>
                <span className="font-semibold text-slate-700">Plano de geração:</span>{" "}
                {requisicoesPrevistas.length} chamada(s) à IA · {totalPrevisto} questão(ões) · lotes de
                até 10 por chamada.
                {selecionados.length > 0 &&
                  " A quantidade é distribuída entre os trechos selecionados; o total pode variar levemente."}
              </p>
              <p className="mt-1">
                A IA usa <code className="rounded bg-slate-200 px-1">GEMINI_API_KEY</code> ou{" "}
                <code className="rounded bg-slate-200 px-1">OPENAI_API_KEY</code> configurada no
                servidor. Sem chave, o banco de exemplos continua disponível para teste.
              </p>
            </div>

            {erro && (
              <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {erro}
              </div>
            )}

            {gerando && (
              <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4">
                <div className="flex items-center justify-between text-sm text-indigo-800">
                  <span className="flex items-center gap-2 font-medium">
                    <Loader2 className="h-4 w-4 animate-spin" /> {progresso.mensagem}
                  </span>
                  <span>
                    {progresso.atual}/{progresso.total}
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-indigo-100">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{
                      width: `${progresso.total ? (progresso.atual / progresso.total) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={gerar}
                disabled={gerando || processandoPdf}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {gerando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {gerando ? "Gerando..." : "Gerar bloco de questões"}
              </button>
              {questoes.length > 0 && !gerando && (
                <Link
                  href="/banco?status=pendente"
                  className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800"
                >
                  Revisar no banco <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Como a IA é instruída</h2>
            <ul className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                Aderência estrita ao tema ou ao trecho do PDF, sem ampliar o escopo.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                Precisão técnica e normativa, com atenção à RDC 611/2022 e à Lei 7.394/1985.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                Distratores plausíveis: erros comuns, inversões de relação e troca de parâmetros.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                JSON estruturado, validado antes de salvar, com comentário de cada distrator.
              </li>
            </ul>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-relaxed text-amber-900">
            <p className="font-semibold">Revisão humana obrigatória</p>
            <p className="mt-1 text-amber-800">
              Confira normas, artigos, ângulos e parâmetros antes de aprovar. A IA pode errar; o
              status <span className="font-medium">Pendente</span> existe para essa curadoria.
            </p>
          </div>
        </aside>
      </div>

      {avisos.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <p className="font-medium">Avisos de validação</p>
          <ul className="mt-1 list-inside list-disc space-y-0.5">
            {avisos.map((aviso, indice) => (
              <li key={indice}>{aviso}</li>
            ))}
          </ul>
        </div>
      )}

      {questoes.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Questões geradas nesta sessão ({questoes.length})
              </h2>
              <span className="text-xs text-slate-500">Salvas automaticamente no banco</span>
            </div>
            <button
              type="button"
              onClick={() => setModoResolver((v) => !v)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                modoResolver
                  ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {modoResolver ? "Modo Resolver: Ocultando gabarito" : "Modo Curadoria: Gabarito visível"}
            </button>
          </div>
          {questoes.map((questao) => (
            <QuestaoView
              key={questao.id}
              questao={questao}
              expandido={!modoResolver}
              modoResolver={modoResolver}
              onAtualizada={(atualizada) =>
                setQuestoes((atuais) =>
                  atuais.map((item) => (item.id === atualizada.id ? atualizada : item)),
                )
              }
              onExcluida={(id) =>
                setQuestoes((atuais) => atuais.filter((item) => item.id !== id))
              }
            />
          ))}
        </section>
      )}
    </div>
  );
}