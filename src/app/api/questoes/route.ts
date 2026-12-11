import { NextRequest } from "next/server";

import { listarQuestoes, obterFacetas } from "@/lib/questoes";
import { garantirSeed } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await garantirSeed();
    const params = request.nextUrl.searchParams;
    const limite = Number(params.get("limite") ?? 100);
    const offset = Number(params.get("offset") ?? 0);
    const ids = params.get("ids")?.split(",").filter(Boolean);

    const [{ questoes, total }, facetas] = await Promise.all([
      listarQuestoes({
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
        ordenacao: (params.get("ordenacao") as "recentes" | "antigas" | "subtema") ?? "recentes",
        limite: Number.isFinite(limite) ? limite : 100,
        offset: Number.isFinite(offset) ? offset : 0,
        ids,
      }),
      params.get("facetas") === "1" ? obterFacetas() : Promise.resolve(null),
    ]);

    return Response.json({ questoes, total, facetas });
  } catch (error) {
    return Response.json(
      { erro: error instanceof Error ? error.message : "Erro ao carregar questões." },
      { status: 500 },
    );
  }
}