import type { AiRuntimeOverride, BancaPerfil, Dificuldade, Modalidade } from "@/lib/types";
import {
  BANCA_PARSE_SYSTEM_PROMPT,
  EDITAL_PARSE_SYSTEM_PROMPT,
  GEMINI_BANCA_SCHEMA,
  GEMINI_EDITAL_SCHEMA,
  GEMINI_RESPONSE_SCHEMA,
  montarPromptParseBanca,
  montarPromptParseEdital,
  montarPromptUsuario,
  montarSystemPromptDinamico,
  type ParametrosGeracao,
} from "@/lib/prompts";

export type QuestaoGerada = {
  editalId?: string | null;
  materiaId?: string | null;
  area: string;
  disciplina: string;
  subtema: string;
  bancaEstilo: string;
  ano: number;
  modalidade: Modalidade;
  dificuldade: Dificuldade;
  enunciado: string;
  alternativas: Record<string, string>;
  gabarito: string;
  comentarioCorreta: string;
  comentarioDistratores: Record<string, string>;
  referencia: string;
  statusRevisao: string;
  origem: string;
  loteOrigem: string;
};

export type EditalExtraidoIA = {
  titulo: string;
  orgao: string;
  banca: string;
  ano: number;
  materias: Array<{
    cargo: string;
    area: string;
    disciplina: string;
    topicos: string[];
    conteudoProgramatico: string;
    pesoProva: number;
  }>;
};

export class ErroGeracao extends Error {
  status: number;

  constructor(mensagem: string, status = 500) {
    super(mensagem);
    this.name = "ErroGeracao";
    this.status = status;
  }
}

type AlternativaBruta = { letra?: unknown; texto?: unknown };
type ComentarioBruto = { letra?: unknown; comentario?: unknown };
type QuestaoBruta = {
  subtema?: unknown;
  enunciado?: unknown;
  alternativas?: unknown;
  gabarito?: unknown;
  comentario_correta?: unknown;
  comentario_distratores?: unknown;
  dificuldade?: unknown;
  referencia?: unknown;
};

