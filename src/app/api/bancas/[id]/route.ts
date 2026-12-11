import { NextRequest } from "next/server";
import { excluirBanca } from "@/lib/bancas";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const ok = await excluirBanca(id);
  if (!ok) {
    return Response.json({ erro: "Perfil de banca não encontrado." }, { status: 404 });
  }
  return Response.json({ ok: true });
}
