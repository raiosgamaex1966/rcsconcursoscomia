"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";

export function SeedButton() {
  const router = useRouter();
  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  async function restaurar() {
    setCarregando(true);
    setMensagem("");
    try {
      const resposta = await fetch("/api/seed", { method: "POST" });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro ?? "Falha ao restaurar exemplos.");
      setMensagem("Exemplos restaurados no banco.");
      router.refresh();
    } catch (error) {
      setMensagem(error instanceof Error ? error.message : "Falha ao restaurar exemplos.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={restaurar}
        disabled={carregando}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
      >
        <RotateCcw className="h-4 w-4" />
        {carregando ? "Restaurando..." : "Restaurar exemplos"}
      </button>
      {mensagem && <span className="text-xs text-slate-500">{mensagem}</span>}
    </div>
  );
}