function texto(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function limparJson(conteudo: string): string {
  const semCercas = conteudo
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const inicio = semCercas.indexOf("{");
  const fim = semCercas.lastIndexOf("}");
  if (inicio >= 0 && fim > inicio) {
    return semCercas.slice(inicio, fim + 1);
  }
  return semCercas;
}

function normalizarDificuldade(value: string, fallback: Dificuldade): Dificuldade {
  const normalizado = value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (["facil", "easy"].includes(normalizado)) return "facil";
  if (["dificil", "hard"].includes(normalizado)) return "dificil";
  if (["media", "medio", "medium", "intermediaria"].includes(normalizado)) return "media";
  return fallback;
}

function normalizarQuestoes(
  brutas: QuestaoBruta[],
  params: ParametrosGeracao,
  loteCodigo: string,
): { questoes: QuestaoGerada[]; avisos: string[] } {
  const avisos: string[] = [];
  const questoes: QuestaoGerada[] = [];
  const ano = new Date().getFullYear();

  brutas.forEach((bruta, indice) => {
    const enunciado = texto(bruta.enunciado);
    if (enunciado.length < 12) {
      avisos.push(`Questão ${indice + 1} descartada: enunciado ausente ou curto demais.`);
      return;
    }

    const alternativas: Record<string, string> = {};
    if (Array.isArray(bruta.alternativas)) {
      for (const item of bruta.alternativas as AlternativaBruta[]) {
        const letra = texto(item?.letra).toUpperCase().slice(0, 1);
        const conteudo = texto(item?.texto);
        if (letra && conteudo && !alternativas[letra]) {
          alternativas[letra] = conteudo;
        }
      }
    } else if (bruta.alternativas && typeof bruta.alternativas === "object") {
      for (const [k, v] of Object.entries(bruta.alternativas as Record<string, unknown>)) {
        const letra = k.trim().toUpperCase().slice(0, 1);
        const conteudo = texto(v);
        if (letra && conteudo && !alternativas[letra]) {
          alternativas[letra] = conteudo;
        }
      }
    }

    const gabarito = texto(bruta.gabarito).toUpperCase().slice(0, 1);

    if (params.modalidade === "certo_errado") {
      alternativas.C = alternativas.C || "Certo";
      alternativas.E = alternativas.E || "Errado";
      for (const letra of Object.keys(alternativas)) {
        if (letra !== "C" && letra !== "E") delete alternativas[letra];
      }
      if (!["C", "E"].includes(gabarito)) {
        avisos.push(`Questão ${indice + 1} descartada: gabarito inválido para Certo/Errado.`);
        return;
      }
    } else {
      const permitidas =
        params.alternativas === 5 ? ["A", "B", "C", "D", "E"] : ["A", "B", "C", "D"];
      for (const letra of Object.keys(alternativas)) {
        if (!permitidas.includes(letra)) delete alternativas[letra];
      }
      if (Object.keys(alternativas).length < 4) {
        avisos.push(`Questão ${indice + 1} descartada: alternativas insuficientes.`);
        return;
      }
    }

    if (!gabarito || !alternativas[gabarito]) {
      avisos.push(`Questão ${indice + 1} descartada: gabarito não corresponde às alternativas.`);
      return;
    }

    const comentarios: Record<string, string> = {};
    if (Array.isArray(bruta.comentario_distratores)) {
      for (const item of bruta.comentario_distratores as ComentarioBruto[]) {
        const letra = texto(item?.letra).toUpperCase().slice(0, 1);
        const comentario = texto(item?.comentario);
        if (letra && comentario) comentarios[letra] = comentario;
      }
    } else if (bruta.comentario_distratores && typeof bruta.comentario_distratores === "object") {
      for (const [k, v] of Object.entries(
        bruta.comentario_distratores as Record<string, unknown>,
      )) {
        const letra = k.trim().toUpperCase().slice(0, 1);
        const comentario = texto(v);
        if (letra && comentario) comentarios[letra] = comentario;
      }
    }

    for (const letra of Object.keys(alternativas)) {
      if (letra !== gabarito && !comentarios[letra]) {
        comentarios[letra] = "Comentário do distrator não gerado pela IA; revisar antes de aprovar.";
        avisos.push(`Questão ${indice + 1}: distrator ${letra} sem comentário; marcado para revisão.`);
      }
      if (letra === gabarito) delete comentarios[letra];
    }

    questoes.push({
      editalId: params.editalId ?? null,
      materiaId: params.materiaId ?? null,
      area: params.area,
      disciplina: params.disciplina,
      subtema: texto(bruta.subtema) || params.subtema?.trim() || params.tema.slice(0, 120),
      bancaEstilo: params.bancaEstilo,
      ano,
      modalidade: params.modalidade,
      dificuldade: normalizarDificuldade(texto(bruta.dificuldade), params.dificuldade),
      enunciado,
      alternativas,
      gabarito,
      comentarioCorreta: texto(bruta.comentario_correta),
      comentarioDistratores: comentarios,
      referencia: texto(bruta.referencia),
      statusRevisao: "pendente",
      origem: params.editalId ? "edital" : params.contexto?.trim() ? "pdf" : "ia",
      loteOrigem: loteCodigo,
    });
  });

  return { questoes, avisos };
}

type ProvedorNome = "gemini" | "openai" | "openrouter" | "groq" | "deepinfra";
type ProvedorResolvido = {
  provedor: ProvedorNome;
  apiKey: string;
  modelo: string;
};

function resolverCandidatos(override?: AiRuntimeOverride): ProvedorResolvido[] {
  const pref = (override?.provider && override.provider !== "auto"
    ? override.provider
    : process.env.AI_PROVIDER || ""
  ).toLowerCase();
  const overrideKey = override?.apiKey?.trim() || "";
  const overrideModel = override?.model?.trim() || "";

  if (overrideKey && (!pref || pref === "auto")) {
    if (overrideKey.startsWith("AIza")) {
      return [
        {
          provedor: "gemini",
          apiKey: overrideKey,
          modelo: overrideModel || process.env.GEMINI_MODEL || "gemini-2.5-flash",
        },
      ];
    }
    if (overrideKey.startsWith("sk-or-")) {
      return [
        {
          provedor: "openrouter",
          apiKey: overrideKey,
          modelo: overrideModel || process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash",
        },
      ];
    }
    if (overrideKey.startsWith("gsk_")) {
      return [
        {
          provedor: "groq",
          apiKey: overrideKey,
          modelo: overrideModel || process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        },
      ];
    }
    return [
      {
        provedor: "openai",
        apiKey: overrideKey,
        modelo: overrideModel || process.env.OPENAI_MODEL || "gpt-4o-mini",
      },
    ];
  }

  const mapaEnv: Record<ProvedorNome, { key: string; modelo: string }> = {
    openai: {
      key: overrideKey || process.env.OPENAI_API_KEY?.trim() || "",
      modelo: overrideModel || process.env.OPENAI_MODEL || "gpt-4o-mini",
    },
    openrouter: {
      key: overrideKey || process.env.OPENROUTER_API_KEY?.trim() || "",
      modelo: overrideModel || process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash",
    },
    groq: {
      key: overrideKey || process.env.GROQ_API_KEY?.trim() || "",
      modelo: overrideModel || process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    },
    deepinfra: {
      key: overrideKey || process.env.DEEPINFRA_API_KEY?.trim() || "",
      modelo: overrideModel || process.env.DEEPINFRA_MODEL || "meta-llama/Llama-3.3-70B-Instruct",
    },
    gemini: {
      key:
        overrideKey ||
        process.env.GEMINI_API_KEY?.trim() ||
        process.env.GOOGLE_API_KEY?.trim() ||
        "",
      modelo: overrideModel || process.env.GEMINI_MODEL || "gemini-2.5-flash",
    },
  };

  if (pref && pref !== "auto" && pref in mapaEnv) {
    const nome = pref as ProvedorNome;
    const item = mapaEnv[nome];
    if (!item.key) {
      throw new ErroGeracao(`Chave para ${nome.toUpperCase()} não configurada.`, 412);
    }
    return [{ provedor: nome, apiKey: item.key, modelo: item.modelo }];
  }

  const ordem: ProvedorNome[] = ["openai", "openrouter", "groq", "deepinfra", "gemini"];
  const candidatos = ordem
    .filter((nome) => Boolean(mapaEnv[nome].key))
    .map((nome) => ({
      provedor: nome,
      apiKey: mapaEnv[nome].key,
      modelo: mapaEnv[nome].modelo,
    }));

  if (!candidatos.length) {
    throw new ErroGeracao(
      "Nenhuma chave de IA configurada. Defina OPENAI_API_KEY, OPENROUTER_API_KEY, GROQ_API_KEY, DEEPINFRA_API_KEY ou GEMINI_API_KEY no .env ou no botão 'Configurar IA'.",
      412,
    );
  }

  return candidatos;
}

async function chamarGemini(
  apiKey: string,
  modelo: string,
  systemPrompt: string,
  userPrompt: string,
  responseSchema?: unknown,
): Promise<string> {
  const generationConfig: Record<string, unknown> = {
    temperature: 0.4,
    responseMimeType: "application/json",
  };
  if (responseSchema) {
    generationConfig.responseSchema = responseSchema;
  }

  const resposta = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig,
      }),
      signal: AbortSignal.timeout(120_000),
    },
  );

  if (!resposta.ok) {
    const detalhe = await resposta.text();
    throw new ErroGeracao(
      `Falha na API Gemini (${resposta.status}). Verifique a chave/modelo e tente novamente. ${detalhe.slice(0, 240)}`,
      502,
    );
  }

  const dados = (await resposta.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
    promptFeedback?: { blockReason?: string };
  };
  const conteudo = dados.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("");
  if (!conteudo) {
    const motivo = dados.promptFeedback?.blockReason;
    throw new ErroGeracao(
      motivo ? `A IA bloqueou a geração: ${motivo}.` : "A IA retornou uma resposta vazia.",
      502,
    );
  }
  return conteudo;
}

