import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseSchema } from "@/db/bootstrap";
import {
  editais,
  editalMaterias,
  type EditalMateriaRow,
  type EditalRow,
} from "@/db/schema";
import type { Edital, EditalMateria } from "@/lib/types";

export function mapMateria(row: EditalMateriaRow): EditalMateria {
  return {
    id: row.id,
    edital_id: row.editalId,
    cargo: row.cargo,
    area: row.area,
    disciplina: row.disciplina,
    topicos: Array.isArray(row.topicos) ? row.topicos : [],
    conteudo_programatico: row.conteudoProgramatico,
    material_apoio: row.materialApoio,
    peso_prova: row.pesoProva,
    ordem: row.ordem,
    criado_em: row.criadoEm.toISOString(),
  };
}

export function mapEdital(row: EditalRow, materias?: EditalMateriaRow[]): Edital {
  return {
    id: row.id,
    titulo: row.titulo,
    orgao: row.orgao,
    banca: row.banca,
    ano: row.ano,
    nome_arquivo: row.nomeArquivo,
    criado_em: row.criadoEm.toISOString(),
    materias: materias ? materias.map(mapMateria) : undefined,
  };
}

export async function listarEditais(): Promise<Edital[]> {
  await ensureDatabaseSchema();
  const [rows, materiasRows] = await Promise.all([
    db.select().from(editais).orderBy(desc(editais.criadoEm)),
    db.select().from(editalMaterias).orderBy(asc(editalMaterias.ordem), asc(editalMaterias.disciplina)),
  ]);

  const porEdital = new Map<string, EditalMateriaRow[]>();
  for (const mat of materiasRows) {
    const arr = porEdital.get(mat.editalId) ?? [];
    arr.push(mat);
    porEdital.set(mat.editalId, arr);
  }

  return rows.map((row) => mapEdital(row, porEdital.get(row.id) ?? []));
}

export async function obterEdital(id: string): Promise<Edital | null> {
  await ensureDatabaseSchema();
  const [row] = await db.select().from(editais).where(eq(editais.id, id));
  if (!row) return null;
  const materias = await db
    .select()
    .from(editalMaterias)
    .where(eq(editalMaterias.editalId, id))
    .orderBy(asc(editalMaterias.ordem), asc(editalMaterias.disciplina));
  return mapEdital(row, materias);
}

export async function criarEditalComMaterias(input: {
  titulo: string;
  orgao: string;
  banca: string;
  ano: number;
  nomeArquivo: string;
  materias: Array<{
    cargo: string;
    area: string;
    disciplina: string;
    topicos: string[];
    conteudoProgramatico: string;
    pesoProva: number;
  }>;
}): Promise<Edital> {
  await ensureDatabaseSchema();
  const editalId = `EDT-${Date.now().toString(36).toUpperCase()}`;

  const [created] = await db
    .insert(editais)
    .values({
      id: editalId,
      titulo: input.titulo.trim(),
      orgao: input.orgao.trim(),
      banca: input.banca.trim(),
      ano: input.ano || new Date().getFullYear(),
      nomeArquivo: input.nomeArquivo.trim(),
    })
    .returning();

  const materiasValues = input.materias.map((m, idx) => ({
    id: `${editalId}-M${String(idx + 1).padStart(2, "0")}`,
    editalId,
    cargo: m.cargo.trim() || "Geral / Todos os Cargos",
    area: m.area.trim() || "Conhecimentos Gerais",
    disciplina: m.disciplina.trim(),
    topicos: m.topicos.map((t) => t.trim()).filter(Boolean),
    conteudoProgramatico: m.conteudoProgramatico.trim() || m.topicos.join("; "),
    pesoProva: Math.min(Math.max(Number(m.pesoProva) || 10, 1), 60),
    ordem: idx,
  }));

  const insertedMaterias =
    materiasValues.length > 0
      ? await db.insert(editalMaterias).values(materiasValues).returning()
      : [];

  return mapEdital(created, insertedMaterias);
}

export async function excluirEdital(id: string): Promise<boolean> {
  await ensureDatabaseSchema();
  const deleted = await db.delete(editais).where(eq(editais.id, id)).returning();
  return deleted.length > 0;
}

export async function atualizarMaterialApoioMateria(
  materiaId: string,
  materialApoio: string,
): Promise<EditalMateria | null> {
  await ensureDatabaseSchema();
  const [updated] = await db
    .update(editalMaterias)
    .set({ materialApoio })
    .where(eq(editalMaterias.id, materiaId))
    .returning();
  return updated ? mapMateria(updated) : null;
}

export async function obterMateria(materiaId: string): Promise<EditalMateria | null> {
  await ensureDatabaseSchema();
  const [row] = await db
    .select()
    .from(editalMaterias)
    .where(eq(editalMaterias.id, materiaId));
  return row ? mapMateria(row) : null;
}
