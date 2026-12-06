import type { CalcInput, Part } from "./calc";

export const MAX_PARTS = 50;
const NAME_MAX = 60;

export function newPart(values: Partial<Omit<Part, "id">> = {}): Part {
  return { id: Math.random().toString(36).slice(2, 10), name: "", grams: NaN, hours: NaN, minutes: NaN, ...values };
}

const pos = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);
const round2 = (v: number) => Math.round(v * 100) / 100;

/**
 * Sets the parts and makes grams and time their sum, so everything that reads
 * the totals keeps working. A single part left is a plain model again.
 */
export function applyParts(input: CalcInput, parts: Part[]): CalcInput {
  if (parts.length === 0) return { ...input, parts: [] };
  if (parts.length === 1) {
    const [p] = parts;
    return { ...input, parts: [], grams: p.grams, hours: p.hours, minutes: p.minutes };
  }
  const totalMinutes = parts.reduce((s, p) => s + pos(p.hours) * 60 + pos(p.minutes), 0);
  const hours = Math.floor(totalMinutes / 60);
  return {
    ...input,
    parts,
    grams: round2(parts.reduce((s, p) => s + pos(p.grams), 0)),
    hours,
    minutes: round2(totalMinutes - hours * 60),
  };
}

/** Parts from any stored or shared shape; bad numbers become empty fields. */
export function normalizeParts(raw: unknown): Part[] {
  if (!Array.isArray(raw)) return [];
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : NaN);
  return raw.slice(0, MAX_PARTS).map((item) => {
    const r = (item ?? {}) as Record<string, unknown>;
    return newPart({
      name: typeof r.name === "string" ? r.name.slice(0, NAME_MAX) : "",
      grams: n(r.grams),
      hours: n(r.hours),
      minutes: n(r.minutes),
    });
  });
}

/** Compact JSON for share links and CSV: [{"n":"Base","g":120,"h":3,"m":20}]. */
export function partsToJson(parts: Part[]): string {
  const v = (x: number) => (Number.isFinite(x) ? x : null);
  return JSON.stringify(
    parts.map((p) => ({ ...(p.name.trim() ? { n: p.name.trim() } : {}), g: v(p.grams), h: v(p.hours), m: v(p.minutes) })),
  );
}

export function partsFromJson(text: string): Part[] {
  if (!text.trim()) return [];
  try {
    const raw: unknown = JSON.parse(text);
    if (!Array.isArray(raw)) return [];
    return normalizeParts(
      raw.map((p) => {
        const r = (p ?? {}) as Record<string, unknown>;
        return { name: r.n, grams: r.g, hours: r.h, minutes: r.m };
      }),
    );
  } catch {
    return [];
  }
}

export function partTime(p: Pick<Part, "hours" | "minutes">): number {
  return pos(p.hours) + pos(p.minutes) / 60;
}
