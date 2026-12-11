import { NextRequest } from "next/server";
import { atualizarMaterialApoioMateria } from "@/lib/editais";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as { materialApoio?: string } | null;
  if (typeof body?.materialApoio !== "string") {
    return Response.json({ erro: "Campo materialApoio inválido." }, { status: 400 });
  }
  const materia = await atualizarMaterialApoioMateria(id, body.materialApoio);
  if (!materia) {
    return Response.json({ erro: "Matéria não encontrada." }, { status: 404 });
  }
  return Response.json({ materia });
}
