import { NextRequest } from "next/server";

import { atualizarStatusEmLote, excluirQuestoes } from "@/lib/questoes";
import { STATUS_REVISAO } from "@/lib/types";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    ids?: unknown;
    acao?: unknown;
    status?: unknown;
  } | null;

  const ids = Array.isArray(body?.ids)
    ? body.ids.filter((id): id is string => typeof id === "string")
    : [];
  if (!ids.length) return Response.json({ erro: "Nenhuma questão selecionada." }, { status: 400 });

  if (body?.acao === "excluir") {
    const total = await excluirQuestoes(ids);
    return Response.json({ ok: true, total });
  }

  if (body?.acao === "status") {
    if (typeof body.status !== "string" || !STATUS_REVISAO.some((item) => item.value === body.status)) {
      return Response.json({ erro: "Status inválido." }, { status: 400 });
    }
    const total = await atualizarStatusEmLote(ids, body.status);
    return Response.json({ ok: true, total });
  }

  return Response.json({ erro: "Ação inválida." }, { status: 400 });
}