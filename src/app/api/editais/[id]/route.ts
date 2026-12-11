import { NextRequest } from "next/server";
import { excluirEdital, obterEdital } from "@/lib/editais";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const edital = await obterEdital(id);
  if (!edital) {
    return Response.json({ erro: "Edital não encontrado." }, { status: 404 });
  }
  return Response.json({ edital });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const ok = await excluirEdital(id);
  if (!ok) {
    return Response.json({ erro: "Edital não encontrado." }, { status: 404 });
  }
  return Response.json({ ok: true });
}