async function chamarOpenAICompativel(
  endpoint: string,
  apiKey: string,
  modelo: string,
  systemPrompt: string,
  userPrompt: string,
  extraHeaders: Record<string, string> = {},
): Promise<string> {
  const resposta = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...extraHeaders,
    },
    body: JSON.stringify({
      model: modelo,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
    signal: AbortSignal.timeout(120_000),
  });

  if (!resposta.ok) {
    const detalhe = await resposta.text();
    throw new ErroGeracao(
      `Falha na API de IA (${resposta.status}). Verifique a chave/modelo e tente novamente. ${detalhe.slice(0, 240)}`,
      502,
    );
  }

  const dados = (await resposta.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const conteudo = dados.choices?.[0]?.message?.content;
  if (!conteudo) throw new ErroGeracao("A IA retornou uma resposta vazia.", 502);
  return conteudo;
}

async function executarPromptJson(
  systemPrompt: string,
  userPrompt: string,
  override?: AiRuntimeOverride,
  geminiSchema?: unknown,
): Promise<{ jsonText: string; provedor: string; modelo: string }> {
  const candidatos = resolverCandidatos(override);
  let ultimoErro: unknown;

  for (const { provedor, apiKey, modelo } of candidatos) {
    try {
      let jsonText: string;
      if (provedor === "gemini") {
        jsonText = await chamarGemini(apiKey, modelo, systemPrompt, userPrompt, geminiSchema);
      } else if (provedor === "openai") {
        jsonText = await chamarOpenAICompativel(
          "https://api.openai.com/v1/chat/completions",
          apiKey,
          modelo,
          systemPrompt,
          userPrompt,
        );
      } else if (provedor === "groq") {
        jsonText = await chamarOpenAICompativel(
          "https://api.groq.com/openai/v1/chat/completions",
          apiKey,
          modelo,
          systemPrompt,
          userPrompt,
        );
      } else if (provedor === "deepinfra") {
        jsonText = await chamarOpenAICompativel(
          "https://api.deepinfra.com/v1/openai/chat/completions",
          apiKey,
          modelo,
          systemPrompt,
          userPrompt,
        );
      } else {
        jsonText = await chamarOpenAICompativel(
          "https://openrouter.ai/api/v1/chat/completions",
          apiKey,
          modelo,
          systemPrompt,
          userPrompt,
          {
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "QuestIA - Gerador de Questoes",
          },
        );
      }
      return { jsonText, provedor, modelo };
    } catch (err) {
      ultimoErro = err;
    }
  }

  if (ultimoErro instanceof ErroGeracao) throw ultimoErro;
  throw new ErroGeracao(
    ultimoErro instanceof Error ? ultimoErro.message : "Todos os provedores de IA falharam.",
    502,
  );
}

