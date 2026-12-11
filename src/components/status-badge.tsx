const ESTILOS: Record<string, string> = {
  pendente: "bg-amber-50 text-amber-700 ring-amber-200",
  aprovada: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  revisar: "bg-sky-50 text-sky-700 ring-sky-200",
  descartada: "bg-slate-100 text-slate-500 ring-slate-200",
  facil: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  media: "bg-amber-50 text-amber-700 ring-amber-200",
  dificil: "bg-rose-50 text-rose-700 ring-rose-200",
};

export function StatusBadge({ status, label }: { status: string; label: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        ESTILOS[status] ?? "bg-slate-100 text-slate-600 ring-slate-200"
      }`}
    >
      {label}
    </span>
  );
}

export function DificuldadeBadge({ dificuldade, label }: { dificuldade: string; label: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        ESTILOS[dificuldade] ?? "bg-slate-100 text-slate-600 ring-slate-200"
      }`}
    >
      {label}
    </span>
  );
}