import { sql } from "drizzle-orm";

import { db } from "@/db";
import { ensureDatabaseSchema } from "@/db/bootstrap";
import { questoes } from "@/db/schema";
import type { NovaQuestao } from "@/lib/questoes";

export type QuestaoSeed = NovaQuestao & { id: string };

const AREA = "Radiologia / Raios-X";
const DISCIPLINA = "Radiologia";
const BANCA = "Múltipla Escolha / Concurso";

export const QUESTOES_SEED: QuestaoSeed[] = [
  {
    id: "RAD-001",
    area: AREA,
    disciplina: DISCIPLINA,
    subtema: "Lei do Inverso do Quadrado da Distância",
    bancaEstilo: BANCA,
    ano: 2026,
    modalidade: "multipla_escolha",
    dificuldade: "media",
    enunciado:
      "Em um exame radiográfico, mantendo-se constantes a tensão (kVp) e a corrente-tempo (mAs), a distância entre o foco e o receptor de imagem é aumentada de 1,0 m para 2,0 m. Desprezando-se a atenuação pelo ar, a intensidade da radiação no receptor será:",
    alternativas: {
      A: "reduzida à metade.",
      B: "reduzida a um quarto.",
      C: "aumentada duas vezes.",
      D: "aumentada quatro vezes.",
    },
    gabarito: "B",
    comentarioCorreta:
      "Pela lei do inverso do quadrado da distância, a intensidade é inversamente proporcional ao quadrado da distância: I₂/I₁ = (D₁/D₂)² = (1/2)² = 1/4. Ao dobrar a distância foco-receptor, a intensidade cai para 25% do valor inicial.",
    comentarioDistratores: {
      A: "Aplica uma relação linear com a distância, quando a lei envolve o quadrado da distância. A redução à metade só ocorreria se a distância fosse multiplicada por √2.",
      C: "Inverte o sentido da relação: ao aumentar a distância, o feixe diverge e a intensidade diminui, não aumenta.",
      D: "Confunde a relação do quadrado com proporcionalidade direta. O fator 4 aparece no denominador: a intensidade é dividida por 4.",
    },
    referencia: "Física das radiações — Lei do inverso do quadrado da distância.",
    statusRevisao: "aprovada",
    origem: "seed",
  },
  {
    id: "RAD-002",
    area: AREA,
    disciplina: DISCIPLINA,
    subtema: "Parâmetros Técnicos: kVp e mAs",
    bancaEstilo: BANCA,
    ano: 2026,
    modalidade: "multipla_escolha",
    dificuldade: "facil",
    enunciado:
      "Sobre os parâmetros técnicos de exposição em radiografia convencional, assinale a alternativa correta.",
    alternativas: {
      A: "O kVp controla exclusivamente a quantidade de elétrons no feixe, sem influenciar sua penetração.",
      B: "O mAs é o produto da corrente do tubo pelo tempo de exposição e está relacionado à quantidade de radiação produzida.",
      C: "O aumento do kVp, mantidos os demais parâmetros, reduz a penetração do feixe e aumenta o contraste radiográfico.",
      D: "kVp e mAs são grandezas equivalentes e podem ser substituídos entre si sem alterar a imagem.",
    },
    gabarito: "B",
    comentarioCorreta:
      "O mAs (miliampère-segundo) é o produto da corrente do tubo (mA) pelo tempo de exposição (s). Ele se relaciona à quantidade de fótons produzida e, portanto, à exposição do receptor. O kVp, por sua vez, influencia principalmente a qualidade/energia do feixe e seu poder de penetração.",
    comentarioDistratores: {
      A: "Inverte os papéis: a quantidade de elétrons está mais ligada à corrente do tubo (mAs); o kVp altera a energia/penetração do feixe.",
      C: "Inverte os efeitos do kVp: ao aumentar a tensão, o feixe se torna mais penetrante e o contraste tende a diminuir, e não o contrário.",
      D: "São grandezas distintas: kVp é tensão (quilovoltagem de pico) e mAs é carga/corrente-tempo. Não são intercambiáveis.",
    },
    referencia: "Física das radiações — parâmetros de exposição.",
    statusRevisao: "aprovada",
    origem: "seed",
  },
  {
    id: "RAD-003",
    area: AREA,
    disciplina: DISCIPLINA,
    subtema: "Efeito Anódico (Heel Effect)",
    bancaEstilo: BANCA,
    ano: 2026,
    modalidade: "multipla_escolha",
    dificuldade: "media",
    enunciado:
      "Em virtude do efeito anódico (heel effect), a intensidade do feixe de raios X não é uniforme ao longo do eixo cátodo-ânodo. Para radiografar uma região anatômica de espessura variável, a conduta tecnicamente mais adequada é:",
    alternativas: {
      A: "posicionar a porção mais espessa junto ao lado do ânodo, pois a intensidade é maior nesse lado.",
      B: "posicionar a porção mais espessa junto ao lado do cátodo, onde a intensidade do feixe é maior.",
      C: "posicionar a porção mais espessa no centro do campo, pois o efeito anódico altera apenas a qualidade, e não a intensidade.",
      D: "inverter o tubo de raios X, pois o efeito anódico ocorre apenas em equipamentos antigos.",
    },
    gabarito: "B",
    comentarioCorreta:
      "O efeito anódico decorre da absorção de parte dos fótons no próprio material do ânodo (calcanhar do ânodo). Por isso, a intensidade é maior no lado do cátodo. Regiões anatômicas mais espessas devem ser posicionadas para o lado catódico, compensando a maior absorção do paciente.",
    comentarioDistratores: {
      A: "Inverte a relação cátodo-ânodo: o lado anódico apresenta menor intensidade devido à absorção no calcanhar do ânodo.",
      C: "O efeito anódico é justamente uma não uniformidade de intensidade ao longo do eixo do tubo; não se limita à qualidade do feixe.",
      D: "Trata-se de característica geométrica do tubo, presente também em equipamentos modernos, e não de defeito de equipamentos antigos.",
    },
    referencia: "Formação da imagem — efeito anódico.",
    statusRevisao: "aprovada",
    origem: "seed",
  },
  {
    id: "RAD-004",
    area: AREA,
    disciplina: DISCIPLINA,
    subtema: "Grades Antidifusoras",
    bancaEstilo: BANCA,
    ano: 2026,
    modalidade: "multipla_escolha",
    dificuldade: "media",
    enunciado:
      "A respeito das grades antidifusoras utilizadas em radiografia, assinale a alternativa correta.",
    alternativas: {
      A: "Sua função principal é absorver a radiação espalhada que emerge do paciente, melhorando o contraste da imagem.",
      B: "Eliminam a necessidade de colimação do feixe.",
      C: "Reduzem a dose do paciente, pois dispensam qualquer compensação de mAs.",
      D: "Quando descentralizadas, aumentam uniformemente a densidade da imagem, sem ocorrência de cut-off.",
    },
    gabarito: "A",
    comentarioCorreta:
      "A grade é posicionada entre o paciente e o receptor e possui lâminas alinhadas ao feixe primário. Ela absorve preferencialmente a radiação espalhada, que chega em direções oblíquas, reduzindo a velação da imagem e melhorando o contraste.",
    comentarioDistratores: {
      B: "A grade não substitui a colimação: ambas são complementares. A colimação reduz o volume irradiado e a própria geração de espalhamento.",
      C: "A grade também absorve parte da radiação primária, exigindo compensação de exposição (aumento de mAs) e, em geral, maior dose ao paciente.",
      D: "Erros de centralização, nivelamento, distância foco-grade ou foco da grade causam cut-off, com perda regional de densidade, e não aumento uniforme.",
    },
    referencia: "Formação da imagem — grades antidifusoras e radiação espalhada.",
    statusRevisao: "pendente",
    origem: "seed",
  },
  {
    id: "RAD-005",
    area: AREA,
    disciplina: DISCIPLINA,
    subtema: "Posicionamento: Incidência de Waters",
    bancaEstilo: BANCA,
    ano: 2026,
    modalidade: "multipla_escolha",
    dificuldade: "media",
    enunciado:
      "Na incidência de Waters (mentomeatal), utilizada classicamente para avaliação dos seios maxilares, assinale a alternativa que descreve corretamente o posicionamento e o critério de qualidade.",
    alternativas: {
      A: "Linha mentomeatal perpendicular ao receptor e projeção das porções petrosas dos temporais abaixo dos seios maxilares.",
      B: "Linha órbito-meatal perpendicular ao receptor, com a boca aberta e sem elevação do queixo.",
      C: "Rotação de 45° da cabeça, com o lado de interesse afastado do receptor.",
      D: "Incidência axial com angulação caudocranial de 30°, centrada na sínfise mentoniana.",
    },
    gabarito: "A",
    comentarioCorreta:
      "Em Waters, o queixo é elevado de modo que a linha mentomeatal fique perpendicular ao receptor (a linha órbito-meatal forma aproximadamente 37° com o plano do receptor). Um critério clássico é a projeção das porções petrosas abaixo dos seios maxilares, permitindo sua boa visualização.",
    comentarioDistratores: {
      B: "Descreve uma projeção com a linha órbito-meatal perpendicular, típica de outras incidências de crânio; em Waters, o queixo é elevado e a referência é a linha mentomeatal.",
      C: "Não há rotação de 45°: a incidência é realizada com a cabeça sem rotação, em posição simétrica.",
      D: "Não se trata de incidência axial com 30°; a angulação e a centralização descritas não correspondem à técnica de Waters.",
    },
    referencia: "Técnicas radiológicas — posicionamento para seios da face.",
    statusRevisao: "aprovada",
    origem: "seed",
  },
  {
    id: "RAD-006",
    area: AREA,
    disciplina: DISCIPLINA,
    subtema: "Meios de Contraste Iodados",
    bancaEstilo: BANCA,
    ano: 2026,
    modalidade: "multipla_escolha",
    dificuldade: "media",
    enunciado:
      "Sobre o uso de meios de contraste iodados hidrossolúveis em radiologia, assinale a alternativa correta.",
    alternativas: {
      A: "A anamnese dirigida deve investigar reações adversas prévias a contraste, histórico de alergias e condições clínicas relevantes, e o serviço deve estar preparado para o atendimento de reações.",
      B: "As reações adversas são exclusivamente alérgicas e independem da dose, da via de administração e das condições do paciente.",
      C: "O iodo aumenta a radiopacidade por possuir baixo número atômico, reduzindo a atenuação do feixe.",
      D: "Em pacientes com função renal normal, a administração intravascular dispensa registro, observação e preparo para intercorrências.",
    },
    gabarito: "A",
    comentarioCorreta:
      "A segurança no uso de contraste começa pela triagem: antecedentes de reação a contraste, alergias e comorbidades (como doença renal, quando pertinente) devem ser avaliados. Mesmo com triagem adequada, reações podem ocorrer, exigindo equipe treinada, materiais e protocolos de atendimento.",
    comentarioDistratores: {
      B: "As reações podem ser de diferentes naturezas e sua ocorrência/gravidade se relaciona a fatores do paciente, do contraste, da dose e da via; não são exclusivamente alérgicas.",
      C: "O iodo possui número atômico relativamente alto (Z = 53), o que aumenta a atenuação do feixe e produz o efeito de contraste positivo.",
      D: "A administração intravascular exige registro, observação e prontidão para reações, independentemente de a função renal ser normal.",
    },
    referencia: "Meios de contraste — segurança e anamnese.",
    statusRevisao: "revisar",
    origem: "seed",
  },
  {
    id: "RAD-007",
    area: AREA,
    disciplina: DISCIPLINA,
    subtema: "RDC ANVISA nº 611/2022 — Princípios",
    bancaEstilo: BANCA,
    ano: 2026,
    modalidade: "multipla_escolha",
    dificuldade: "media",
    enunciado:
      "De acordo com a RDC ANVISA nº 611/2022, os procedimentos realizados em serviços de radiologia diagnóstica ou intervencionista devem observar os princípios da proteção radiológica. Assinale a alternativa que os apresenta corretamente.",
    alternativas: {
      A: "Justificação, otimização, limitação de dose e prevenção de acidentes.",
      B: "Justificação, otimização, limitação de dose do paciente e substituição de exames.",
      C: "Otimização, radiossensibilização, limitação de dose e controle de qualidade.",
      D: "Justificação, otimização, aumento da dose diagnóstica e prevenção de acidentes.",
    },
    gabarito: "A",
    comentarioCorreta:
      "O art. 43 da RDC nº 611/2022 estabelece que os procedimentos devem observar os princípios da justificação, da otimização, da limitação de dose e da prevenção de acidentes, de modo que a exposição do paciente seja a mínima necessária à segurança e à qualidade esperada.",
    comentarioDistratores: {
      B: "A limitação de dose não se aplica às exposições médicas de pacientes como um limite de dose ocupacional; para o paciente, prevalecem justificação e otimização. 'Substituição de exames' não integra o rol do art. 43.",
      C: "Radiossensibilização e controle de qualidade não compõem o rol de princípios do art. 43, embora o controle de qualidade seja relevante no Programa de Proteção Radiológica.",
      D: "A otimização busca a dose mínima compatível com o objetivo diagnóstico; 'aumento da dose diagnóstica' contraria o princípio.",
    },
    referencia: "RDC ANVISA nº 611/2022, art. 43.",
    statusRevisao: "aprovada",
    origem: "seed",
  },
  {
    id: "RAD-008",
    area: AREA,
    disciplina: DISCIPLINA,
    subtema: "RDC ANVISA nº 611/2022 — Exposição Ocupacional",
    bancaEstilo: BANCA,
    ano: 2026,
    modalidade: "multipla_escolha",
    dificuldade: "media",
    enunciado:
      "Segundo a RDC ANVISA nº 611/2022, assinale a alternativa correta sobre proteção radiológica ocupacional.",
    alternativas: {
      A: "Todo indivíduo ocupacionalmente exposto deve usar dosímetro individual durante sua jornada de trabalho e enquanto permanecer em área controlada.",
      B: "O uso de dosímetro individual é facultativo para profissionais com mais de cinco anos de experiência.",
      C: "Menores de 21 anos podem trabalhar com raios X diagnósticos, desde que supervisionados.",
      D: "A investigação de doses é obrigatória apenas quando ocorre um acidente com o paciente.",
    },
    gabarito: "A",
    comentarioCorreta:
      "O art. 65 da RDC nº 611/2022 determina que todo indivíduo ocupacionalmente exposto use dosímetro individual durante a jornada de trabalho e enquanto permanecer em área controlada. A monitoração individual é parte essencial da vigilância das exposições ocupacionais.",
    comentarioDistratores: {
      B: "A norma não cria dispensa por tempo de experiência; a monitoração individual se aplica aos indivíduos ocupacionalmente expostos.",
      C: "O art. 47 proíbe o trabalho de menores de 18 anos com raios X diagnósticos ou intervencionistas. O limite de 21 anos e a ressalva de supervisão não correspondem ao texto.",
      D: "O art. 69 exige investigação quando as doses atingem ou excedem os níveis de investigação estabelecidos pela CNEN ou quando há notificação pela autoridade sanitária, não apenas em acidentes com pacientes.",
    },
    referencia: "RDC ANVISA nº 611/2022, arts. 47, 65 e 69.",
    statusRevisao: "aprovada",
    origem: "seed",
  },
  {
    id: "RAD-009",
    area: AREA,
    disciplina: DISCIPLINA,
    subtema: "Lei nº 7.394/1985 — Exercício Profissional",
    bancaEstilo: BANCA,
    ano: 2026,
    modalidade: "multipla_escolha",
    dificuldade: "facil",
    enunciado:
      "De acordo com a Lei nº 7.394/1985, que regula o exercício da profissão de Técnico em Radiologia, assinale a alternativa correta.",
    alternativas: {
      A: "A supervisão dos trabalhos de aplicação de técnicas de radiologia, em seus respectivos setores, é da competência do Técnico em Radiologia.",
      B: "A lei restringe a atuação ao radiodiagnóstico médico, excluindo radioterapia, medicina nuclear e radiologia industrial.",
      C: "O exercício profissional independe de formação específica, bastando o registro no conselho de medicina.",
      D: "A supervisão das aplicações de técnicas radiológicas é delegada exclusivamente ao físico médico.",
    },
    gabarito: "A",
    comentarioCorreta:
      "O art. 10 da Lei nº 7.394/1985 estabelece que os trabalhos de supervisão das aplicações de técnicas em radiologia, em seus respectivos setores, são da competência do Técnico em Radiologia.",
    comentarioDistratores: {
      B: "O art. 1º abrange as técnicas radiológica no diagnóstico, radioterápica, radioisotópica, industrial e de medicina nuclear; a lei não se limita ao radiodiagnóstico médico.",
      C: "A lei exige formação profissional em Escola Técnica de Radiologia e registro profissional; não há previsão de simples registro no conselho de medicina como substituto da habilitação.",
      D: "A supervisão prevista no art. 10 é atribuída ao Técnico em Radiologia, e não exclusivamente ao físico médico.",
    },
    referencia: "Lei nº 7.394/1985, arts. 1º, 2º e 10.",
    statusRevisao: "pendente",
    origem: "seed",
  },
  {
    id: "RAD-010",
    area: AREA,
    disciplina: DISCIPLINA,
    subtema: "Colimação e Qualidade da Imagem",
    bancaEstilo: "Certo / Errado — Concurso",
    ano: 2026,
    modalidade: "certo_errado",
    dificuldade: "facil",
    enunciado:
      "Julgue o item a seguir. A colimação do feixe de raios X reduz o volume de tecido irradiado e a produção de radiação espalhada, contribuindo para a proteção do paciente e para a qualidade da imagem.",
    alternativas: { C: "Certo", E: "Errado" },
    gabarito: "C",
    comentarioCorreta:
      "Item certo. Ao limitar o campo ao volume de interesse, a colimação reduz a área/volume irradiado e a quantidade de radiação espalhada gerada no paciente, favorecendo a proteção radiológica e melhorando o contraste da imagem.",
    comentarioDistratores: {
      E: "Errado. A colimação não piora a qualidade: ao reduzir o espalhamento, tende a melhorar o contraste, além de diminuir a exposição de tecidos fora da região de interesse.",
    },
    referencia: "Formação da imagem — colimação e radiação espalhada.",
    statusRevisao: "aprovada",
    origem: "seed",
  },
  {
    id: "RAD-011",
    area: AREA,
    disciplina: DISCIPLINA,
    subtema: "Grades Antidifusoras — Compensação de mAs",
    bancaEstilo: BANCA,
    ano: 2026,
    modalidade: "multipla_escolha",
    dificuldade: "dificil",
    enunciado:
      "Ao introduzir uma grade antidifusora em um exame anteriormente realizado sem grade, mantendo-se o kVp e as demais condições geométricas, a conduta mais adequada para preservar a exposição do receptor é:",
    alternativas: {
      A: "reduzir o mAs à metade.",
      B: "aumentar o mAs de acordo com o fator de exposição da grade.",
      C: "manter o mAs e reduzir a distância foco-receptor à metade.",
      D: "aumentar o kVp e reduzir o mAs na mesma proporção numérica.",
    },
    gabarito: "B",
    comentarioCorreta:
      "A grade absorve radiação espalhada e parte da primária. Para compensar essa perda e manter a exposição do receptor, aumenta-se o mAs conforme o fator de grade (relação de grade, tipo de grade e condições de uso), mantendo o kVp.",
    comentarioDistratores: {
      A: "Reduzir o mAs agravaria a subexposição, pois a grade já diminui a quantidade de radiação que alcança o receptor.",
      C: "Reduzir a distância foco-receptor alteraria a exposição pela lei do inverso do quadrado e modificaria a geometria/magnificação, não sendo a compensação recomendada para a grade.",
      D: "A compensação padrão é feita no mAs; aumentar kVp altera a qualidade do feixe e o contraste, e a 'mesma proporção numérica' não possui fundamento técnico.",
    },
    referencia: "Formação da imagem — fator de grade e compensação de exposição.",
    statusRevisao: "aprovada",
    origem: "seed",
  },
  {
    id: "RAD-012",
    area: AREA,
    disciplina: DISCIPLINA,
    subtema: "Proteção Radiológica — ALARA",
    bancaEstilo: "Certo / Errado — Concurso",
    ano: 2026,
    modalidade: "certo_errado",
    dificuldade: "media",
    enunciado:
      "Julgue o item a seguir. Na proteção radiológica, o cumprimento dos limites de dose ocupacional dispensa a aplicação do princípio da otimização, de modo que doses abaixo do limite não exigem medidas adicionais de redução de exposição.",
    alternativas: { C: "Certo", E: "Errado" },
    gabarito: "E",
    comentarioCorreta:
      "Item errado. A otimização (ALARA — tão baixo quanto razoavelmente possível/exequível) deve ser aplicada mesmo quando os limites de dose são respeitados. Limite de dose é uma restrição para exposições normais, não uma meta nem substituto da redução contínua e razoável das exposições.",
    comentarioDistratores: {
      C: "Errado. Limites de dose e otimização são complementares: respeitar o limite não elimina o dever de manter as exposições tão baixas quanto razoavelmente exequíveis, sem comprometer o objetivo diagnóstico.",
    },
    referencia: "RDC ANVISA nº 611/2022 — otimização da proteção radiológica.",
    statusRevisao: "revisar",
    origem: "seed",
  },
];

export async function garantirSeed(): Promise<number> {
  await ensureDatabaseSchema();
  const resultado = await db.select({ total: sql<number>`count(*)::int` }).from(questoes);
  const total = resultado[0]?.total ?? 0;
  if (total > 0) return 0;

  await db.insert(questoes).values(QUESTOES_SEED).onConflictDoNothing();
  return QUESTOES_SEED.length;
}

export async function restaurarSeed(): Promise<number> {
  await ensureDatabaseSchema();
  await db.insert(questoes).values(QUESTOES_SEED).onConflictDoNothing();
  return QUESTOES_SEED.length;
}