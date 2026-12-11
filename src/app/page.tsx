import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileCheck2,
  FileSearch,
  GraduationCap,
  Layers,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { VendasVideoPlayer } from "@/components/vendas-video";

export const metadata: Metadata = {
  title: "RCS Concursos com IA — Treino Inteligente para Italva 2026 e Qualquer Edital",
  description:
    "Resolva questões comentadas no estilo da sua banca, com edital verticalizado para Técnico em Radiologia, Técnico em Enfermagem, Professor de Matemática e qualquer concurso.",
};

const CARGOS_DESTAQUE = [
  {
    titulo: "Técnico em Radiologia",
    banca: "Edital Italva 01/2026 · Instituto Ação",
    detalhes: "40 questões por simulado (5 alternativas A–E)",
    itens: [
      "Língua Portuguesa (10 questões)",
      "Conhecimentos em Matemática (10 questões)",
      "Conhecimentos em Informática (5 questões)",
      "Específicas: RDC 611/2022, Lei 7.394/1985 e Proteção Radiológica (15 questões)",
    ],
  },
  {
    titulo: "Técnico em Enfermagem",
    banca: "Diarista · ESF · Plantonista · Instituto Ação",
    detalhes: "40 questões por simulado (5 alternativas A–E)",
    itens: [
      "Língua Portuguesa (10 questões)",
      "Conhecimentos em Matemática (10 questões)",
      "Conhecimentos em Informática (5 questões)",
      "Específicas: Biossegurança, Procedimentos e Urgência (15 questões)",
    ],
  },
  {
    titulo: "Professor I de Matemática",
    banca: "Edital Italva 01/2026 · Nível Superior · Instituto Ação",
    detalhes: "36 questões por simulado (5 alternativas A–E)",
    itens: [
      "Língua Portuguesa (10 questões)",
      "Conhecimentos em Informática (5 questões)",
      "Conhecimentos Específicos de Matemática (21 questões)",
      "Comentários passo a passo com foco na banca",
    ],
  },
];

const RECURSOS = [
  {
    icon: FileCheck2,
    titulo: "Edital Verticalizado por IA",
    descricao:
      "Suba o PDF de qualquer edital e o sistema organiza automaticamente Cargo, Área, Disciplinas e Tópicos do conteúdo programático.",
  },
  {
    icon: FileSearch,
    titulo: "Perfil Real da Banca",
    descricao:
      "Calibrado com provas anteriores (como o Instituto Ação de 5 alternativas A–E), mantendo o estilo de cobrança e os distratores da banca.",
  },
  {
    icon: Target,
    titulo: "Modo Resolver (Verde e Vermelho)",
    descricao:
      "O gabarito fica oculto até você responder. Acertou, marca verde; errou, marca vermelho e mostra a correta em verde com comentário completo.",
  },
  {
    icon: GraduationCap,
    titulo: "Desempenho por Disciplina",
    descricao:
      "No Modo Treino você vê sua porcentagem de acertos matéria por matéria para focar exatamente onde precisa ganhar pontos.",
  },
];

const FAQS = [
  {
    pergunta: "Funciona apenas para o concurso de Italva 2026?",
    resposta:
      "Não. Os cargos de Técnico em Radiologia, Técnico em Enfermagem e Professor de Matemática de Italva já estão prontos com o peso oficial do edital, mas você pode enviar o PDF de qualquer edital do Brasil para gerar questões sob medida.",
  },
  {
    pergunta: "As questões vêm com gabarito comentado?",
    resposta:
      "Sim. Cada questão traz justificativa detalhada explicando por que a alternativa correta está certa e o erro de cada distrator.",
  },
  {
    pergunta: "Posso usar no celular?",
    resposta:
      "Sim. Toda a plataforma funciona direto no navegador do celular, tablet ou computador, sem precisar instalar aplicativo.",
  },
  {
    pergunta: "Consigo gerar simulados completos para imprimir ou treinar online?",
    resposta:
      "Sim. Você pode resolver online no Modo Resolver (verde/vermelho) ou exportar seu banco de questões para revisão.",
  },
];

