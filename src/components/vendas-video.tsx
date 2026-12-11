"use client";

import { useState } from "react";
import { Film, Play, Settings2, Check, X } from "lucide-react";

type ParsedVideo =
  | { kind: "youtube"; embedUrl: string }
  | { kind: "vimeo"; embedUrl: string }
  | { kind: "mp4"; src: string }
  | { kind: "none" };

function parseVideoUrl(rawUrl: string): ParsedVideo {
  const url = rawUrl.trim();
  if (!url) return { kind: "none" };

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      if (id) {
        return {
          kind: "youtube",
          embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
        };
      }
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname.startsWith("/embed/")) {
        return { kind: "youtube", embedUrl: url };
      }
      if (parsed.pathname.startsWith("/shorts/")) {
        const id = parsed.pathname.split("/")[2];
        if (id) {
          return {
            kind: "youtube",
            embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0`,
          };
        }
      }
      const v = parsed.searchParams.get("v");
      if (v) {
        return {
          kind: "youtube",
          embedUrl: `https://www.youtube-nocookie.com/embed/${v}?rel=0`,
        };
      }
    }

    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const id = parsed.pathname.split("/").filter(Boolean).pop();
      if (id && /^\d+$/.test(id)) {
        return {
          kind: "vimeo",
          embedUrl: `https://player.vimeo.com/video/${id}`,
        };
      }
    }

    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
      return { kind: "mp4", src: url };
    }
  } catch {
    return { kind: "none" };
  }

  return { kind: "mp4", src: url };
}

const STORAGE_KEY = "rcs_vendas_video_preview";

export function VendasVideoPlayer({ defaultUrl = "" }: { defaultUrl?: string }) {
  const [customUrl, setCustomUrl] = useState<string>(() => {
    if (typeof window === "undefined") return defaultUrl;
    return window.localStorage.getItem(STORAGE_KEY) || defaultUrl;
  });
  const [draftUrl, setDraftUrl] = useState<string>(customUrl);
  const [editando, setEditando] = useState(false);

  const activeUrl = customUrl || defaultUrl;
  const video = parseVideoUrl(activeUrl);

  function salvarPreview() {
    const clean = draftUrl.trim();
    setCustomUrl(clean);
    if (typeof window !== "undefined") {
      if (clean) {
        window.localStorage.setItem(STORAGE_KEY, clean);
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
    setEditando(false);
  }

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="relative overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-950 shadow-2xl shadow-indigo-950/30">
        <div className="aspect-video w-full">
          {video.kind === "youtube" || video.kind === "vimeo" ? (
            <iframe
              src={video.embedUrl}
              title="Vídeo explicativo RCS Concursos com IA"
              className="h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : video.kind === "mp4" ? (
            <video
              src={video.src}
              controls
              playsInline
              preload="metadata"
              className="h-full w-full bg-black object-contain"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-center text-white">
              <div className="mb-4 grid h-16 w-16 place-items-center rounded-full bg-indigo-500/20 ring-1 ring-indigo-400/40">
                <Play className="ml-1 h-7 w-7 text-indigo-300" />
              </div>
              <p className="text-base font-semibold sm:text-lg">
                Espaço reservado para o seu Vídeo Explicativo
              </p>
              <p className="mt-1.5 max-w-md text-xs text-slate-300 sm:text-sm">
                Mostre a plataforma por dentro em 2 minutos: edital verticalizado, simulado do
                Instituto Ação e Modo Resolver comentado.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDraftUrl(activeUrl);
                  setEditando(true);
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs font-medium text-white ring-1 ring-white/20 transition hover:bg-white/20"
              >
                <Film className="h-4 w-4 text-indigo-300" />
                Inserir link do vídeo (YouTube, Vimeo ou MP4)
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Dica: grave um vídeo curto (2 a 4 min) mostrando o sistema funcionando na prática.
        </span>
        <button
          type="button"
          onClick={() => {
            setDraftUrl(activeUrl);
            setEditando((prev) => !prev);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-600 transition hover:bg-slate-50"
        >
          <Settings2 className="h-3.5 w-3.5 text-indigo-600" />
          {editando ? "Fechar ajuste" : "Trocar vídeo (prévia)"}
        </button>
      </div>

      {editando && (
        <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-left">
          <label className="block text-xs font-semibold text-indigo-950">
            Cole a URL do vídeo (YouTube, Vimeo ou link direto .mp4)
          </label>
          <p className="mt-0.5 text-[11px] text-indigo-800/80">
            Esta prévia fica salva no seu navegador. Para publicar para todos os alunos, defina{" "}
            <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px]">
              NEXT_PUBLIC_VIDEO_VENDAS_URL
            </code>{" "}
            na Vercel.
          </p>
          <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
            <input
              type="url"
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="flex-1 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={salvarPreview}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                <Check className="h-3.5 w-3.5" />
                Aplicar
              </button>
              <button
                type="button"
                onClick={() => setEditando(false)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" />
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
