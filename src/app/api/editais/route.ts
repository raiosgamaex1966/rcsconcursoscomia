import { NextRequest } from "next/server";
import { z } from "zod";
import { criarEditalComMaterias, listarEditais } from "@/lib/editais";

export const dynamic = "force-dynamic";

const CreateEditalSchema = z.object({
  titulo: z.string().min(2),
  orgao: z.string().optional().default(""),
  banca: z.string().optional().default(""),
  ano: z.number().int().min(2000).max(2100).optional().default(2026),
  nomeArquivo: z.string().optional().default(""),
  materias: z
    .array(
      z.object({
        cargo: z.string().optional().default("Geral / Todos os Cargos"),
        area: z.string().min(1),
        disciplina: z.string().min(1),
        topicos: z.array(z.string()).default([]),
        conteudoProgramatico: z.string().optional().default(""),
        pesoProva: z.number().int().min(1).max(60).optional().default(10),
      }),
    )
    .min(1),
});

export async function GET() {
  try {
    const lista = await listarEditais();
    return Response.json({ editais: lista });
  } catch (error) {
    const mensagem = error instanceof Error ? error.message : "Falha ao listar editais.";
    return Response.json({ erro: mensagem }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = CreateEditalSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { erro: "Dados inválidos para salvar o edital.", detalhes: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const edital = await criarEditalComMaterias(parsed.data);
    return Response.json({ edital }, { status: 201 });
  } catch (error) {
    const mensagem = error instanceof Error ? error.message : "Falha ao salvar edital.";
    return Response.json({ erro: mensagem }, { status: 500 });
  }
}
