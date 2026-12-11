"use client";

import { useEffect, useState } from "react";
import { KeyRound, X } from "lucide-react";
import type { AiRuntimeOverride } from "@/lib/types";

const STORAGE_KEY = "questia_ai_override";

export function useAiOverride() {
  const [aiOverride, setAiOverride] = useState<AiRuntimeOverride>({
    provider: "auto",
    apiKey: "",
    model: "",
  });

  useEffect(() => {
    let ativo = true;
    queueMicrotask(() => {
      if (!ativo) return;
      try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (raw) {
          setAiOverride(JSON.parse(raw) as AiRuntimeOverride);
        }
      } catch {
        // ignora
      }
    });
    return () => {
      ativo = false;
    };
  }, []);

  function salvar(novo: AiRuntimeOverride) {
    setAiOverride(novo);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(novo));
    } catch {
      // ignora
    }
  }

  return { aiOverride, salvar };
}

export function AiConfigModal({
  aberto,
  onFechar,
  aiOverride,
  onSalvar,
}: {
  aberto: boolean;
  onFechar: () => void;
  aiOverride: AiRuntimeOverride;
  onSalvar: (novo: AiRuntimeOverride) => void;
}) {
  if (!aberto) return null;
  return (
    <AiConfigModalInner
      onFechar={onFechar}
      aiOverride={aiOverride}
      onSalvar={onSalvar}
    />
  );
}

function AiConfigModalInner({
  onFechar,
  aiOverride,
  onSalvar,
}: {
  onFechar: () => void;
  aiOverride: AiRuntimeOverride;
  onSalvar: (novo: AiRuntimeOverride) => void;
}) {
  const [provider, setProvider] = useState<AiRuntimeOverride["provider"]>(aiOverride.provider);
  const [apiKey, setApiKey] = useState(aiOverride.apiKey ?? "");
  const [model, setModel] = useState(aiOverride.model ?? "");
  const [statusEnv, setStatusEnv] = useState<{
    hasGeminiEnv: boolean;
    hasOpenAiEnv: boolean;
    hasOpenRouterEnv: boolean;
    hasGroqEnv?: boolean;
    hasDeepInfraEnv?: boolean;
    activeDefaultProvider: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/ai-status")
      .then((r) => r.json())
      .then((d) => setStatusEnv(d))
      .catch(() => undefined);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-semibold text-slate-900">Configurar Motor de IA</h2>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {statusEnv && (
            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">Status do .env no servidor:</p>
              <p className="mt-1">
                OpenAI: {statusEnv.hasOpenAiEnv ? "OK" : "Não"} · OpenRouter:{" "}
                {statusEnv.hasOpenRouterEnv ? "OK" : "Não"} · Groq:{" "}
                {statusEnv.hasGroqEnv ? "OK" : "Não"} · DeepInfra:{" "}
                {statusEnv.hasDeepInfraEnv ? "OK" : "Não"} · Gemini:{" "}
                {statusEnv.hasGeminiEnv ? "OK" : "Não"}
              </p>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Provedor
            </label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value as AiRuntimeOverride["provider"])}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
            >
              <option value="auto">Automático (usa .env com fallback entre provedores)</option>
              <option value="openai">OpenAI</option>
              <option value="openrouter">OpenRouter</option>
              <option value="groq">Groq</option>
              <option value="deepinfra">DeepInfra</option>
              <option value="gemini">Google Gemini</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Chave da API (opcional se já está no .env)
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIza... ou sk-..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Fica salva apenas na sessão do navegador (sessionStorage).
            </p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Modelo (opcional)
            </label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Ex: gemini-2.5-flash, gpt-4o-mini"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onFechar}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              onSalvar({ provider, apiKey: apiKey.trim(), model: model.trim() });
              onFechar();
            }}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Salvar configuração
          </button>
        </div>
      </div>
    </div>
  );
}
