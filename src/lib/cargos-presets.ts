export type CargoPresetMateria = {
  cargo: string;
  area: string;
  disciplina: string;
  topicos: string[];
  pesoProva: number;
};

export type CargoPreset = {
  chave: string;
  nomeCargo: string;
  bancaSugerida: string;
  anoSugerido: number;
  descricao: string;
  materias: CargoPresetMateria[];
};

const COMUNS_TECNICO_ITALVA: CargoPresetMateria[] = [
  {
    cargo: "Geral / Nível Técnico",
    area: "Conhecimentos Básicos",
    disciplina: "Língua Portuguesa",
    topicos: [
      "Intelecção de textos denotativos e conotativos, intertextualidade",
      "Acentuação gráfica e prosódica; ortografia (novo acordo) e uso da crase",
      "Pontuação, frase, oração, período composto por coordenação e subordinação",
      "Análise morfossintática, termos da oração e classes de palavras (variáveis e invariáveis)",
      "Colocação pronominal (próclise, mesóclise e ênclise), regência e concordância verbal/nominal",
      "Semântica, elementos da comunicação, funções da linguagem, vozes verbais e figuras de linguagem",
      "Sinônimos, antônimos, homônimos, parônimos, estrutura e formação das palavras",
    ],
    pesoProva: 10,
  },
  {
    cargo: "Geral / Nível Técnico",
    area: "Conhecimentos Básicos",
    disciplina: "Conhecimentos em Matemática",
    topicos: [
      "Números naturais, inteiros, racionais e reais; divisibilidade, MMC, MDC e fatores primos",
      "Equação e função de 1º e 2º graus; problemas com as quatro operações",
      "Progressão Aritmética (PA) e Progressão Geométrica (PG) e soma finita de termos",
      "Porcentagem, razão, proporção, juros simples e noções de estatística",
    ],
    pesoProva: 10,
  },
  {
    cargo: "Geral / Nível Técnico",
    area: "Conhecimentos Básicos",
    disciplina: "Conhecimentos em Informática",
    topicos: [
      "MS-Windows: pastas, diretórios, arquivos, atalhos, área de trabalho e área de transferência",
      "MS-Word: edição, formatação, cabeçalhos, tabelas, legendas e índices",
      "MS-Excel: células, linhas, colunas, fórmulas, funções, macros e gráficos",
      "MS-PowerPoint: slides, animações, transição; Correio Eletrônico e Internet (URL, links, busca)",
    ],
    pesoProva: 5,
  },
];

const COMUNS_SUPERIOR_ITALVA: CargoPresetMateria[] = [
  {
    cargo: "Geral / Nível Superior",
    area: "Conhecimentos Básicos",
    disciplina: "Língua Portuguesa",
    topicos: COMUNS_TECNICO_ITALVA[0].topicos,
    pesoProva: 10,
  },
  {
    cargo: "Geral / Nível Superior",
    area: "Conhecimentos Básicos",
    disciplina: "Conhecimentos em Informática",
    topicos: COMUNS_TECNICO_ITALVA[2].topicos,
    pesoProva: 5,
  },
];

