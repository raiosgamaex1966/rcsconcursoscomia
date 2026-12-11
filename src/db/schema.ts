import { index, integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export type Alternativas = Record<string, string>;
export type ComentarioDistratores = Record<string, string>;

export const bancasPerfil = pgTable("bancas_perfil", {
  id: text("id").primaryKey(),
  nome: text("nome").notNull(),
  modalidadePadrao: text("modalidade_padrao").notNull().default("multipla_escolha"),
  qtdAlternativas: integer("qtd_alternativas").notNull().default(4),
  estiloEnunciado: text("estilo_enunciado").notNull().default(""),
  padraoDistratores: text("padrao_distratores").notNull().default(""),
  nivelDificuldade: text("nivel_dificuldade").notNull().default("media"),
  observacoes: text("observacoes").notNull().default(""),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});

export const editais = pgTable(
  "editais",
  {
    id: text("id").primaryKey(),
    titulo: text("titulo").notNull(),
    orgao: text("orgao").notNull().default(""),
    banca: text("banca").notNull().default(""),
    ano: integer("ano").notNull().default(2026),
    nomeArquivo: text("nome_arquivo").notNull().default(""),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("editais_ano_idx").on(table.ano)],
);

export const editalMaterias = pgTable(
  "edital_materias",
  {
    id: text("id").primaryKey(),
    editalId: text("edital_id")
      .notNull()
      .references(() => editais.id, { onDelete: "cascade" }),
    cargo: text("cargo").notNull().default("Geral / Todos os Cargos"),
    area: text("area").notNull(),
    disciplina: text("disciplina").notNull(),
    topicos: jsonb("topicos").$type<string[]>().notNull().default([]),
    conteudoProgramatico: text("conteudo_programatico").notNull().default(""),
    materialApoio: text("material_apoio").notNull().default(""),
    pesoProva: integer("peso_prova").notNull().default(10),
    ordem: integer("ordem").notNull().default(0),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("edital_materias_edital_idx").on(table.editalId),
    index("edital_materias_cargo_idx").on(table.cargo),
  ],
);

export const questoes = pgTable(
  "questoes",
  {
    id: text("id").primaryKey(),
    editalId: text("edital_id").references(() => editais.id, { onDelete: "set null" }),
    materiaId: text("materia_id").references(() => editalMaterias.id, { onDelete: "set null" }),
    area: text("area").notNull(),
    disciplina: text("disciplina").notNull(),
    subtema: text("subtema").notNull().default(""),
    bancaEstilo: text("banca_estilo").notNull().default(""),
    ano: integer("ano"),
    modalidade: text("modalidade").notNull().default("multipla_escolha"),
    dificuldade: text("dificuldade").notNull().default("media"),
    enunciado: text("enunciado").notNull(),
    alternativas: jsonb("alternativas").$type<Alternativas>().notNull(),
    gabarito: text("gabarito").notNull(),
    comentarioCorreta: text("comentario_correta").notNull().default(""),
    comentarioDistratores: jsonb("comentario_distratores")
      .$type<ComentarioDistratores>()
      .notNull()
      .default({}),
    referencia: text("referencia").notNull().default(""),
    statusRevisao: text("status_revisao").notNull().default("pendente"),
    origem: text("origem").notNull().default("ia"),
    loteOrigem: text("lote_origem").notNull().default(""),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    atualizadoEm: timestamp("atualizado_em", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("questoes_edital_idx").on(table.editalId),
    index("questoes_materia_idx").on(table.materiaId),
    index("questoes_area_idx").on(table.area),
    index("questoes_disciplina_idx").on(table.disciplina),
    index("questoes_status_idx").on(table.statusRevisao),
    index("questoes_subtema_idx").on(table.subtema),
  ],
);

export const lotesGeracao = pgTable("lotes_geracao", {
  id: serial("id").primaryKey(),
  codigoLote: text("codigo_lote").notNull(),
  editalId: text("edital_id"),
  provedorIa: text("provedor_ia").notNull(),
  modeloIa: text("modelo_ia").notNull(),
  area: text("area").notNull(),
  disciplina: text("disciplina").notNull(),
  bancaEstilo: text("banca_estilo").notNull(),
  modalidade: text("modalidade").notNull(),
  quantidadeGerada: integer("quantidade_gerada").notNull(),
  resumoEntrada: text("resumo_entrada").notNull(),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});

export type BancaPerfilRow = typeof bancasPerfil.$inferSelect;
export type NovaBancaPerfilRow = typeof bancasPerfil.$inferInsert;
export type EditalRow = typeof editais.$inferSelect;
export type NovaEditalRow = typeof editais.$inferInsert;
export type EditalMateriaRow = typeof editalMaterias.$inferSelect;
export type NovaEditalMateriaRow = typeof editalMaterias.$inferInsert;
export type QuestaoRow = typeof questoes.$inferSelect;
export type NovaQuestaoRow = typeof questoes.$inferInsert;
export type LoteGeracaoRow = typeof lotesGeracao.$inferSelect;
