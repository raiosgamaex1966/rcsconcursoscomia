"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Download, Loader2, Search, Sparkles, Trash2 } from "lucide-react";

import { QuestaoView } from "@/components/questao-view";
import { DIFICULDADES, MODALIDADES, STATUS_REVISAO, type Questao } from "@/lib/types";

const INPUT = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const LIMITE = 20;

type Facetas = {
  areas: string[];
  disciplinas: string[];
  subtemas: string[];
  editais: Array<{ id: string; titulo: string; banca?: string }>;
};

function BancoConteudo() {
  const searchParams = useSearchParams();
  const [busca, setBusca] = useState(searchParams.get("busca") ?? "");
  const [editalId, setEditalId] = useState(searchParams.get("editalId") ?? "todos");
  const [area, setArea] = useState("todas");
  const [disciplina, setDisciplina] = useState("todas");
  const [subtema, setSubtema] = useState("todos");
  const [status, setStatus] = useState(searchParams.get("status") ?? "todos");
  const [gabarito, setGabarito] = useState("todos");
  const [modalidade, setModalidade] = useState("todas");
  const [dificuldade, setDificuldade] = useState("todas");
  const [ordenacao, setOrdenacao] = useState("recentes");
  const [offset, setOffset] = useState(0);

  const [questoes, setQuestoes] = useState<Questao[]>([]);
  const [total, setTotal] = useState(0);
  const [facetas, setFacetas] = useState<Facetas>({
    areas: [],
    disciplinas: [],
    subtemas: [],
    editais: [],
  });
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set());
  const [statusLote, setStatusLote] = useState("aprovada");
  const [role, setRole] = useState<"admin" | "aluno">("aluno");
  const [modoResolver, setModoResolver] = useState(true);

  useEffect(() => {
    let ativo = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { role?: "admin" | "aluno" } | null) => {
        if (ativo && data?.role) {
          setRole(data.role);
        }
      })
      .catch(() => undefined);
    return () => {
      ativo = false;
    };
  }, []);

  const ehAluno = role === "aluno";
  const resolverAtivo = ehAluno ? true : modoResolver;

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro("");
    try {
      const params = new URLSearchParams({
        limite: String(LIMITE),
        offset: String(offset),
        ordenacao,
        facetas: "1",
      });
      if (busca.trim()) params.set("busca", busca.trim());
      if (editalId !== "todos") params.set("editalId", editalId);
      if (area !== "todas") params.set("area", area);
      if (disciplina !== "todas") params.set("disciplina", disciplina);
      if (subtema !== "todos") params.set("subtema", subtema);
      if (status !== "todos") params.set("status", status);
      if (gabarito !== "todos") params.set("gabarito", gabarito);
      if (modalidade !== "todas") params.set("modalidade", modalidade);
      if (dificuldade !== "todas") params.set("dificuldade", dificuldade);

      const resposta = await fetch(`/api/questoes?${params.toString()}`);
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro ?? "Falha ao carregar questões.");
      setQuestoes(dados.questoes);
      setTotal(dados.total);
      if (dados.facetas) setFacetas(dados.facetas);
      setSelecionados(new Set());
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao carregar questões.");
    } finally {
      setCarregando(false);
    }
  }, [area, busca, dificuldade, disciplina, editalId, gabarito, modalidade, offset, ordenacao, status, subtema]);

  useEffect(() => {
    const timer = setTimeout(() => void carregar(), busca ? 350 : 0);
    return () => clearTimeout(timer);
  }, [carregar, busca]);

  function alterarFiltro(callback: () => void) {
    setOffset(0);
    callback();
  }

  function exportar(formato: "json" | "md" | "csv") {
    const params = new URLSearchParams({ formato });
    if (selecionados.size) {
      params.set("ids", Array.from(selecionados).join(","));
    } else {
      if (busca.trim()) params.set("busca", busca.trim());
      if (editalId !== "todos") params.set("editalId", editalId);
      if (area !== "todas") params.set("area", area);
      if (disciplina !== "todas") params.set("disciplina", disciplina);
      if (subtema !== "todos") params.set("subtema", subtema);
      if (status !== "todos") params.set("status", status);
      if (gabarito !== "todos") params.set("gabarito", gabarito);
      if (modalidade !== "todas") params.set("modalidade", modalidade);
      if (dificuldade !== "todas") params.set("dificuldade", dificuldade);
    }
    const link = document.createElement("a");
    link.href = `/api/export?${params.toString()}`;
    link.download = "";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  async function acaoLote(acao: "status" | "excluir") {
    const ids = Array.from(selecionados);
    if (!ids.length) return;
    if (acao === "excluir" && !window.confirm(`Excluir ${ids.length} questão(ões) selecionada(s)?`)) {
      return;
    }
    setErro("");
    try {
      const resposta = await fetch("/api/questoes/lote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, acao, status: statusLote }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro ?? "Falha na ação em lote.");
      await carregar();
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha na ação em lote.");
    }
  }

  const pagina = Math.floor(offset / LIMITE) + 1;
  const totalPaginas = Math.max(Math.ceil(total / LIMITE), 1);
  const todosDaPagina = questoes.length > 0 && questoes.every((q) => selecionados.has(q.id));

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-600">Gerenciador</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Banco de questões
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {ehAluno
              ? `${total} questão(ões) disponível(is) · clique na alternativa para responder (verde = acertou, vermelho = errou + gabarito comentado).`
              : `${total} questão(ões) encontrada(s) · revise, edite, aprove e exporte.`}
          </p>
        </div>
        {!ehAluno && (
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={modoResolver}
                onChange={(e) => setModoResolver(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              Modo Resolver (ocultar gabarito)
            </label>
            <button
              type="button"
              onClick={() => exportar("json")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <Download className="h-4 w-4" /> JSON
            </button>
            <button
              type="button"
              onClick={() => exportar("md")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <Download className="h-4 w-4" /> Markdown
            </button>
            <button
              type="button"
              onClick={() => exportar("csv")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <Download className="h-4 w-4" /> CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 print:hidden"
            >
              Imprimir
            </button>
          </div>
        )}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              className={`${INPUT} pl-9`}
              value={busca}
              onChange={(event) => alterarFiltro(() => setBusca(event.target.value))}
              placeholder="Buscar por enunciado, subtema, disciplina ou ID..."
            />
          </div>
          {facetas.editais.length > 0 && (
            <select
              className={INPUT}
              value={editalId}
              onChange={(event) => alterarFiltro(() => setEditalId(event.target.value))}
              aria-label="Filtrar por edital"
            >
              <option value="todos">Todos os editais</option>
              {facetas.editais.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.titulo}
                  {item.banca ? ` · Banca: ${item.banca}` : ""}
                </option>
              ))}
            </select>
          )}
          <select
            className={INPUT}
            value={area}
            onChange={(event) => alterarFiltro(() => setArea(event.target.value))}
            aria-label="Filtrar por área"
          >
            <option value="todas">Todas as áreas</option>
            {facetas.areas.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select
            className={INPUT}
            value={disciplina}
            onChange={(event) => alterarFiltro(() => setDisciplina(event.target.value))}
            aria-label="Filtrar por disciplina"
          >
            <option value="todas">Todas as disciplinas</option>
            {facetas.disciplinas.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select
            className={INPUT}
            value={subtema}
            onChange={(event) => alterarFiltro(() => setSubtema(event.target.value))}
            aria-label="Filtrar por subtema"
          >
            <option value="todos">Todos os subtemas</option>
            {facetas.subtemas.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          {!ehAluno && (
            <>
              <select
                className={INPUT}
                value={status}
                onChange={(event) => alterarFiltro(() => setStatus(event.target.value))}
                aria-label="Filtrar por status"
              >
                <option value="todos">Todos os status</option>
                {STATUS_REVISAO.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <select
                className={INPUT}
                value={gabarito}
                onChange={(event) => alterarFiltro(() => setGabarito(event.target.value))}
                aria-label="Filtrar por gabarito"
              >
                <option value="todos">Todos os gabaritos</option>
                {["A", "B", "C", "D", "E"].map((letra) => (
                  <option key={letra} value={letra}>
                    Gabarito {letra}
                  </option>
                ))}
              </select>
            </>
          )}
          <select
            className={INPUT}
            value={modalidade}
            onChange={(event) => alterarFiltro(() => setModalidade(event.target.value))}
            aria-label="Filtrar por modalidade"
          >
            <option value="todas">Todas as modalidades</option>
            {MODALIDADES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <select
            className={INPUT}
            value={dificuldade}
            onChange={(event) => alterarFiltro(() => setDificuldade(event.target.value))}
            aria-label="Filtrar por dificuldade"
          >
            <option value="todas">Todas as dificuldades</option>
            {DIFICULDADES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <select
            className={INPUT}
            value={ordenacao}
            onChange={(event) => alterarFiltro(() => setOrdenacao(event.target.value))}
            aria-label="Ordenação"
          >
            <option value="recentes">Mais recentes</option>
            <option value="antigas">Mais antigas</option>
            <option value="subtema">Subtema (A–Z)</option>
          </select>
        </div>
      </section>

      {!ehAluno && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={todosDaPagina}
              onChange={(event) => {
                const novos = new Set(selecionados);
                if (event.target.checked) questoes.forEach((q) => novos.add(q.id));
                else questoes.forEach((q) => novos.delete(q.id));
                setSelecionados(novos);
              }}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            Selecionar página
            {selecionados.size > 0 && (
              <span className="font-medium text-indigo-600">{selecionados.size} selecionada(s)</span>
            )}
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <select
              className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700"
              value={statusLote}
              onChange={(event) => setStatusLote(event.target.value)}
              aria-label="Status para ação em lote"
            >
              {STATUS_REVISAO.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!selecionados.size}
              onClick={() => acaoLote("status")}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Aplicar status
            </button>
            <button
              type="button"
              disabled={!selecionados.size}
              onClick={() => acaoLote("excluir")}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" /> Excluir
            </button>
          </div>
        </section>
      )}

      {erro && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {erro}
        </div>
      )}

      {carregando ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-600" /> Carregando questões...
        </div>
      ) : questoes.length ? (
        <div className="space-y-4">
          {questoes.map((questao) => (
            <QuestaoView
              key={questao.id}
              questao={questao}
              modoResolver={resolverAtivo}
              somenteLeitura={ehAluno}
              selecionada={!ehAluno && selecionados.has(questao.id)}
              onSelecionar={
                ehAluno
                  ? undefined
                  : (id, checked) => {
                      const novos = new Set(selecionados);
                      if (checked) novos.add(id);
                      else novos.delete(id);
                      setSelecionados(novos);
                    }
              }
              onAtualizada={
                ehAluno
                  ? undefined
                  : (atualizada) =>
                      setQuestoes((atuais) =>
                        atuais.map((item) => (item.id === atualizada.id ? atualizada : item)),
                      )
              }
              onExcluida={
                ehAluno
                  ? undefined
                  : (id) => {
                      setQuestoes((atuais) => atuais.filter((item) => item.id !== id));
                      setTotal((valor) => Math.max(valor - 1, 0));
                    }
              }
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Sparkles className="mx-auto h-7 w-7 text-slate-300" />
          <h2 className="mt-3 text-base font-semibold text-slate-800">Nenhuma questão encontrada</h2>
          <p className="mt-1 text-sm text-slate-500">
            Ajuste os filtros ou gere um novo bloco a partir de um tema ou PDF.
          </p>
          <Link
            href="/gerar"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Sparkles className="h-4 w-4" /> Gerar questões
          </Link>
        </div>
      )}

      {total > LIMITE && (
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm">
          <span className="text-slate-500">
            Página {pagina} de {totalPaginas}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(offset - LIMITE, 0))}
              className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={offset + LIMITE >= total}
              onClick={() => setOffset(offset + LIMITE)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Próxima
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BancoPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl rounded-2xl border border-slate-200 bg-white py-16 text-center text-sm text-slate-500">
          Carregando banco de questões...
        </div>
      }
    >
      <BancoConteudo />
    </Suspense>
  );
}