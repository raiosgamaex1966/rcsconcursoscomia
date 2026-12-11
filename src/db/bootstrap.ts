import { sql } from "drizzle-orm";
import { db } from "@/db";

let readyPromise: Promise<void> | null = null;

/**
 * Garante que todas as tabelas e colunas existam no PostgreSQL sem exigir passo manual de migração.
 */
export function ensureDatabaseSchema(): Promise<void> {
  if (!readyPromise) {
    readyPromise = (async () => {
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS bancas_perfil (
          id TEXT PRIMARY KEY,
          nome TEXT NOT NULL,
          modalidade_padrao TEXT NOT NULL DEFAULT 'multipla_escolha',
          qtd_alternativas INTEGER NOT NULL DEFAULT 4,
          estilo_enunciado TEXT NOT NULL DEFAULT '',
          padrao_distratores TEXT NOT NULL DEFAULT '',
          nivel_dificuldade TEXT NOT NULL DEFAULT 'media',
          observacoes TEXT NOT NULL DEFAULT '',
          criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS editais (
          id TEXT PRIMARY KEY,
          titulo TEXT NOT NULL,
          orgao TEXT NOT NULL DEFAULT '',
          banca TEXT NOT NULL DEFAULT '',
          ano INTEGER NOT NULL DEFAULT 2026,
          nome_arquivo TEXT NOT NULL DEFAULT '',
          criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS editais_ano_idx ON editais (ano);`);

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS edital_materias (
          id TEXT PRIMARY KEY,
          edital_id TEXT NOT NULL REFERENCES editais(id) ON DELETE CASCADE,
          cargo TEXT NOT NULL DEFAULT 'Geral / Todos os Cargos',
          area TEXT NOT NULL,
          disciplina TEXT NOT NULL,
          topicos JSONB NOT NULL DEFAULT '[]'::jsonb,
          conteudo_programatico TEXT NOT NULL DEFAULT '',
          peso_prova INTEGER NOT NULL DEFAULT 10,
          ordem INTEGER NOT NULL DEFAULT 0,
          criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS edital_materias_edital_idx ON edital_materias (edital_id);`);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS edital_materias_cargo_idx ON edital_materias (cargo);`);
      await db.execute(sql`ALTER TABLE edital_materias ADD COLUMN IF NOT EXISTS material_apoio TEXT NOT NULL DEFAULT '';`);

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS questoes (
          id TEXT PRIMARY KEY,
          edital_id TEXT REFERENCES editais(id) ON DELETE SET NULL,
          materia_id TEXT REFERENCES edital_materias(id) ON DELETE SET NULL,
          area TEXT NOT NULL,
          disciplina TEXT NOT NULL,
          subtema TEXT NOT NULL DEFAULT '',
          banca_estilo TEXT NOT NULL DEFAULT '',
          ano INTEGER,
          modalidade TEXT NOT NULL DEFAULT 'multipla_escolha',
          dificuldade TEXT NOT NULL DEFAULT 'media',
          enunciado TEXT NOT NULL,
          alternativas JSONB NOT NULL,
          gabarito TEXT NOT NULL,
          comentario_correta TEXT NOT NULL DEFAULT '',
          comentario_distratores JSONB NOT NULL DEFAULT '{}'::jsonb,
          referencia TEXT NOT NULL DEFAULT '',
          status_revisao TEXT NOT NULL DEFAULT 'pendente',
          origem TEXT NOT NULL DEFAULT 'ia',
          lote_origem TEXT NOT NULL DEFAULT '',
          criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await db.execute(sql`ALTER TABLE questoes ADD COLUMN IF NOT EXISTS edital_id TEXT REFERENCES editais(id) ON DELETE SET NULL;`);
      await db.execute(sql`ALTER TABLE questoes ADD COLUMN IF NOT EXISTS materia_id TEXT REFERENCES edital_materias(id) ON DELETE SET NULL;`);
      await db.execute(sql`ALTER TABLE questoes ADD COLUMN IF NOT EXISTS lote_origem TEXT NOT NULL DEFAULT '';`);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS questoes_edital_idx ON questoes (edital_id);`);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS questoes_materia_idx ON questoes (materia_id);`);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS questoes_area_idx ON questoes (area);`);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS questoes_disciplina_idx ON questoes (disciplina);`);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS questoes_status_idx ON questoes (status_revisao);`);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS questoes_subtema_idx ON questoes (subtema);`);

      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS lotes_geracao (
          id SERIAL PRIMARY KEY,
          codigo_lote TEXT NOT NULL,
          edital_id TEXT,
          provedor_ia TEXT NOT NULL,
          modelo_ia TEXT NOT NULL,
          area TEXT NOT NULL,
          disciplina TEXT NOT NULL,
          banca_estilo TEXT NOT NULL,
          modalidade TEXT NOT NULL,
          quantidade_gerada INTEGER NOT NULL,
          resumo_entrada TEXT NOT NULL,
          criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
    })().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}