export default function VendasPage() {
  const videoUrl = process.env.NEXT_PUBLIC_VIDEO_VENDAS_URL ?? "";
  const whatsappUrl = process.env.NEXT_PUBLIC_WHATSAPP_URL ?? "";
  const checkoutUrl = process.env.NEXT_PUBLIC_CHECKOUT_URL ?? "";

  const ctaPrincipalHref = checkoutUrl || whatsappUrl || "#oferta";
  const ctaExterno = Boolean(checkoutUrl || whatsappUrl);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header da página de vendas */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-900">
                RCS Concursos com IA
              </p>
              <p className="text-[11px] text-slate-500">Plataforma de Questões Comentadas</p>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#video" className="hover:text-indigo-600">
              Vídeo
            </a>
            <a href="#cargos" className="hover:text-indigo-600">
              Cargos Italva 2026
            </a>
            <a href="#como-funciona" className="hover:text-indigo-600">
              Como funciona
            </a>
            <a href="#oferta" className="hover:text-indigo-600">
              Acesso
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Entrar
            </Link>
            <a
              href={ctaPrincipalHref}
              target={ctaExterno ? "_blank" : undefined}
              rel={ctaExterno ? "noopener noreferrer" : undefined}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:text-sm"
            >
              Quero começar
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </header>

      {/* Hero + Vídeo Explicativo */}
      <section
        id="video"
        className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 px-4 py-14 text-white sm:px-6 lg:py-20"
      >
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-medium text-indigo-200">
            <Sparkles className="h-3.5 w-3.5" />
            Edital Italva/RJ 2026 (Instituto Ação) + Qualquer Edital do Brasil
          </span>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-tight">
            Treine exatamente o que cai na sua prova, com{" "}
            <span className="text-indigo-300">questões comentadas por IA</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Assista ao vídeo abaixo e veja como a plataforma verticaliza o seu edital, simula o
            estilo da banca e corrige suas respostas na hora no{" "}
            <strong className="text-white">Modo Resolver</strong>.
          </p>

          <div className="mt-8 sm:mt-10">
            <VendasVideoPlayer defaultUrl={videoUrl} />
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={ctaPrincipalHref}
              target={ctaExterno ? "_blank" : undefined}
              rel={ctaExterno ? "noopener noreferrer" : undefined}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 sm:w-auto sm:text-base"
            >
              Garantir meu acesso agora
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#cargos"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
            >
              Ver cargos e matérias
            </a>
          </div>
        </div>
      </section>

      {/* Cargos em Destaque */}
      <section id="cargos" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Pronto para começar hoje
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Cargos prioritários já configurados — Edital Italva 01/2026
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            Além dos 3 cargos abaixo já prontos com o peso oficial das disciplinas, você pode
            subir o PDF de qualquer outro concurso.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {CARGOS_DESTAQUE.map((cargo) => (
            <div
              key={cargo.titulo}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
            >
              <span className="inline-flex w-fit items-center rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">
                {cargo.banca}
              </span>
              <h3 className="mt-3 text-lg font-bold text-slate-900">{cargo.titulo}</h3>
              <p className="mt-1 text-xs font-medium text-slate-500">{cargo.detalhes}</p>
              <ul className="mt-4 flex-1 space-y-2.5 border-t border-slate-100 pt-4 text-sm text-slate-700">
                {cargo.itens.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Como funciona */}
      <section id="como-funciona" className="border-y border-slate-200 bg-white px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Método direto ao ponto
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Por que estudar com a RCS Concursos com IA?
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {RECURSOS.map((item) => {
              const Icone = item.icon;
              return (
                <div
                  key={item.titulo}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white">
                    <Icone className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{item.titulo}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.descricao}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Oferta / Planos */}
      <section id="oferta" className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Comece agora mesmo
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Escolha como deseja acessar a plataforma
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
            Acesso imediato pelo navegador no celular ou computador, com questões inéditas e
            comentadas por tópico do edital.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <BookOpen className="h-4 w-4 text-indigo-600" />
              Plano Foco no Cargo
            </div>
            <p className="mt-2 text-sm text-slate-500">
              Ideal para quem vai fazer um cargo específico (ex.: Radiologia, Enfermagem ou
              Matemática).
            </p>
            <div className="mt-5 flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-slate-900">Acesso por Cargo</span>
            </div>
            <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Simulados no peso oficial do edital
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Modo Resolver (Verde/Vermelho) + comentários
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Estatísticas de acerto por disciplina
              </li>
            </ul>
            <a
              href={ctaPrincipalHref}
              target={ctaExterno ? "_blank" : undefined}
              rel={ctaExterno ? "noopener noreferrer" : undefined}
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-600 bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              {whatsappUrl ? (
                <>
                  <MessageCircle className="h-4 w-4" />
                  Falar no WhatsApp
                </>
              ) : (
                <>
                  Quero este acesso
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </a>
          </div>

          <div className="relative flex flex-col rounded-2xl border-2 border-indigo-600 bg-white p-7 shadow-lg shadow-indigo-600/10">
            <span className="absolute -top-3 right-6 rounded-full bg-indigo-600 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
              Mais completo
            </span>
            <div className="flex items-center gap-2 text-sm font-semibold text-indigo-700">
              <Layers className="h-4 w-4" />
              Plano Completo · Todos os Editais
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Para quem quer liberar todos os cargos e enviar qualquer edital em PDF.
            </p>
            <div className="mt-5 flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-slate-900">Acesso Total</span>
            </div>
            <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Todos os cargos de Italva 2026 liberados
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Upload ilimitado de editais e provas de banca
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Exportação de cadernos e simulados comentados
              </li>
            </ul>
            <a
              href={ctaPrincipalHref}
              target={ctaExterno ? "_blank" : undefined}
              rel={ctaExterno ? "noopener noreferrer" : undefined}
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              {whatsappUrl ? (
                <>
                  <MessageCircle className="h-4 w-4" />
                  Liberar Acesso Total no WhatsApp
                </>
              ) : (
                <>
                  Quero Acesso Total
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </a>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          Acesso online imediato · Compatível com celular, tablet e computador
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-slate-200 bg-white px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-2xl font-bold text-slate-900">Perguntas frequentes</h2>
          <div className="mt-8 space-y-4">
            {FAQS.map((faq) => (
              <div key={faq.pergunta} className="rounded-xl border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-slate-900 sm:text-base">{faq.pergunta}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{faq.resposta}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-50 px-4 py-8 text-center text-xs text-slate-500">
        RCS Concursos com IA · Plataforma de Simulados e Questões Comentadas
      </footer>
    </div>
  );
}
