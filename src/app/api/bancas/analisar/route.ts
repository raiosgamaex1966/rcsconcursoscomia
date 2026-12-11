import { NextRequest } from "next/server";
import { ErroGeracao, extrairPerfilBancaComIA } from "@/lib/ai";
import type { AiRuntimeOverride } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as {
      texto?: string;
      nomeArquivo?: string;
      nomeBanca?: string;
      aiOverride?: AiRuntimeOverride;
    } | null;

    if (!body?.texto?.trim() || body.texto.trim().length < 50) {
      return Response.json(
        { erro: "Envie o texto da prova anterior (mínimo 50 caracteres)." },
        { status: 400 },
      );
    }

    const resultado = await extrairPerfilBancaComIA(
      body.texto.trim(),
      body.nomeArquivo?.trim() || "Prova.pdf",
      body.nomeBanca?.trim() || undefined,
      body.aiOverride,
    );

    return Response.json(resultado);
  } catch (error) {
    if (error instanceof ErroGeracao) {
      return Response.json({ erro: error.message }, { status: error.status });
    }
    const mensagem = error instanceof Error ? error.message : "Erro ao analisar prova anterior.";
    return Response.json({ erro: mensagem }, { status: 500 });
  }
}
