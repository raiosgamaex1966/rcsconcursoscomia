import { NextRequest } from "next/server";

import { atualizarQuestao, excluirQuestao, obterQuestao } from "@/lib/questoes";
import { STATUS_REVISAO } from "@/lib/types";

export const dynamic = "force-dynamic";

type Contexto = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Contexto) {
  const { id } = await params;
  const questao = await obterQuestao(id);
  if (!questao) return Response.json({ erro: "Questão não encontrada." }, { status: 404 });
  return Response.json({ questao });
}

export async function PATCH(request: NextRequest, { params }: Contexto) {
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ erro: "JSON inválido." }, { status: 400 });

  const dados: Parameters<typeof atualizarQuestao>[1] = {};

  if (typeof body.area === "string") dados.area = body.area.trim();
  if (typeof body.disciplina === "string") dados.disciplina = body.disciplina.trim();
  if (typeof body.subtema === "string") dados.subtema = body.subtema.trim();
  if (typeof body.banca_estilo === "string") dados.bancaEstilo = body.banca_estilo.trim();
  if (typeof body.ano === "number" || body.ano === null) dados.ano = body.ano as number | null;
  if (typeof body.modalidade === "string") dados.modalidade = body.modalidade;
  if (typeof body.dificuldade === "string") dados.dificuldade = body.dificuldade;
  if (typeof body.enunciado === "string") dados.enunciado = body.enunciado.trim();
  if (typeof body.comentario_correta === "string") {
    dados.comentarioCorreta = body.comentario_correta.trim();
  }
  if (typeof body.referencia === "string") dados.referencia = body.referencia.trim();
  if (typeof body.status_revisao === "string") {
    if (!STATUS_REVISAO.some((item) => item.value === body.status_revisao)) {
      return Response.json({ erro: "Status de revisão inválido." }, { status: 400 });
    }
    dados.statusRevisao = body.status_revisao;
  }

  if (body.alternativas && typeof body.alternativas === "object") {
    const alternativas: Record<string, string> = {};
    for (const [letra, texto] of Object.entries(body.alternativas as Record<string, unknown>)) {
      if (typeof texto === "string" && texto.trim()) {
        alternativas[letra.toUpperCase().slice(0, 1)] = texto.trim();
      }
    }
    if (Object.keys(alternativas).length < 2) {
      return Response.json({ erro: "Informe ao menos duas alternativas válidas." }, { status: 400 });
    }
    dados.alternativas = alternativas;
  }

  if (body.comentario_distratores && typeof body.comentario_distratores === "object") {
    const comentarios: Record<string, string> = {};
    for (const [letra, comentario] of Object.entries(
      body.comentario_distratores as Record<string, unknown>,
    )) {
      if (typeof comentario === "string") {
        comentarios[letra.toUpperCase().slice(0, 1)] = comentario.trim();
      }
    }
    dados.comentarioDistratores = comentarios;
  }

  const alternativasFinais =
    dados.alternativas ?? (await obterQuestao(id))?.alternativas ?? undefined;
  const gabarito = typeof body.gabarito === "string" ? body.gabarito.toUpperCase().slice(0, 1) : null;
  if (gabarito) {
    if (alternativasFinais && !alternativasFinais[gabarito]) {
      return Response.json({ erro: "O gabarito precisa corresponder a uma alternativa." }, { status: 400 });
    }
    dados.gabarito = gabarito;
  }

  const questao = await atualizarQuestao(id, dados);
  if (!questao) return Response.json({ erro: "Questão não encontrada." }, { status: 404 });
  return Response.json({ questao });
}

export async function DELETE(_request: NextRequest, { params }: Contexto) {
  const { id } = await params;
  const removida = await excluirQuestao(id);
  if (!removida) return Response.json({ erro: "Questão não encontrada." }, { status: 404 });
  return Response.json({ ok: true });
}