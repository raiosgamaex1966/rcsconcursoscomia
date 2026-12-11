import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";

import { db } from "@/db";
import { ensureDatabaseSchema } from "@/db/bootstrap";
import { editais, questoes, type NovaQuestaoRow, type QuestaoRow } from "@/db/schema";
import type { Questao } from "@/lib/types";

export function mapQuestao(row: QuestaoRow): Questao {
  return {
    id: row.id,
    edital_id: row.editalId,
    materia_id: row.materiaId,
    area: row.area,
    disciplina: row.disciplina,
    subtema: row.subtema,
    banca_estilo: row.bancaEstilo,
    ano: row.ano,
    modalidade: row.modalidade as Questao["modalidade"],
    dificuldade: row.dificuldade as Questao["dificuldade"],
    enunciado: row.enunciado,
    alternativas: row.alternativas,
    gabarito: row.gabarito,
    comentario_correta: row.comentarioCorreta,
    comentario_distratores: row.comentarioDistratores,
    referencia: row.referencia,
    status_revisao: row.statusRevisao as Questao["status_revisao"],
    origem: row.origem as Questao["origem"],
    lote_origem: row.loteOrigem,
    criado_em: row.criadoEm.toISOString(),
    atualizado_em: row.atualizadoEm.toISOString(),
  };
}

export type NovaQuestao = Omit<NovaQuestaoRow, "criadoEm" | "atualizadoEm">;

export async function listarQuestoes(filtros: {
  busca?: string;
  editalId?: string;
  materiaId?: string;
  area?: string;
  disciplina?: string;
  subtema?: string;
  status?: string;
  gabarito?: string;
  modalidade?: string;
  dificuldade?: string;
  ids?: string[];
  limite?: number;
  offset?: number;
  ordenacao?: "recentes" | "antigas" | "subtema";
}) {
  await ensureDatabaseSchema();
  const condicoes: SQL[] = [];

  if (filtros.busca?.trim()) {
    const termo = `%${filtros.busca.trim()}%`;
    const busca = or(
      ilike(questoes.enunciado, termo),
      ilike(questoes.subtema, termo),
      ilike(questoes.disciplina, termo),
      ilike(questoes.id, termo),
    );
    if (busca) condicoes.push(busca);
  }
  if (filtros.editalId && filtros.editalId !== "todos") {
    condicoes.push(eq(questoes.editalId, filtros.editalId));
  }
  if (filtros.materiaId && filtros.materiaId !== "todas") {
    condicoes.push(eq(questoes.materiaId, filtros.materiaId));
  }
  if (filtros.area && filtros.area !== "todas") {
    condicoes.push(eq(questoes.area, filtros.area));
  }
  if (filtros.disciplina && filtros.disciplina !== "todas") {
    condicoes.push(eq(questoes.disciplina, filtros.disciplina));
  }
  if (filtros.subtema && filtros.subtema !== "todos") {
    condicoes.push(eq(questoes.subtema, filtros.subtema));
  }
  if (filtros.status && filtros.status !== "todos") {
    condicoes.push(eq(questoes.statusRevisao, filtros.status));
  }
  if (filtros.gabarito && filtros.gabarito !== "todos") {
    condicoes.push(eq(questoes.gabarito, filtros.gabarito));
  }
  if (filtros.modalidade && filtros.modalidade !== "todas") {
    condicoes.push(eq(questoes.modalidade, filtros.modalidade));
  }
  if (filtros.dificuldade && filtros.dificuldade !== "todas") {
    condicoes.push(eq(questoes.dificuldade, filtros.dificuldade));
  }
  if (filtros.ids?.length) {
    condicoes.push(inArray(questoes.id, filtros.ids));
  }

  const where = condicoes.length ? and(...condicoes) : undefined;
  const limite = Math.min(Math.max(filtros.limite ?? 100, 1), 500);
  const offset = Math.max(filtros.offset ?? 0, 0);

  const orderBy =
    filtros.ordenacao === "antigas"
      ? [asc(questoes.criadoEm)]
      : filtros.ordenacao === "subtema"
        ? [asc(questoes.subtema), desc(questoes.criadoEm)]
        : [desc(questoes.criadoEm)];

  const [linhas, totalRows] = await Promise.all([
    db
      .select()
      .from(questoes)
      .where(where)
      .orderBy(...orderBy)
      .limit(limite)
      .offset(offset),
    db
      .select({ total: sql<number>`count(*)::int` })
      .from(questoes)
      .where(where),
  ]);

  return {
    questoes: linhas.map(mapQuestao),
    total: totalRows[0]?.total ?? 0,
  };
}

export async function obterQuestao(id: string): Promise<Questao | null> {
  await ensureDatabaseSchema();
  const linhas = await db.select().from(questoes).where(eq(questoes.id, id)).limit(1);
  return linhas[0] ? mapQuestao(linhas[0]) : null;
}

export async function gerarProximoId(prefixo = "RAD"): Promise<string> {
  const resultado = await db.execute<{ max_seq: number | null }>(sql`
    select max(cast(substring(id from ${prefixo.length + 2}) as integer)) as max_seq
    from questoes
    where id ~ ${`^${prefixo}-[0-9]+$`}
  `);
  const atual = resultado.rows[0]?.max_seq ?? 0;
  return `${prefixo}-${String(atual + 1).padStart(3, "0")}`;
}

