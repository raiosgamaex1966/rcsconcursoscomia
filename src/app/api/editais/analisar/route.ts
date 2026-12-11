import { NextRequest } from "next/server";
import { ErroGeracao, extrairEstruturaEditalComIA } from "@/lib/ai";
import type { AiRuntimeOverride } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as {
      texto?: string;
      nomeArquivo?: string;
      cargoAlvo?: string;
      aiOverride?: AiRuntimeOverride;
    } | null;

    if (!body?.texto?.trim() || body.texto.trim().length < 30) {
      return Response.json(
        { erro: "Envie o texto do conteúdo programático do edital (mínimo 30 caracteres)." },
        { status: 400 },
      );
    }

    const resultado = await extrairEstruturaEditalComIA(
      body.texto.trim(),
      body.nomeArquivo?.trim() || "Edital.pdf",
      body.aiOverride,
      body.cargoAlvo?.trim() || undefined,
    );

    return Response.json(resultado);
  } catch (error) {
    if (error instanceof ErroGeracao) {
      return Response.json({ erro: error.message }, { status: error.status });
    }
    const mensagem = error instanceof Error ? error.message : "Erro ao analisar edital.";
    return Response.json({ erro: mensagem }, { status: 500 });
  }
}
