# QuestIA — Gerador e Banco de Questões Comentadas

Aplicação Next.js (App Router) para gerar questões de concurso com IA a partir de um tema livre ou de PDFs de edital, revisar os itens e manter um banco persistente em PostgreSQL.

## Funcionalidades

- **Geração**: tema livre, upload de PDF com extração de texto, divisão do conteúdo em trechos e geração em lotes de até 10 questões por chamada.
- **Parâmetros**: área, disciplina, subtema, banca/estilo, modalidade (múltipla escolha ou Certo/Errado), dificuldade, quantidade e número de alternativas.
- **Curadoria**: gabarito, comentário da correta e análise de cada distrator; edição inline e status `pendente`, `aprovada`, `revisar` ou `descartada`.
- **Banco**: busca por palavra-chave, filtros por área, disciplina, subtema, status, gabarito, modalidade e dificuldade; paginação, ações em lote e exclusão.
- **Treino**: resolução interativa com gabarito/comentários ocultos até a resposta e placar final.
- **Exportação**: JSON, Markdown e CSV (separador `;` e BOM UTF-8 para planilhas), do banco filtrado ou das questões selecionadas.
- **Seed**: 12 questões de Radiologia/Raios-X inseridas automaticamente quando o banco está vazio.

## Stack

- Next.js 16 + React 19 + Tailwind CSS 4
- PostgreSQL + Drizzle ORM
- `unpdf` para leitura de PDFs
- Gemini (`gemini-2.5-flash` por padrão) ou OpenAI (`gpt-4o-mini` por padrão) via `fetch`, com saída JSON estruturada e validação de schema

## Configuração

1. Copie `.env.example` para `.env` (ou edite o `.env` existente) e configure:
   - `DATABASE_URL`
   - `GEMINI_API_KEY` **ou** `OPENAI_API_KEY`
   - opcionalmente `AI_PROVIDER`, `GEMINI_MODEL` e `OPENAI_MODEL`
2. Aplique o schema:

```bash
npx drizzle-kit push
```

3. Rode o ambiente de desenvolvimento:

```bash
npm run dev
```

Sem chave de IA, o banco de exemplos e o modo treino continuam funcionando; a geração retorna uma mensagem orientando a configuração da chave.

## Estrutura

```text
src/
  app/
    page.tsx                 # dashboard com estatísticas e seed automático
    gerar/page.tsx           # painel de geração (tema + PDF + lotes)
    banco/page.tsx           # gerenciador com filtros, edição e exportação
    treino/page.tsx          # modo de resolução interativa
    api/
      gerar/route.ts         # geração com IA + persistência
      pdf/route.ts           # extração de texto de PDF
      questoes/              # CRUD, filtros e ações em lote
      export/route.ts        # JSON, Markdown e CSV
      seed/route.ts          # restaura exemplos
  components/                # shell, cards de questão, badges, seed
  db/                        # schema e conexão Drizzle
  lib/
    ai.ts                    # provedores, prompt, parse e validação
    prompts.ts               # diretrizes e schema estruturado da IA
    questoes.ts              # consultas, filtros e estatísticas
    exporters.ts             # JSON/MD/CSV
    seed.ts                  # questões de Radiologia
    texto.ts                 # divisão de PDF em trechos
```

## Diretrizes aplicadas ao prompt da IA

- Aderência estrita ao tema ou ao trecho do PDF.
- Precisão técnica e normativa vigente (RDC ANVISA nº 611/2022 e Lei nº 7.394/1985 quando pertinentes).
- Distratores plausíveis com erros conceituais comuns, inversões de relação ou troca de parâmetros.
- Comentário da correta e de cada distrator.
- Resposta exclusivamente em JSON no schema definido, sem texto solto.

## API principal

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/gerar` | Gera e salva um lote de questões |
| POST | `/api/pdf` | Extrai texto de um PDF (`multipart/form-data`, campo `arquivo`) |
| GET | `/api/questoes` | Lista com filtros, paginação e facetas |
| PATCH/DELETE | `/api/questoes/:id` | Edita ou exclui uma questão |
| POST | `/api/questoes/lote` | Altera status ou exclui em lote |
| GET | `/api/export?formato=json\|md\|csv` | Exporta o banco filtrado ou `ids` selecionados |
| POST | `/api/seed` | Restaura os exemplos de Radiologia |