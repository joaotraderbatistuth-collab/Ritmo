/* Área: formatação e tempo — dinheiro, datas do dia da
   simulação, durações e rótulos curtos usados por todas as
   áreas. Separado do App.tsx na reorganização por áreas
   (bastidores para o sócio): funções puras, sem estado e sem
   tela; qualquer área importa daqui sem importar o App. */

export function formatBrazilianReal(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function sessionCountLabel(count: number): string {
  return `${count} ${count === 1 ? "sessão" : "sessões"}`;
}

export function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function focusDateLabel(iso: string, refKey?: string): string {
  const d = new Date(iso);
  if (refKey && dateKey(d) === refKey) return "hoje";
  if (!refKey && d.toDateString() === new Date().toDateString()) return "hoje";
  return d.toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace(".", "");
}

export function dateKey(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/* ---------- tempo da simulação: o dia de hoje é o simDate ---------- */

export function addDaysKey(key: string, days: number): string {
  const d = new Date(`${key}T12:00:00`);
  d.setDate(d.getDate() + days);
  return dateKey(d);
}

export function isMondayKey(key: string): boolean {
  return new Date(`${key}T12:00:00`).getDay() === 1;
}

export function simulationDateLabel(key: string): string {
  const d = new Date(`${key}T12:00:00`);
  const weekday = d.toLocaleDateString("pt-BR", { weekday: "long" });
  const rest = d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
  return `${weekday}, ${rest}`;
}

/* ---------- atividades: formatação e resumo semana/mês ---------- */

export function formatKm(km: number): string {
  return `${km.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} km`;
}

export function formatDurationSec(totalSec: number): string {
  const sec = Math.round(totalSec);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const rest = sec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(rest)}` : `${m}:${pad(rest)}`;
}

export function formatDurationShort(totalSec: number): string {
  const min = Math.round(totalSec / 60);
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)}h${String(min % 60).padStart(2, "0")}min`;
}

export function formatSignedBrazilianReal(value: number): string {
  return value < 0 ? `−${formatBrazilianReal(Math.abs(value))}` : `+${formatBrazilianReal(value)}`;
}
