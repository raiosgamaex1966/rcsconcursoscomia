import type { AiRuntimeOverride, BancaPerfil, Dificuldade, Modalidade } from "@/lib/types";

export type ParametrosGeracao = {
  tema: string;
  contexto?: string;
  materialApoio?: string;
  perfilBanca?: BancaPerfil | null;
  editalId?: string;
  materiaId?: string;
  area: string;
  disciplina: string;
  subtema?: string;
  bancaEstilo: string;
  modalidade: Modalidade;
  dificuldade: Dificuldade;
  quantidade: number;
  alternativas: 4 | 5;
  evitarSubtemas?: string[];
  aiOverride?: AiRuntimeOverride;
};

export function montarSystemPromptDinamico(
  area: string,
  disciplina: string,
  tema: string,
): string {
  const assinatura = `${area} ${disciplina} ${tema}`.toLowerCase();
  const isRadiologia =
    /radiol|raios|raio-x|anvisa|611|7\.394|tomograf|mamograf|contraste|bucky|an[oô]dico|kvp|mas/i.test(
      assinatura,
    );
  const isPortugues = /portugu[eê]s|gram[aá]tica|interpreta[cç][aã]o|crase|reg[eê]ncia|sintaxe|morfologia/i.test(
    assinatura,
  );
  const isLegislacao = /lei|estatuto|org[aâ]nica|constitui|administrativo|sus|8\.080|8\.142|munic[ií]pio|italva|regime/i.test(
    assinatura,
  );
  const isExatas = /matem[aá]tica|racioc[ií]nio|l[oó]gic|estat[ií]stica|porcentagem|probabilidade|geometria|trigonometria|[aá]lgebra/i.test(
    assinatura,
  );
  const isEnfermagem = /enferm|biosseguran|imuniza|vacin|curativo|semiologia|sinais vitais|7\.498|cofen|medicamento|urg[eê]ncia/i.test(
    assinatura,
  );

  let diretrizEspecialidade =
    "Cite conceitos, normas e fundamentos técnicos vigentes aplicáveis à disciplina solicitada, evitando conteúdo revogado ou impreciso.";

  if (isRadiologia) {
    diretrizEspecialidade =
      "Em Radiologia no Brasil, considere a RDC ANVISA nº 611/2022 (que revogou a Portaria SVS/MS nº 453/1998 e a RDC nº 330/2019), as Instruções Normativas correlatas, a CNEN NN 3.01 e a Lei nº 7.394/1985 (Decreto nº 92.790/1986). Nunca invente limites numéricos, artigos ou angulações sem certeza técnica.";
  } else if (isEnfermagem) {
    diretrizEspecialidade =
      "Em Enfermagem no Brasil, observe a Lei nº 7.498/1986, o Código de Ética dos Profissionais de Enfermagem (COFEN), os protocolos vigentes do Ministério da Saúde/ANVISA (PNI, biossegurança, segurança do paciente) e cálculos exatos de medicação.";
  } else if (isPortugues) {
    diretrizEspecialidade =
      "Em Língua Portuguesa, observe rigorosamente a norma-padrão vigente e o Acordo Ortográfico. Quando cobrar interpretação, coesão, reescrita, regência, crase, concordância ou pontuação, inclua o texto/frase-base completo no próprio enunciado para que a questão seja autossuficiente.";
  } else if (isLegislacao) {
    diretrizEspecialidade =
      "Em Legislação, Direito ou Normas Municipais/SUS, baseie-se estritamente na legislação vigente ou no texto normativo fornecido no contexto. NUNCA invente números de artigos, incisos, prazos ou penas específicos de leis municipais não fornecidas no trecho; se um detalhe numérico não estiver no contexto, formule a questão sobre os princípios e regras gerais previstos.";
  } else if (isExatas) {
    diretrizEspecialidade =
      "Em Matemática e Raciocínio Lógico, confira os cálculos passo a passo antes de definir o gabarito, garantindo que apenas uma alternativa seja matematicamente exata e que os distratores representem erros comuns de conta ou lógica.";
  }

  return `Você é um elaborador sênior de questões de concursos públicos brasileiros, especialista na área de "${area}" e disciplina "${disciplina}".

DIRETRIZES OBRIGATÓRIAS:
1. Baseie-se ESTRITAMENTE no tema ou no trecho do edital/PDF fornecido. Não introduza tópicos fora do recorte solicitado.
2. ${diretrizEspecialidade}
3. Produza questões inéditas, no estilo da banca informada, sem copiar questões reais de provas.
4. Crie distratores plausíveis, baseados em erros conceituais comuns em provas, inversões de relação, troca de parâmetros ou exceções normativas. Evite alternativas absurdas ou "todas/nenhuma das anteriores".
5. Explique o fundamento da alternativa correta e comente CADA distrator, indicando por que está errado e qual confusão ele explora.
6. Responda exclusivamente com JSON válido no schema solicitado, sem markdown e sem texto fora da estrutura.
7. Revise antes de responder: gabarito compatível com as alternativas, apenas uma correta, coerência entre comentário e gabarito e ausência de duplicidade.`;
}