export async function gerarQuestoesComIA(
  params: ParametrosGeracao,
  loteCodigo = `LOTE-${Date.now().toString(36).toUpperCase()}`,
): Promise<{
  questoes: QuestaoGerada[];
  avisos: string[];
  provedor: string;
  modelo: string;
}> {
  const systemPrompt = montarSystemPromptDinamico(params.area, params.disciplina, params.tema);
  const userPrompt = montarPromptUsuario(params);

  const { jsonText, provedor, modelo } = await executarPromptJson(
    systemPrompt,
    userPrompt,
    params.aiOverride,
    GEMINI_RESPONSE_SCHEMA,
  );

  let parsed: unknown;
  try {
    parsed = JSON.parse(limparJson(jsonText));
  } catch {
    throw new ErroGeracao(
      "A IA não retornou JSON válido. Tente gerar novamente com um recorte menor.",
      502,
    );
  }

  const brutas = Array.isArray(parsed)
    ? parsed
    : (parsed as { questoes?: unknown })?.questoes;
  if (!Array.isArray(brutas) || brutas.length === 0) {
    throw new ErroGeracao("A IA retornou JSON sem o array de questões esperado.", 502);
  }

  const { questoes, avisos } = normalizarQuestoes(
    brutas as QuestaoBruta[],
    params,
    loteCodigo,
  );
  if (!questoes.length) {
    throw new ErroGeracao(
      `Nenhuma questão passou na validação do schema. ${avisos.slice(0, 3).join(" ")}`,
      422,
    );
  }

  return { questoes, avisos, provedor, modelo };
}

