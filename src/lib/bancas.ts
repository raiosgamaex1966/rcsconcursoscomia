import { desc, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseSchema } from "@/db/bootstrap";
import { bancasPerfil, type BancaPerfilRow } from "@/db/schema";
import type { BancaPerfil, Dificuldade, Modalidade } from "@/lib/types";

export function mapBanca(row: BancaPerfilRow): BancaPerfil {
  return {
    id: row.id,
    nome: row.nome,
    modalidade_padrao: (row.modalidadePadrao === "certo_errado"
      ? "certo_errado"
      : "multipla_escolha") as Modalidade,
    qtd_alternativas: row.qtdAlternativas === 5 ? 5 : 4,
    estilo_enunciado: row.estiloEnunciado,
    padrao_distratores: row.padraoDistratores,
    nivel_dificuldade: (row.nivelDificuldade === "facil" || row.nivelDificuldade === "dificil"
      ? row.nivelDificuldade
      : "media") as Dificuldade,
    observacoes: row.observacoes,
    criado_em: row.criadoEm.toISOString(),
  };
}

export async function listarBancas(): Promise<BancaPerfil[]> {
  await ensureDatabaseSchema();
  const rows = await db.select().from(bancasPerfil).orderBy(desc(bancasPerfil.criadoEm));
  return rows.map(mapBanca);
}

export async function buscarBancaPorNome(nome: string): Promise<BancaPerfil | null> {
  await ensureDatabaseSchema();
  const limpo = nome.trim();
  if (!limpo) return null;
  const rows = await db
    .select()
    .from(bancasPerfil)
    .where(ilike(bancasPerfil.nome, `%${limpo}%`))
    .limit(1);
  return rows[0] ? mapBanca(rows[0]) : null;
}

export async function criarBanca(input: {
  nome: string;
  modalidadePadrao: Modalidade;
  qtdAlternativas: 4 | 5;
  estiloEnunciado: string;
  padraoDistratores: string;
  nivelDificuldade: Dificuldade;
  observacoes: string;
}): Promise<BancaPerfil> {
  await ensureDatabaseSchema();
  const id = `BNC-${Date.now().toString(36).toUpperCase()}`;
  const [created] = await db
    .insert(bancasPerfil)
    .values({
      id,
      nome: input.nome.trim(),
      modalidadePadrao: input.modalidadePadrao,
      qtdAlternativas: input.qtdAlternativas,
      estiloEnunciado: input.estiloEnunciado.trim(),
      padraoDistratores: input.padraoDistratores.trim(),
      nivelDificuldade: input.nivelDificuldade,
      observacoes: input.observacoes.trim(),
    })
    .returning();
  return mapBanca(created);
}

export async function excluirBanca(id: string): Promise<boolean> {
  await ensureDatabaseSchema();
  const deleted = await db.delete(bancasPerfil).where(eq(bancasPerfil.id, id)).returning();
  return deleted.length > 0;
}
