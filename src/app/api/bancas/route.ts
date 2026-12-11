import { NextRequest } from "next/server";
import { z } from "zod";
import { criarBanca, listarBancas } from "@/lib/bancas";

export const dynamic = "force-dynamic";

const CreateBancaSchema = z.object({
  nome: z.string().min(2),
  modalidadePadrao: z.enum(["multipla_escolha", "certo_errado"]).default("multipla_escolha"),
  qtdAlternativas: z.union([z.literal(4), z.literal(5)]).default(5),
  estiloEnunciado: z.string().optional().default(""),
  padraoDistratores: z.string().optional().default(""),
  nivelDificuldade: z.enum(["facil", "media", "dificil"]).default("media"),
  observacoes: z.string().optional().default(""),
});

export async function GET() {
  try {
    const bancas = await listarBancas();
    return Response.json({ bancas });
  } catch (error) {
    const mensagem = error instanceof Error ? error.message : "Erro ao listar bancas.";
    return Response.json({ erro: mensagem }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = CreateBancaSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { erro: "Dados inválidos para salvar perfil de banca.", detalhes: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const banca = await criarBanca(parsed.data);
    return Response.json({ banca }, { status: 201 });
  } catch (error) {
    const mensagem = error instanceof Error ? error.message : "Erro ao salvar banca.";
    return Response.json({ erro: mensagem }, { status: 500 });
  }
}
