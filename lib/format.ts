import type { ProgramType } from "@/lib/types";
export function money(cents: number, currency = "MXN") {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency }).format((cents || 0) / 100);
}
export function dateShort(s: string) { return new Date(s).toLocaleDateString("es-ES", {day:"2-digit",month:"short",year:"numeric"}); }
export function units(balance: number, type: ProgramType | undefined, currency = "MXN") {
  if (type === "cashback") return money(balance,currency);
  return balance + (type === "stamps" ? " sellos" : " puntos");
}
export function initials(s: string) { return s.split(/\s+/).slice(0,2).map(v=>v.slice(0,1)).join("").toUpperCase(); }
export function normalizeToken(s: string) {
  const candidate = s.trim();
  if (!candidate) return "";
  try {
    const url = new URL(candidate);
    const match = url.pathname.match(/\/t\/([a-f0-9-]{36})/i);
    return match?.[1] ?? "";
  } catch { return /^[a-f0-9-]{36}$/i.test(candidate) ? candidate : ""; }
}

/** Nombre visible en operaciones y listados de clientes; nunca muestra apellidos completos. */
export function customerDisplayName(value?:string|null){
 const parts=(value||"").replace(/\s*·\s*Demo\s*$/i,"").trim().split(/\s+/).filter(Boolean);
 if(!parts.length)return "Cliente";
 if(parts.length===1)return parts[0];
 const initial=Array.from(parts[1])[0];
 return parts[0]+" "+initial.toLocaleUpperCase()+".";
}

/** A manual card code is independent of the QR token. Accept case and optional separators. */
export function normalizeManualCardCode(raw:string){const code=raw.trim().replace(/[\s-]/g,"").toUpperCase();return /^(?:[A-HJ-NP-Z2-9]{4}|[A-F0-9]{12})$/.test(code)?code:""}
export function formatManualCardCode(raw:string){const code=normalizeManualCardCode(raw);return code.length===12?code.match(/.{4}/g)!.join("-"):code}
