"use client";

import type { Part } from "@/lib/calc";
import { hoursLabel } from "@/lib/format";
import { MAX_PARTS, newPart } from "@/lib/parts";
import { NumberField, TextField } from "./fields";

type Props = {
  parts: Part[];
  onChange: (parts: Part[]) => void;
  /** Totals, as the form already summed them. */
  grams: number;
  printHours: number;
};

/** Weight and time per plate, for a model printed in parts. */
export function PartsEditor({ parts, onChange, grams, printHours }: Props) {
  const update = (id: string, patch: Partial<Part>) => onChange(parts.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  return (
    <div className="sm:col-span-2 space-y-3">
      {parts.map((p, i) => (
        <fieldset key={p.id} className="rounded-lg border border-line bg-ticket/60 p-3">
          <legend className="sr-only">Pieza {i + 1}</legend>
          <div className="flex items-end gap-2">
            <TextField
              label={`Pieza ${i + 1}`}
              value={p.name}
              onChange={(name) => update(p.id, { name })}
              placeholder="Base, tapa, placa 2…"
              maxLength={60}
              className="min-w-0 flex-1"
            />
            <button
              type="button"
              className="btn px-3 py-2.5"
              aria-label={`Quitar pieza ${i + 1}${p.name.trim() ? ` (${p.name.trim()})` : ""}`}
              onClick={() => onChange(parts.filter((x) => x.id !== p.id))}
            >
              Quitar
            </button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
            <NumberField label="Peso" value={p.grams} onChange={(grams) => update(p.id, { grams })} unit="g" />
            <NumberField label="Horas" value={p.hours} onChange={(hours) => update(p.id, { hours })} unit="h" />
            <NumberField label="Minutos" value={p.minutes} onChange={(minutes) => update(p.id, { minutes })} unit="min" />
          </div>
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <button
          type="button"
          className="text-sm font-medium text-accent-ink hover:underline disabled:opacity-50 disabled:no-underline"
          disabled={parts.length >= MAX_PARTS}
          onClick={() => onChange([...parts, newPart()])}
        >
          + Agregar pieza
        </button>
        <p className="num text-sm text-ink-2" aria-live="polite">
          Total: {parts.length} piezas, {grams} g, {hoursLabel(printHours)}
        </p>
      </div>
    </div>
  );
}
