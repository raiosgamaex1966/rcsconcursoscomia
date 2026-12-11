export type Modalidade = "multipla_escolha" | "certo_errado";
export type StatusRevisao = "pendente" | "aprovada" | "revisar" | "descartada";
export type Dificuldade = "facil" | "media" | "dificil";
export type Origem = "ia" | "pdf" | "seed" | "manual" | "edital";

export type BancaPerfil = {
  id: string;
  nome: string;
  modalidade_padrao: Modalidade;
  qtd_alternativas: 4 | 5;
  estilo_enunciado: string;
  padrao_distratores: string;
  nivel_dificuldade: Dificuldade;
  observacoes: string;
  criado_em: string;
};

export type EditalMateria = {
  id: string;
  edital_id: string;
  cargo: string;
  area: string;
  disciplina: string;
  topicos: string[];
  conteudo_programatico: string;
  material_apoio: string;
  peso_prova: number;
  ordem: number;
  criado_em: string;
};

export type Edital = {
  id: string;
  titulo: string;
  orgao: string;
  banca: string;
  ano: number;
  nome_arquivo: string;
  criado_em: string;
  materias?: EditalMateria[];
};

export type Questao = {
  id: string;
  edital_id?: string | null;
  materia_id?: string | null;
  area: string;
  disciplina: string;
  subtema: string;
  banca_estilo: string;
  ano: number | null;
  modalidade: Modalidade;
  dificuldade: Dificuldade;
  enunciado: string;
  alternativas: Record<string, string>;
  gabarito: string;
  comentario_correta: string;
  comentario_distratores: Record<string, string>;
  referencia: string;
  status_revisao: StatusRevisao;
  origem: Origem;
  lote_origem?: string;
  criado_em: string;
  atualizado_em: string;
};

export type FiltrosQuestao = {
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
  limite?: number;
  offset?: number;
};

export type AiRuntimeOverride = {
  provider: "auto" | "gemini" | "openai" | "openrouter" | "groq" | "deepinfra";
  apiKey?: string;
  model?: string;
};

export const STATUS_REVISAO: { value: StatusRevisao; label: string }[] = [
  { value: "pendente", label: "Pendente" },
  { value: "aprovada", label: "Aprovada" },
  { value: "revisar", label: "Revisar" },
  { value: "descartada", label: "Descartada" },
];

export const DIFICULDADES: { value: Dificuldade; label: string }[] = [
  { value: "facil", label: "Fácil" },
  { value: "media", label: "Média" },
  { value: "dificil", label: "Difícil" },
];

export const MODALIDADES: { value: Modalidade; label: string }[] = [
  { value: "multipla_escolha", label: "Múltipla escolha" },
  { value: "certo_errado", label: "Certo / Errado" },
];

export function labelStatus(value: string): string {
  return STATUS_REVISAO.find((item) => item.value === value)?.label ?? value;
}

export function labelDificuldade(value: string): string {
  return DIFICULDADES.find((item) => item.value === value)?.label ?? value;
}

export function labelModalidade(value: string): string {
  return MODALIDADES.find((item) => item.value === value)?.label ?? value;
}

export function formatarData(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}
