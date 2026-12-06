import { describe, expect, it } from "vitest";
import { DEFAULT_INPUT, calculate } from "./calc";
import { csvToQuotes, quotesToCsv } from "./csv";
import { applyParts, newPart, partsFromJson, partsToJson } from "./parts";
import { defaultPrinter, printerFields } from "./printers";
import { normalizeQuote, stripPrinter, withPrinter } from "./quotes";
import { decodeState, encodeState } from "./url";

const plain = (parts: { name: string; grams: number; hours: number; minutes: number }[]) =>
  parts.map(({ name, grams, hours, minutes }) => ({ name, grams, hours, minutes }));

const twoPlates = [
  newPart({ name: "Base", grams: 120, hours: 3, minutes: 40 }),
  newPart({ name: "Tapa", grams: 80.5, hours: 2, minutes: 35 }),
];

describe("parts", () => {
  it("sums grams and time, carrying minutes into hours", () => {
    const i = applyParts(DEFAULT_INPUT, twoPlates);
    expect(i.parts).toHaveLength(2);
    expect(i.grams).toBe(200.5);
    expect(i.hours).toBe(6);
    expect(i.minutes).toBe(15);
    expect(calculate(i).printHours).toBeCloseTo(6.25);
  });

  it("counts empty fields as zero in the totals", () => {
    const i = applyParts(DEFAULT_INPUT, [newPart({ grams: 50, hours: 1, minutes: 0 }), newPart()]);
    expect(i.grams).toBe(50);
    expect(i.hours).toBe(1);
    expect(i.minutes).toBe(0);
  });

  it("goes back to a plain model when one part is left", () => {
    const i = applyParts(applyParts(DEFAULT_INPUT, twoPlates), [twoPlates[1]]);
    expect(i.parts).toEqual([]);
    expect(i.grams).toBe(80.5);
    expect(i.hours).toBe(2);
    expect(i.minutes).toBe(35);
  });

  it("drops junk from stored parts", () => {
    expect(partsFromJson("nope")).toEqual([]);
    expect(partsFromJson('{"g":1}')).toEqual([]);
    const [p] = partsFromJson(JSON.stringify([{ n: "x".repeat(100), g: -1, h: "2", m: 10 }]));
    expect(p.name).toHaveLength(60);
    expect(p.grams).toBeNaN();
    expect(p.hours).toBeNaN();
    expect(p.minutes).toBe(10);
  });

  it("round-trips through share links, with totals from the parts", () => {
    const input = applyParts({ ...DEFAULT_INPUT, name: "Lámpara" }, twoPlates);
    const back = decodeState(new URLSearchParams(encodeState({ input, currency: "ARS" }))).input!;
    expect(plain(back.parts)).toEqual(plain(twoPlates));
    expect(back.grams).toBe(200.5);
    expect(back.hours).toBe(6);
    expect(back.minutes).toBe(15);
    // A plain model adds nothing to the link.
    expect(encodeState({ input: DEFAULT_INPUT, currency: "ARS" })).toBe("");
  });

  it("lets the parts win over stale totals in a link", () => {
    const qs = `g=1&h=0&mi=1&pz=${encodeURIComponent(partsToJson(twoPlates))}`;
    expect(decodeState(new URLSearchParams(qs)).input!.grams).toBe(200.5);
  });

  it("round-trips through CSV", () => {
    const printer = defaultPrinter("11111111-1111-4111-8111-111111111111", 1_700_000_000_000);
    const input = stripPrinter(applyParts(DEFAULT_INPUT, twoPlates));
    const quote = normalizeQuote({
      id: "q1",
      createdAt: 1_760_000_000_000,
      name: "Lámpara",
      currency: "ARS",
      printerId: printer.id,
      printerName: printer.name,
      input,
      result: calculate(withPrinter(input, printerFields(printer))),
    });
    const { quotes, errors } = csvToQuotes(quotesToCsv([quote], [printer]), [printer]);
    expect(errors).toEqual([]);
    expect(plain(quotes[0].input.parts)).toEqual(plain(twoPlates));
    expect(quotes[0].input.grams).toBe(200.5);
    expect(quotes[0].result.printHours).toBeCloseTo(6.25);

    // The column was called "piezas" at first.
    const legacy = csvToQuotes(quotesToCsv([quote], [printer]).replace("placas", "piezas"), [printer]);
    expect(plain(legacy.quotes[0].input.parts)).toEqual(plain(twoPlates));
  });

  it("reads quotes saved before parts existed", () => {
    const old: Record<string, unknown> = { ...DEFAULT_INPUT, grams: 70 };
    delete old.parts;
    const q = normalizeQuote({ id: "q1", createdAt: 1, input: old, result: null });
    expect(q.input.parts).toEqual([]);
    expect(q.input.grams).toBe(70);
  });
});
