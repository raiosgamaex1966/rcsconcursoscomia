import { NextRequest } from "next/server";
import { eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseSchema } from "@/db/bootstrap";
import { lotesGeracao, questoes as questoesTable } from "@/db/schema";
import { ErroGeracao, gerarQuestoesComIA } from "@/lib/ai";
import { buscarBancaPorNome } from "@/lib/bancas";
import { obterMateria } from "@/lib/editais";
import { criarQuestoes } from "@/lib/questoes";
import type { AiRuntimeOverride, Dificuldade, Modalidade } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request: NextRequest) {
  try {
    await ensureDatabaseSchema();
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return Response.json({ erro: "JSON inválido." }, { status: 400 });

    const tema = typeof body.tema === "string" ? body.tema.trim() : "";
    const contexto = typeof body.contexto === "string" ? body.contexto.trim() : "";
    if (!tema && !contexto) {
      return Response.json(
        { erro: "Informe um tema ou selecione um trecho/matéria do edital ou PDF." },
        { status: 400 },
      );
    }

    const editalId = typeof body.editalId === "string" && body.editalId.trim() ? body.editalId.trim() : undefined;
    const materiaId = typeof body.materiaId === "string" && body.materiaId.trim() ? body.materiaId.trim() : undefined;
    const area = typeof body.area === "string" && body.area.trim() ? body.area.trim() : "Radiologia / Raios-X";
    const disciplina =
      typeof body.disciplina === "string" && body.disciplina.trim()
        ? body.disciplina.trim()
        : "Radiologia";
    const bancaEstilo =
      typeof body.bancaEstilo === "string" && body.bancaEstilo.trim()
        ? body.bancaEstilo.trim()
        : "Múltipla Escolha / Concurso";

    const quantidadeBruta = Number(body.quantidade ?? 5);
    const quantidade = Math.min(Math.max(Number.isFinite(quantidadeBruta) ? quantidadeBruta : 5, 1), 15);
    const modalidade: Modalidade = body.modalidade === "certo_errado" ? "certo_errado" : "multipla_escolha";
    const dificuldade: Dificuldade =
      body.dificuldade === "facil" || body.dificuldade === "dificil" ? body.dificuldade : "media";
    const alternativas = Number(body.alternativas) === 5 ? 5 : 4;
    const aiOverride = (body.aiOverride as AiRuntimeOverride | undefined) ?? undefined;

    const materialApoioManual = typeof body.materialApoio === "string" ? body.materialApoio.trim() : "";

    const [existentes, materiaObj, perfilBanca] = await Promise.all([
      db
        .select({ subtema: questoesTable.subtema })
        .from(questoesTable)
        .where(materiaId ? eq(questoesTable.materiaId, materiaId) : eq(questoesTable.disciplina, disciplina))
        .orderBy(desc(questoesTable.criadoEm))
        .limit(20),
      materiaId ? obterMateria(materiaId) : Promise.resolve(null),
      buscarBancaPorNome(bancaEstilo),
    ]);
    const evitarSubtemas = Array.from(new Set(existentes.map((e) => e.subtema).filter(Boolean)));
    const materialApoio = materialApoioManual || materiaObj?.material_apoio || undefined;

    const modalidadeEfetiva =
      body.modalidade === "certo_errado" || body.modalidade === "multipla_escolha"
        ? modalidade
        : (perfilBanca?.modalidade_padrao ?? modalidade);
    const alternativasEfetivas =
      body.alternativas === 4 || body.alternativas === 5
        ? alternativas
        : (perfilBanca?.qtd_alternativas ?? alternativas);

    const loteCodigo = `LOTE-${Date.now().toString(36).toUpperCase()}`;

    const { questoes, avisos, provedor, modelo } = await gerarQuestoesComIA(
      {
        tema: tema || "Conteúdo programático extraído do edital/PDF",
        contexto: contexto || undefined,
        materialApoio,
        perfilBanca,
        editalId,
        materiaId,
        area,
        disciplina,
        subtema: typeof body.subtema === "string" ? body.subtema : undefined,
        bancaEstilo,
        modalidade: modalidadeEfetiva,
        dificuldade,
        quantidade,
        alternativas: alternativasEfetivas,
        evitarSubtemas,
        aiOverride,
      },
      loteCodigo,
    );

    const salvas = await criarQuestoes(questoes);

    await db.insert(lotesGeracao).values({
      codigoLote: loteCodigo,
      editalId: editalId ?? null,
      provedorIa: provedor,
      modeloIa: modelo,
      area,
      disciplina,
      bancaEstilo,
      modalidade,
      quantidadeGerada: salvas.length,
      resumoEntrada: (tema || contexto).slice(0, 180),
    });

    return Response.json({ questoes: salvas, avisos, provedor, modelo, loteCodigo });
  } catch (error) {
    if (error instanceof ErroGeracao) {
      return Response.json({ erro: error.message }, { status: error.status });
    }
    const mensagem = error instanceof Error ? error.message : "Erro inesperado na geração.";
    return Response.json({ erro: mensagem }, { status: 500 });
  }
}