export function montarPromptUsuario(params: ParametrosGeracao): string {
  const quantidade = Math.min(Math.max(params.quantidade, 1), 15);
  const modalidade =
    params.modalidade === "certo_errado"
      ? 'Certo/Errado, com exatamente duas alternativas: letra C (texto "Certo") e letra E (texto "Errado"). O gabarito deve ser C ou E.'
      : `Múltipla escolha com exatamente ${params.alternativas} alternativas, letras ${params.alternativas === 5 ? "A, B, C, D e E" : "A, B, C e D"}, apenas uma correta.`;

  const dificuldade =
    params.dificuldade === "facil"
      ? "fácil (cobrança direta de conceito, mas ainda com distratores plausíveis)"
      : params.dificuldade === "dificil"
        ? "difícil (aplicação de conceito, relações entre parâmetros e situações-problema)"
        : "média (compreensão e aplicação de conceitos, com distratores que exigem atenção)";

  const contexto = params.contexto?.trim()
    ? `\nTRECHO DO EDITAL / CONTEÚDO PROGRAMÁTICO (fonte exclusiva):\n"""\n${params.contexto.trim()}\n"""\n`
    : "";

  const materialBlock = params.materialApoio?.trim()
    ? `\nMATERIAL CORRELATO / APOSTILA DO ADMINISTRADOR (use como referência prioritária para o conteúdo):\n"""\n${params.materialApoio.trim().slice(0, 12000)}\n"""\n`
    : "";

  const perfilBancaBlock = params.perfilBanca
    ? `\nPERFIL ANALISADO DA BANCA "${params.perfilBanca.nome}" (imite fielmente este padrão):
- Estilo de enunciado: ${params.perfilBanca.estilo_enunciado || "Padrão de concurso"}
- Padrão de distratores: ${params.perfilBanca.padrao_distratores || "Erros conceituais plausíveis"}
- Observações da banca: ${params.perfilBanca.observacoes || "Seguir estrutura da prova anterior"}\n`
    : "";

  const evitar =
    params.evitarSubtemas && params.evitarSubtemas.length > 0
      ? `\nEVITE REPETIR abordagens ou subtemas já gerados anteriormente neste recorte: ${params.evitarSubtemas.slice(0, 20).join("; ")}.\n`
      : "";

  return `Gere ${quantidade} questão(ões) inédita(s) de concurso.

PARÂMETROS:
- Área: ${params.area}
- Disciplina: ${params.disciplina}
- Tema/recorte: ${params.tema}
- Subtema preferencial: ${params.subtema?.trim() || "defina um subtema específico dentro do tema"}
- Banca/estilo: ${params.bancaEstilo || "Concurso público"}
- Modalidade: ${modalidade}
- Dificuldade: ${dificuldade}
${contexto}${materialBlock}${perfilBancaBlock}${evitar}
FORMATO DE SAÍDA (JSON estrito):
{
  "questoes": [
    {
      "subtema": "string específica",
      "enunciado": "enunciado completo, com contexto quando pertinente",
      "alternativas": [{ "letra": "A", "texto": "..." }],
      "gabarito": "letra da alternativa correta",
      "comentario_correta": "explicação detalhada do fundamento conceitual, técnico ou normativo",
      "comentario_distratores": [{ "letra": "A", "comentario": "por que está incorreta e qual erro/confusão explora" }],
      "dificuldade": "facil | media | dificil",
      "referencia": "norma/referência pertinente ou string vazia"
    }
  ]
}

REQUISITOS DE VALIDAÇÃO:
- "comentario_distratores" deve conter uma entrada para cada alternativa diferente do gabarito.
- Em múltipla escolha, use somente as letras previstas e não repita letras.
- Em Certo/Errado, use somente C e E.
- Não inclua o gabarito no enunciado e não use "todas as alternativas" ou "nenhuma das alternativas".
- Retorne somente o objeto JSON, sem cercas de código.`;
}

