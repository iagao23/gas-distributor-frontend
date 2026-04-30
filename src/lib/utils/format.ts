const BR_LOCALE = "pt-BR";
const SP_TZ = "America/Sao_Paulo";

export function formatBRL(value: number): string {
  return new Intl.NumberFormat(BR_LOCALE, {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatDataBR(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(BR_LOCALE, { timeZone: SP_TZ });
}

export function formatDataHoraBR(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(BR_LOCALE, {
    timeZone: SP_TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatTelefone(tel: string): string {
  const digits = tel.replace(/\D/g, "");
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return tel;
}

export function localDatetimeToUtc(local: string): string {
  if (!local) return "";
  return new Date(local).toISOString();
}
