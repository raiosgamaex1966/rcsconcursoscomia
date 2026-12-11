import { NextRequest } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";

export const runtime = "nodejs";
export const maxDuration = 60;

const TAMANHO_MAXIMO = 25 * 1024 * 1024;

function limparTexto(input: string): string {
  return input
    .replace(/\u0000/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const arquivo = formData.get("arquivo");
    if (!(arquivo instanceof File)) {
      return Response.json({ erro: "Envie um arquivo PDF, TXT ou MD no campo 'arquivo'." }, { status: 400 });
    }
    if (arquivo.size > TAMANHO_MAXIMO) {
      return Response.json({ erro: "O arquivo excede o limite de 25 MB." }, { status: 413 });
    }

    const isText = /\.(txt|md)$/i.test(arquivo.name) || arquivo.type.startsWith("text/");
    if (!isText && arquivo.type && arquivo.type !== "application/pdf") {
      return Response.json({ erro: "Formato não suportado. Envie PDF, TXT ou MD." }, { status: 400 });
    }

    const bytes = new Uint8Array(await arquivo.arrayBuffer());

    if (isText) {
      const textoLimpo = limparTexto(new TextDecoder("utf-8").decode(bytes));
      if (!textoLimpo) {
        return Response.json({ erro: "O arquivo de texto está vazio." }, { status: 422 });
      }
      return Response.json({
        texto: textoLimpo,
        paginasTexto: [textoLimpo],
        paginasSugeridas: [1],
        paginas: 1,
        caracteres: textoLimpo.length,
        nome: arquivo.name,
      });
    }

    const pdf = await getDocumentProxy(bytes);
    const { text, totalPages } = await extractText(pdf, { mergePages: false });
    const paginasBrutas = Array.isArray(text) ? text : [String(text ?? "")];
    const paginasTexto = paginasBrutas.map((p) => limparTexto(p));
    const textoLimpo = paginasTexto.filter(Boolean).join("\n\n");

    if (!textoLimpo) {
      return Response.json(
        {
          erro: "Não foi possível extrair texto deste PDF. Ele pode ser digitalizado (imagem) e exigir OCR.",
          paginas: totalPages,
        },
        { status: 422 },
      );
    }

    const regexConteudo =
      /conte[uú]do\s+program[aá]tico|conhecimentos\s+b[aá]sicos|conhecimentos\s+espec[ií]ficos|conhecimentos\s+gerais|programa\s+das\s+provas|l[ií]ngua\s+portuguesa/i;
    const paginasSugeridas = paginasTexto
      .map((p, idx) => (regexConteudo.test(p) ? idx + 1 : -1))
      .filter((n) => n > 0);

    return Response.json({
      texto: textoLimpo,
      paginasTexto,
      paginasSugeridas: paginasSugeridas.length > 0 ? paginasSugeridas : paginasTexto.map((_, i) => i + 1),
      paginas: totalPages || paginasTexto.length,
      caracteres: textoLimpo.length,
      nome: arquivo.name,
    });
  } catch (error) {
    const mensagem = error instanceof Error ? error.message : "Falha ao ler o PDF.";
    return Response.json({ erro: `Não foi possível processar o PDF: ${mensagem}` }, { status: 500 });
  }
}