export const GEMINI_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    questoes: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          subtema: { type: "STRING" },
          enunciado: { type: "STRING" },
          alternativas: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                letra: { type: "STRING" },
                texto: { type: "STRING" },
              },
              required: ["letra", "texto"],
              propertyOrdering: ["letra", "texto"],
            },
          },
          gabarito: { type: "STRING" },
          comentario_correta: { type: "STRING" },
          comentario_distratores: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                letra: { type: "STRING" },
                comentario: { type: "STRING" },
              },
              required: ["letra", "comentario"],
              propertyOrdering: ["letra", "comentario"],
            },
          },
          dificuldade: { type: "STRING" },
          referencia: { type: "STRING" },
        },
        required: [
          "subtema",
          "enunciado",
          "alternativas",
          "gabarito",
          "comentario_correta",
          "comentario_distratores",
          "dificuldade",
          "referencia",
        ],
        propertyOrdering: [
          "subtema",
          "enunciado",
          "alternativas",
          "gabarito",
          "comentario_correta",
          "comentario_distratores",
          "dificuldade",
          "referencia",
        ],
      },
    },
  },
  required: ["questoes"],
};

export const EDITAL_PARSE_SYSTEM_PROMPT = `Você é um especialista em análise e verticalização de editais de concursos públicos brasileiros.
Sua tarefa é ler o texto extraído de um Edital de Concurso Público e estruturar TODAS as matérias/disciplinas cobradas, separando claramente por Cargo (ou "Geral / Todos os Cargos" quando for comum), Área (ex.: "Conhecimentos Básicos", "Conhecimentos Gerais", "Conhecimentos Específicos"), Disciplina (ex.: "Língua Portuguesa", "Matemática", "Informática", "Legislação Municipal", "SUS", "Radiologia") e a lista de Tópicos do conteúdo programático.

REGRAS:
1. Ignore regras burocráticas (inscrições, taxas, cronograma, recursos, isenção) e foque no conteúdo programático / disciplinas da prova.
2. Se o edital tiver vários cargos, mantenha as disciplinas comuns sob "Geral / Comum" (ou no cargo específico quando claramente separado) e as específicas sob o nome do respectivo cargo.
3. Extraia cada tópico de forma limpa, sem quebras de linha quebradas.
4. Estime "peso_prova" (quantidade típica de questões na prova, padrão 10 se não informado explicitamente no texto).
5. Retorne apenas JSON válido no schema definido.`;

