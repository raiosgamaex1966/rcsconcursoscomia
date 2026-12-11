import { NextRequest } from "next/server";

import { exportarCsv, exportarJson, exportarMarkdown } from "@/lib/exporters";
import { listarQuestoes } from "@/lib/questoes";
import { garantirSeed } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  await garantirSeed();
  const params = request.nextUrl.searchParams;
  const formato = (params.get("formato") ?? "json").toLowerCase();
  const ids = params.get("ids")?.split(",").filter(Boolean);

  const { questoes } = await listarQuestoes({
    busca: params.get("busca") ?? undefined,
    editalId: params.get("editalId") ?? undefined,
    materiaId: params.get("materiaId") ?? undefined,
    area: params.get("area") ?? undefined,
    disciplina: params.get("disciplina") ?? undefined,
    subtema: params.get("subtema") ?? undefined,
    status: params.get("status") ?? undefined,
    gabarito: params.get("gabarito") ?? undefined,
    modalidade: params.get("modalidade") ?? undefined,
    dificuldade: params.get("dificuldade") ?? undefined,
    ids,
    limite: 500,
    ordenacao: "antigas",
  });

  if (!questoes.length) {
    return Response.json({ erro: "Nenhuma questão encontrada para exportar." }, { status: 404 });
  }

  const data = new Date().toISOString().slice(0, 10);
  const sufixo = ids?.length ? `-selecao-${ids.length}` : "";
  const base = `questoes${sufixo}-${data}`;

  if (formato === "md" || formato === "markdown") {
    return new Response(exportarMarkdown(questoes), {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename="${base}.md"`,
      },
    });
  }
  if (formato === "csv") {
    return new Response(exportarCsv(questoes), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${base}.csv"`,
      },
    });
  }
  return new Response(exportarJson(questoes), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${base}.json"`,
    },
  });
}