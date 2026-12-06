"use client";

import type { Part } from "@/lib/calc";
import { hoursLabel } from "@/lib/format";
import { MAX_PARTS, newPart } from "@/lib/parts";
import { NumberField, TextField } from "./fields";
import { ChevronIcon } from "./icons";

type Props = {
  parts: Part[];
  onChange: (parts: Part[]) => void;
  /** Totals, as the form already summed them. */
  grams: number;
  printHours: number;
  open: boolean;
  onToggle: (open: boolean) => void;
};

/** Weight and time per plate, for a model printed in several plates. Folds down to the totals. */
export function PartsEditor({ parts, onChange, grams, printHours, open, onToggle }: Props) {
  const update = (id: string, patch: Partial<Part>) => onChange(parts.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  return (
    <details
      className="group/parts sm:col-span-2"
      open={open}
      onToggle={(e) => onToggle((e.currentTarget as HTMLDetailsElement).open)}
    >
      <summary className="flex cursor-pointer list-none items-baseline gap-3 rounded-md -mx-2 px-2 py-1 hover:bg-ticket/70 [&::-webkit-details-marker]:hidden">
        <h3 className="shrink-0 text-sm font-semibold">Placas</h3>
        <span className="num min-w-0 truncate text-sm text-ink-2" aria-live="polite">
          {parts.length} placas, {grams} g, {hoursLabel(printHours)}
        </span>
        <ChevronIcon className="ml-auto shrink-0 self-center text-ink-3 transition-transform group-open/parts:rotate-180" />
      </summary>
      <div className="mt-3 space-y-3">
        {parts.map((p, i) => (
          <fieldset key={p.id} className="rounded-lg border border-line bg-ticket/60 p-3">
            <legend className="sr-only">Placa {i + 1}</legend>
            <div className="flex items-end gap-2">
              <TextField
                label={`Placa ${i + 1}`}
                value={p.name}
                onChange={(name) => update(p.id, { name })}
                placeholder="Base, tapa, soporte…"
                maxLength={60}
                className="min-w-0 flex-1"
              />
              <button
                type="button"
                className="btn px-3 py-2.5"
                aria-label={`Quitar placa ${i + 1}${p.name.trim() ? ` (${p.name.trim()})` : ""}`}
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
        <button
          type="button"
          className="text-sm font-medium text-accent-ink hover:underline disabled:opacity-50 disabled:no-underline"
          disabled={parts.length >= MAX_PARTS}
          onClick={() => onChange([...parts, newPart()])}
        >
          + Agregar placa
        </button>
      </div>
    </details>
  );
}