export function montarPromptParseEdital(
  textoEdital: string,
  nomeArquivo: string,
  cargoAlvo?: string,
): string {
  const recorte = textoEdital.slice(0, 65000);
  const filtroCargo = cargoAlvo?.trim()
    ? `\nFOCO EXCLUSIVO NO CARGO: "${cargoAlvo.trim()}"
Extraia SOMENTE:
1) As disciplinas comuns/básicas aplicáveis a este cargo (use cargo: "${cargoAlvo.trim()} (Comum)" ou "Geral / Comum").
2) As disciplinas específicas do cargo "${cargoAlvo.trim()}".
IGNORE completamente as matérias específicas de outros cargos que não sejam "${cargoAlvo.trim()}".\n`
    : "";

  return `Analise o texto do edital "${nomeArquivo}" abaixo e extraia sua estrutura verticalizada por Área, Cargo, Disciplina e Tópicos.
${filtroCargo}
TEXTO DO EDITAL:
"""
${recorte}
"""

FORMATO DE SAÍDA (JSON estrito):
{
  "titulo": "Nome resumido do concurso (ex.: Edital Prefeitura de Italva 2026)",
  "orgao": "Órgão/Prefeitura/Instituição",
  "banca": "Banca organizadora se identificada, ou string vazia",
  "ano": 2026,
  "materias": [
    {
      "cargo": "Nome do cargo ou 'Geral / Todos os Cargos'",
      "area": "Conhecimentos Básicos | Conhecimentos Gerais | Conhecimentos Específicos | Legislação",
      "disciplina": "Nome da matéria (ex.: Língua Portuguesa)",
      "topicos": ["Tópico 1", "Tópico 2"],
      "peso_prova": 10
    }
  ]
}`;
}

export const GEMINI_EDITAL_SCHEMA = {
  type: "OBJECT",
  properties: {
    titulo: { type: "STRING" },
    orgao: { type: "STRING" },
    banca: { type: "STRING" },
    ano: { type: "INTEGER" },
    materias: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          cargo: { type: "STRING" },
          area: { type: "STRING" },
          disciplina: { type: "STRING" },
          topicos: { type: "ARRAY", items: { type: "STRING" } },
          peso_prova: { type: "INTEGER" },
        },
        required: ["cargo", "area", "disciplina", "topicos", "peso_prova"],
        propertyOrdering: ["cargo", "area", "disciplina", "topicos", "peso_prova"],
      },
    },
  },
  required: ["titulo", "orgao", "banca", "ano", "materias"],
};

export const BANCA_PARSE_SYSTEM_PROMPT = `Você é um especialista em análise psicométrica e estilística de bancas de concursos públicos brasileiros.
Ao receber o texto de uma ou mais provas anteriores de uma banca organizadora, analise como as questões são formuladas e retorne um Perfil Técnico da Banca em JSON estrito:
- nome: nome da banca identificável (ex.: "Instituto Ação", "IBFC", "Cebraspe", "FGV")
- modalidade_padrao: "certo_errado" (se itens de julgamento C/E) ou "multipla_escolha"
- qtd_alternativas: 4 (A-D) ou 5 (A-E)
- estilo_enunciado: como a banca escreve (tamanho médio, uso de casos práticos, literalidade da lei, comandos como "Assinale a incorreta/exceto")
- padrao_distratores: como constrói as alternativas erradas (troca de termos, inversão de causa/efeito, exceções, mistura de conceitos)
- nivel_dificuldade: "facil", "media" ou "dificil"
- observacoes: dicas práticas para imitar fielmente a organização desta banca.`;

export function montarPromptParseBanca(
  textoProva: string,
  nomeArquivo: string,
  nomeBancaOpcional?: string,
): string {
  const recorte = textoProva.slice(0, 50000);
  return `Analise o padrão das questões na prova anterior "${nomeArquivo}"${nomeBancaOpcional ? ` (Banca informada: ${nomeBancaOpcional})` : ""}.

TEXTO DA PROVA ANTERIOR:
"""
${recorte}
"""

Retorne apenas JSON válido no schema solicitado.`;
}

export const GEMINI_BANCA_SCHEMA = {
  type: "OBJECT",
  properties: {
    nome: { type: "STRING" },
    modalidade_padrao: { type: "STRING" },
    qtd_alternativas: { type: "INTEGER" },
    estilo_enunciado: { type: "STRING" },
    padrao_distratores: { type: "STRING" },
    nivel_dificuldade: { type: "STRING" },
    observacoes: { type: "STRING" },
  },
  required: [
    "nome",
    "modalidade_padrao",
    "qtd_alternativas",
    "estilo_enunciado",
    "padrao_distratores",
    "nivel_dificuldade",
    "observacoes",
  ],
};