export async function extrairEstruturaEditalComIA(
  textoEdital: string,
  nomeArquivo: string,
  aiOverride?: AiRuntimeOverride,
  cargoAlvo?: string,
): Promise<{ edital: EditalExtraidoIA; provedor: string; modelo: string }> {
  const userPrompt = montarPromptParseEdital(textoEdital, nomeArquivo, cargoAlvo);
  const { jsonText, provedor, modelo } = await executarPromptJson(
    EDITAL_PARSE_SYSTEM_PROMPT,
    userPrompt,
    aiOverride,
    GEMINI_EDITAL_SCHEMA,
  );

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(limparJson(jsonText)) as Record<string, unknown>;
  } catch {
    throw new ErroGeracao("A IA não retornou JSON válido ao analisar o edital.", 502);
  }

  const materiasBrutas = Array.isArray(parsed.materias) ? parsed.materias : [];
  const materias = materiasBrutas
    .map((m) => {
      const obj = m as Record<string, unknown>;
      const disciplina = texto(obj.disciplina);
      if (!disciplina) return null;
      const topicos = Array.isArray(obj.topicos)
        ? obj.topicos.map((t) => texto(t)).filter(Boolean)
        : [];
      return {
        cargo: texto(obj.cargo) || "Geral / Todos os Cargos",
        area: texto(obj.area) || "Conhecimentos Gerais",
        disciplina,
        topicos,
        conteudoProgramatico: topicos.join("; "),
        pesoProva: Math.min(Math.max(Number(obj.peso_prova) || 10, 1), 60),
      };
    })
    .filter((m): m is NonNullable<typeof m> => m !== null);

  if (materias.length === 0) {
    throw new ErroGeracao(
      "Não foi possível identificar matérias/conteúdo programático no trecho enviado. Selecione exatamente as páginas do Conteúdo Programático.",
      422,
    );
  }

  const anoBruto = Number(parsed.ano);
  return {
    edital: {
      titulo: texto(parsed.titulo) || nomeArquivo.replace(/\.[^.]+$/, ""),
      orgao: texto(parsed.orgao),
      banca: texto(parsed.banca),
      ano: Number.isFinite(anoBruto) && anoBruto >= 2000 ? anoBruto : new Date().getFullYear(),
      materias,
    },
    provedor,
    modelo,
  };
}

export async function extrairPerfilBancaComIA(
  textoProva: string,
  nomeArquivo: string,
  nomeBancaOpcional?: string,
  aiOverride?: AiRuntimeOverride,
): Promise<{
  banca: Omit<BancaPerfil, "id" | "criado_em">;
  provedor: string;
  modelo: string;
}> {
  const userPrompt = montarPromptParseBanca(textoProva, nomeArquivo, nomeBancaOpcional);
  const { jsonText, provedor, modelo } = await executarPromptJson(
    BANCA_PARSE_SYSTEM_PROMPT,
    userPrompt,
    aiOverride,
    GEMINI_BANCA_SCHEMA,
  );

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(limparJson(jsonText)) as Record<string, unknown>;
  } catch {
    throw new ErroGeracao("A IA não retornou JSON válido ao analisar a prova anterior.", 502);
  }

  const modRaw = texto(parsed.modalidade_padrao).toLowerCase();
  const modalidade_padrao: Modalidade =
    modRaw === "certo_errado" ? "certo_errado" : "multipla_escolha";
  const qtd_alternativas: 4 | 5 = Number(parsed.qtd_alternativas) === 5 ? 5 : 4;
  const nivel_dificuldade = normalizarDificuldade(texto(parsed.nivel_dificuldade), "media");

  return {
    banca: {
      nome: texto(parsed.nome) || nomeBancaOpcional?.trim() || nomeArquivo.replace(/\.[^.]+$/, ""),
      modalidade_padrao,
      qtd_alternativas,
      estilo_enunciado: texto(parsed.estilo_enunciado),
      padrao_distratores: texto(parsed.padrao_distratores),
      nivel_dificuldade,
      observacoes: texto(parsed.observacoes),
    },
    provedor,
    modelo,
  };
}