export const CARGOS_PRIORITARIOS_PRESETS: CargoPreset[] = [
  {
    chave: "radiologia_italva",
    nomeCargo: "Técnico em Radiologia",
    bancaSugerida: "Instituto Ação",
    anoSugerido: 2026,
    descricao:
      "Edital Italva 01/2026 (Nível Técnico): 10 Português, 10 Matemática, 5 Informática, 15 Específicas.",
    materias: [
      ...COMUNS_TECNICO_ITALVA,
      {
        cargo: "Técnico em Radiologia",
        area: "Conhecimentos Específicos",
        disciplina: "Técnico em Radiologia — Técnicas, Física e Legislação",
        topicos: [
          "Anatomia e técnicas radiológicas: crânio, mastoides e sela turca, coluna (cervical, torácica, lombo-sacra e cóccix), bacia, membros, tórax e abdome",
          "Efeitos biológicos das radiações, meios de proteção e atitude ética e profissional",
          "Identificação, componentes, acessórios e funcionamento dos equipamentos radiológicos e processamento de filme",
          "Exames contrastados, Tomografia Computadorizada, Ressonância Magnética, Radioterapia e Mamografia",
          "Legislação do SUS e Saúde Pública: CF/88 (Art. 196 a 200), Leis nº 8.080/90 e nº 8.142/90, Portaria 373/2002 (NOAS 01/2002) e Auditoria/Regulação SUS",
          "Resolução CONTER nº 06/2009 e Lei nº 7.394/1985 (e alterações)",
        ],
        pesoProva: 15,
      },
    ],
  },
  {
    chave: "tec_enfermagem_italva",
    nomeCargo: "Técnico em Enfermagem (Diarista/ESF/Plantonista)",
    bancaSugerida: "Instituto Ação",
    anoSugerido: 2026,
    descricao:
      "Edital Italva 01/2026 (Nível Técnico): 10 Português, 10 Matemática, 5 Informática, 15 Específicas.",
    materias: [
      ...COMUNS_TECNICO_ITALVA,
      {
        cargo: "Técnico em Enfermagem",
        area: "Conhecimentos Específicos",
        disciplina: "Técnico em Enfermagem — Assistência, SUS e Urgência",
        topicos: [
          "Políticas Públicas de Saúde, SUS, Ética e Legislação em Enfermagem e Noções de Administração",
          "Técnicas básicas: sinais vitais, mensuração de altura/peso, sondagens (nasogástrica, enteral e vesical), oxigenoterapia e inaloterapia",
          "Administração de medicamentos: farmacologia, cálculo de dosagem de drogas/soluções, vias e venóclise",
          "Biossegurança, controle de infecção, esterilização/desinfecção de materiais, prevenção de úlceras de pressão e curativos",
          "Enfermagem médico-cirúrgica, urgência e emergência (PCR, hemorragias, queimaduras, intoxicações)",
          "Vigilância epidemiológica, enfermagem materno-infantil, saúde da mulher/criança/idoso e Calendário Nacional de Vacinação",
        ],
        pesoProva: 15,
      },
    ],
  },
  {
    chave: "prof_matematica_italva",
    nomeCargo: "Professor I de Matemática",
    bancaSugerida: "Instituto Ação",
    anoSugerido: 2026,
    descricao:
      "Edital Italva 01/2026 (Nível Superior): 10 Português, 5 Informática, 21 Específicas (+ Redação).",
    materias: [
      ...COMUNS_SUPERIOR_ITALVA,
      {
        cargo: "Professor I de Matemática",
        area: "Conhecimentos Específicos",
        disciplina: "Professor I de Matemática — Conteúdos e Legislação",
        topicos: [
          "Números: sistema decimal, naturais, inteiros, racionais, múltiplos/divisores, primos, frações, potenciação/radiciação, porcentagens e dízimas periódicas",
          "Álgebra: grandezas proporcionais, equações e sistemas de 1º grau, equações de 2º grau, funções, fatoração e produtos notáveis",
          "Geometria: plano cartesiano, polígonos, circunferência, retas paralelas e transversal, triângulos, construções geométricas, mediatriz e bissetriz",
          "Grandezas e Medidas: comprimento, massa, tempo, temperatura, área, capacidade, perímetro, área do círculo e volume de prismas e cilindros",
          "Probabilidade e Estatística: cálculo de probabilidade, tabelas/gráficos, média, amplitude, pesquisa censitária/amostral e eventos dependentes/independentes",
          "Legislação Educacional: LDB (Lei nº 9.394/1996) e ECA (Lei nº 8.069/1990)",
        ],
        pesoProva: 21,
      },
    ],
  },
];
