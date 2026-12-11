import type { Questao } from "@/lib/types";
import { formatarData, labelDificuldade, labelModalidade, labelStatus } from "@/lib/types";

function paraExportacao(questao: Questao) {
  return {
    id: questao.id,
    area: questao.area,
    disciplina: questao.disciplina,
    subtema: questao.subtema,
    banca_estilo: questao.banca_estilo,
    ano: questao.ano,
    modalidade: questao.modalidade,
    dificuldade: questao.dificuldade,
    enunciado: questao.enunciado,
    alternativas: questao.alternativas,
    gabarito: questao.gabarito,
    comentario_correta: questao.comentario_correta,
    comentario_distratores: questao.comentario_distratores,
    referencia: questao.referencia,
    status_revisao: questao.status_revisao,
    criado_em: questao.criado_em,
  };
}

export function exportarJson(questoes: Questao[]): string {
  return JSON.stringify(questoes.map(paraExportacao), null, 2);
}

export function exportarMarkdown(questoes: Questao[]): string {
  const linhas: string[] = [
    "# Banco de Questões Comentadas",
    "",
    `Exportado em ${formatarData(new Date())} · ${questoes.length} questão(ões)`,
    "",
  ];

  for (const questao of questoes) {
    linhas.push(`## ${questao.id} — ${questao.subtema || questao.disciplina}`, "");
    linhas.push(
      `**Área:** ${questao.area} · **Disciplina:** ${questao.disciplina} · **Banca/estilo:** ${questao.banca_estilo || "—"}`,
    );
    linhas.push(
      `**Ano:** ${questao.ano ?? "—"} · **Modalidade:** ${labelModalidade(questao.modalidade)} · **Dificuldade:** ${labelDificuldade(questao.dificuldade)}`,
    );
    linhas.push(
      `**Status:** ${labelStatus(questao.status_revisao)} · **Criada em:** ${formatarData(questao.criado_em)}`,
      "",
    );
    linhas.push("### Enunciado", "", questao.enunciado, "");
    linhas.push("### Alternativas", "");
    for (const [letra, texto] of Object.entries(questao.alternativas)) {
      linhas.push(`- **${letra})** ${texto}`);
    }
    linhas.push("", `**Gabarito:** ${questao.gabarito}`, "");
    linhas.push("### Comentário da alternativa correta", "", questao.comentario_correta || "—", "");
    linhas.push("### Análise dos distratores", "");
    const distratores = Object.entries(questao.comentario_distratores);
    if (!distratores.length) {
      linhas.push("—");
    } else {
      for (const [letra, comentario] of distratores) {
        linhas.push(`- **${letra}:** ${comentario}`);
      }
    }
    linhas.push("");
    if (questao.referencia) {
      linhas.push(`**Referência:** ${questao.referencia}`, "");
    }
    linhas.push("---", "");
  }

  return linhas.join("\n");
}

function campoCsv(valor: unknown): string {
  const texto = String(valor ?? "").replace(/\r?\n/g, " ").trim();
  return `"${texto.replace(/"/g, '""')}"`;
}

export function exportarCsv(questoes: Questao[]): string {
  const cabecalho = [
    "id",
    "area",
    "disciplina",
    "subtema",
    "banca_estilo",
    "ano",
    "modalidade",
    "dificuldade",
    "enunciado",
    "alternativa_A",
    "alternativa_B",
    "alternativa_C",
    "alternativa_D",
    "alternativa_E",
    "gabarito",
    "comentario_correta",
    "comentario_distratores",
    "referencia",
    "status_revisao",
    "criado_em",
  ];

  const linhas = [cabecalho.map(campoCsv).join(";")];

  for (const questao of questoes) {
    const distratores = Object.entries(questao.comentario_distratores)
      .map(([letra, comentario]) => `${letra}: ${comentario}`)
      .join(" | ");
    linhas.push(
      [
        questao.id,
        questao.area,
        questao.disciplina,
        questao.subtema,
        questao.banca_estilo,
        questao.ano ?? "",
        questao.modalidade,
        questao.dificuldade,
        questao.enunciado,
        questao.alternativas.A ?? "",
        questao.alternativas.B ?? "",
        questao.alternativas.C ?? "",
        questao.alternativas.D ?? "",
        questao.alternativas.E ?? "",
        questao.gabarito,
        questao.comentario_correta,
        distratores,
        questao.referencia,
        questao.status_revisao,
        questao.criado_em,
      ]
        .map(campoCsv)
        .join(";"),
    );
  }

  return `\uFEFF${linhas.join("\r\n")}`;
}