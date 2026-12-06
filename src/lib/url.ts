import { CalcInput, DEFAULT_INPUT, MATERIALS, ML_INSTALLMENTS, MaterialId, MlInstallments } from "./calc";
import { CurrencyCode, isCurrency } from "./format";
import { applyParts, partsFromJson, partsToJson } from "./parts";

export type AppState = { input: CalcInput; currency: CurrencyCode };

/** Short keys keep share links readable. */
const KEYS: Record<keyof CalcInput, string> = {
  name: "n",
  modelSource: "ms",
  modelRef: "mr",
  description: "desc",
  material: "m",
  grams: "g",
  pricePerKg: "pk",
  hours: "h",
  minutes: "mi",
  parts: "pz",
  watts: "w",
  kwhPrice: "kwh",
  printerPrice: "pp",
  printerLifeHours: "vu",
  failureRate: "f",
  laborRate: "lr",
  laborHours: "lh",
  extras: "ex",
  extrasNote: "exn",
  extrasMarkup: "exm",
  multiplier: "x",
  quantity: "q",
  vatEnabled: "iva",
  vatRate: "ivap",
  mlEnabled: "ml",
  mlCommission: "mlc",
  mlInstallments: "mli",
  mlFeesVat: "mliva",
};

export function encodeState(s: AppState): string {
  const p = new URLSearchParams();
  for (const [field, key] of Object.entries(KEYS) as [keyof CalcInput, string][]) {
    if (field === "parts") {
      if (s.input.parts.length > 0) p.set(key, partsToJson(s.input.parts));
      continue;
    }
    const v = s.input[field];
    if (v === DEFAULT_INPUT[field]) continue;
    if (v === "" || v === undefined) continue;
    p.set(key, typeof v === "boolean" ? (v ? "1" : "0") : String(v));
  }
  if (s.currency !== "ARS") p.set("c", s.currency);
  return p.toString();
}

export function decodeState(params: URLSearchParams): Partial<AppState> {
  if ([...params.keys()].length === 0) return {};
  const input: CalcInput = { ...DEFAULT_INPUT };
  for (const [field, key] of Object.entries(KEYS) as [keyof CalcInput, string][]) {
    const raw = params.get(key);
    if (raw === null) continue;
    if (field === "parts") {
      input.parts = partsFromJson(raw);
    } else if (field === "name" || field === "extrasNote") {
      input[field] = raw.slice(0, 120);
    } else if (field === "modelRef") {
      input.modelRef = raw.slice(0, 500);
    } else if (field === "description") {
      input.description = raw.slice(0, 2000);
    } else if (field === "modelSource") {
      if (raw === "own" || raw === "downloaded") input.modelSource = raw;
    } else if (field === "material") {
      if (MATERIALS.some((m) => m.id === raw)) input.material = raw as MaterialId;
    } else if (field === "mlInstallments") {
      if (ML_INSTALLMENTS.some((o) => o.id === raw)) input.mlInstallments = raw as MlInstallments;
    } else if (typeof DEFAULT_INPUT[field] === "boolean") {
      if (raw === "1" || raw === "0") (input as Record<string, unknown>)[field] = raw === "1";
    } else {
      const n = Number(raw);
      if (Number.isFinite(n) && n >= 0) (input as Record<string, unknown>)[field] = n;
    }
  }
  const c = params.get("c");
  return { input: applyParts(input, input.parts), currency: c && isCurrency(c) ? c : "ARS" };
}