export async function criarQuestoes(novas: Omit<NovaQuestao, "id">[]): Promise<Questao[]> {
  await ensureDatabaseSchema();
  const criadas: Questao[] = [];
  for (const nova of novas) {
    const prefixo = nova.area.toLowerCase().includes("radiologia") ? "RAD" : "QST";
    let id = await gerarProximoId(prefixo);
    let tentativas = 0;
    while (tentativas < 5) {
      try {
        const [linha] = await db
          .insert(questoes)
          .values({ ...nova, id })
          .returning();
        criadas.push(mapQuestao(linha));
        break;
      } catch (error) {
        const causa = (error as { cause?: { code?: string; message?: string } })?.cause;
        const mensagem = `${error instanceof Error ? error.message : ""} ${causa?.message ?? ""}`;
        const ehDuplicado =
          causa?.code === "23505" ||
          mensagem.includes("duplicate key") ||
          mensagem.includes("unique");
        if (!ehDuplicado) {
          throw new Error(causa?.message ? `${mensagem.trim()} (${causa.message})` : mensagem.trim());
        }
        tentativas += 1;
        id = await gerarProximoId(prefixo);
        if (tentativas > 1) {
          id = `${prefixo}-${String(Date.now()).slice(-6)}-${tentativas}`;
        }
      }
    }
  }
  return criadas;
}

export async function atualizarQuestao(
  id: string,
  dados: Partial<{
    area: string;
    disciplina: string;
    subtema: string;
    bancaEstilo: string;
    ano: number | null;
    modalidade: string;
    dificuldade: string;
    enunciado: string;
    alternativas: Record<string, string>;
    gabarito: string;
    comentarioCorreta: string;
    comentarioDistratores: Record<string, string>;
    referencia: string;
    statusRevisao: string;
  }>,
): Promise<Questao | null> {
  const [linha] = await db
    .update(questoes)
    .set({ ...dados, atualizadoEm: new Date() })
    .where(eq(questoes.id, id))
    .returning();
  return linha ? mapQuestao(linha) : null;
}

export async function excluirQuestao(id: string): Promise<boolean> {
  const linhas = await db.delete(questoes).where(eq(questoes.id, id)).returning();
  return linhas.length > 0;
}

export async function excluirQuestoes(ids: string[]): Promise<number> {
  if (!ids.length) return 0;
  const linhas = await db.delete(questoes).where(inArray(questoes.id, ids)).returning();
  return linhas.length;
}

export async function atualizarStatusEmLote(ids: string[], status: string): Promise<number> {
  if (!ids.length) return 0;
  const linhas = await db
    .update(questoes)
    .set({ statusRevisao: status, atualizadoEm: new Date() })
    .where(inArray(questoes.id, ids))
    .returning();
  return linhas.length;
}

export async function obterFacetas() {
  await ensureDatabaseSchema();
  const [areas, disciplinas, subtemas, editaisRows] = await Promise.all([
    db.selectDistinct({ valor: questoes.area }).from(questoes).orderBy(asc(questoes.area)),
    db
      .selectDistinct({ valor: questoes.disciplina })
      .from(questoes)
      .orderBy(asc(questoes.disciplina)),
    db
      .selectDistinct({ valor: questoes.subtema })
      .from(questoes)
      .orderBy(asc(questoes.subtema)),
    db
      .select({ id: editais.id, titulo: editais.titulo, banca: editais.banca })
      .from(editais)
      .orderBy(desc(editais.criadoEm)),
  ]);
  return {
    areas: areas.map((item) => item.valor).filter(Boolean),
    disciplinas: disciplinas.map((item) => item.valor).filter(Boolean),
    subtemas: subtemas.map((item) => item.valor).filter(Boolean),
    editais: editaisRows,
  };
}

export async function obterEstatisticas() {
  await ensureDatabaseSchema();
  const [totais, porStatus, porArea, porDificuldade, totalEditais] = await Promise.all([
    db.select({ total: sql<number>`count(*)::int` }).from(questoes),
    db
      .select({ status: questoes.statusRevisao, total: sql<number>`count(*)::int` })
      .from(questoes)
      .groupBy(questoes.statusRevisao),
    db
      .select({ area: questoes.area, total: sql<number>`count(*)::int` })
      .from(questoes)
      .groupBy(questoes.area)
      .orderBy(desc(sql`count(*)`)),
    db
      .select({ dificuldade: questoes.dificuldade, total: sql<number>`count(*)::int` })
      .from(questoes)
      .groupBy(questoes.dificuldade),
    db.select({ total: sql<number>`count(*)::int` }).from(editais),
  ]);

  return {
    total: totais[0]?.total ?? 0,
    totalEditais: totalEditais[0]?.total ?? 0,
    porStatus: Object.fromEntries(porStatus.map((item) => [item.status, item.total])),
    porArea: porArea.map((item) => ({ area: item.area, total: item.total })),
    porDificuldade: Object.fromEntries(
      porDificuldade.map((item) => [item.dificuldade, item.total]),
    ),
  };
}