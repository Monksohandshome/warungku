"use client";
import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { useState } from "react";
import { z } from "zod/v4";
import { WARUNGKU_EXAMPLES } from "./warungku-data";

const rp = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");

// Single pricing formula for initial render + slider updates. Integer-safe
// rounding up to the nearest Rp500 cash price (avoids float ceil overshoot).
export function calculatePrice(ing: number, pack: number, mar: number, por: number) {
  const cost = ing + pack;
  const price = Math.ceil((cost * 100) / ((100 - mar) * 500)) * 500;
  const grossProfit = price - cost;
  return {
    cost,
    price,
    grossProfit,
    dailyGrossProfit: grossProfit * por,
    actualMargin: price > 0 ? (grossProfit / price) * 100 : 0,
  };
}

export const Heading = defineComponent({
  name: "Heading",
  description: "Screen title with an optional one-line subtitle",
  props: z.object({
    title: z.string().describe("Short screen title"),
    subtitle: z.string().optional().describe("One plain-language line under the title"),
  }),
  component: ({ props }) => (
    <div>
      <h1 className="wk-h1">{props.title}</h1>
      {props.subtitle ? <p className="wk-sub">{props.subtitle}</p> : null}
    </div>
  ),
});

export const Kpi = defineComponent({
  name: "Kpi",
  description: "One big number card: label, value, optional delta note",
  props: z.object({
    label: z.string(),
    value: z.string().describe("Formatted value, e.g. Rp1.284.000"),
    note: z.string().optional().describe("Small note, e.g. +18% vs yesterday"),
  }),
  component: ({ props }) => (
    <div className="wk-card wk-kpi">
      <small>{props.label}</small>
      <b>{props.value}</b>
      {props.note ? <span>{props.note}</span> : null}
    </div>
  ),
});

export const Row = defineComponent({
  name: "Row",
  description: "Horizontal row of Kpi cards",
  props: z.object({ children: z.array(Kpi.ref) }),
  component: ({ props, renderNode }) => (
    <div className="wk-kpis">{props.children.map((c, i) => <div key={i}>{renderNode(c)}</div>)}</div>
  ),
});

export const BarChart = defineComponent({
  name: "BarChart",
  description: "Bar chart of orders per hour",
  props: z.object({
    title: z.string(),
    labels: z.array(z.string()),
    values: z.array(z.number()),
  }),
  component: ({ props }) => {
    const max = Math.max(...props.values, 1);
    return (
      <div className="wk-card">
        <h3>{props.title}</h3>
        {props.values.map((v, i) => (
          <div className="wk-bar-row" key={i}>
            <span>{props.labels[i] ?? ""}</span>
            <div className="wk-bar"><i style={{ width: `${(v / max) * 100}%` }} /></div>
            <b>{v}</b>
          </div>
        ))}
      </div>
    );
  },
});

export const DataTable = defineComponent({
  name: "DataTable",
  description: "Table with header row and string cells; status cells may start with a colored dot emoji",
  props: z.object({
    title: z.string(),
    headers: z.array(z.string()),
    rows: z.array(z.array(z.string())),
  }),
  component: ({ props }) => (
    <div className="wk-card">
      <h3>{props.title}</h3>
      <table className="wk-table">
        <thead><tr>{props.headers.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>
          {props.rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  ),
});

export const PriceCalculator = defineComponent({
  name: "PriceCalculator",
  description: "Interactive margin calculator with drag sliders; suggested price rounded up to nearest Rp500 cash price",
  props: z.object({
    dish: z.string().describe("Dish name, e.g. Nasi goreng"),
    ingredientCost: z.number().int().min(3000).max(15000).describe("Ingredient cost per portion in Rupiah, 3000-15000; keep the user exact value"),
    packaging: z.number().int().min(0).max(4000).describe("Packaging cost per portion in Rupiah, 0-4000; keep the user exact value"),
    marginPct: z.number().int().min(10).max(70).describe("Target gross margin percent, 10-70"),
    portionsPerDay: z.number().int().min(5).max(120).describe("Portions per day, 5-120"),
  }),
  // Uncontrolled sliders + DOM math: keeps this module importable from the
  // server route (library.prompt()) as well as the client Renderer.
  component: ({ props }) => {
    const calc = (form: HTMLFormElement) => {
      const get = (name: string) =>
        Number((form.elements.namedItem(name) as HTMLInputElement).value);
      const ing = get("ing"), pack = get("pack"), mar = get("mar"), por = get("por");
      const r = calculatePrice(ing, pack, mar, por);
      const set = (id: string, text: string) => {
        const el = form.querySelector(`[data-out="${id}"]`);
        if (el) el.textContent = text;
      };
      set("ingV", rp(ing)); set("packV", rp(pack));
      set("marV", `${mar}%`); set("porV", `${por}`);
      set("price", rp(r.price));
      set("profit", `Gross profit ${rp(r.grossProfit)}/portion · ${rp(r.dailyGrossProfit)}/day at ${por} portions · actual margin ${r.actualMargin.toFixed(1)}%.`);
    };
    const r0 = calculatePrice(props.ingredientCost, props.packaging, props.marginPct, props.portionsPerDay);
    const slider = (label: string, name: string, out: string, shown: string,
      min: number, max: number, step: number, value: number) => (
      <label className="wk-slider">
        {label}: <b data-out={out}>{shown}</b>
        <input type="range" name={name} min={min} max={max} step={step} defaultValue={value} />
      </label>
    );
    return (
      <form className="wk-grid" onInput={(e) => calc(e.currentTarget)}>
        <div className="wk-card">
          <h3>Drag to price {props.dish}</h3>
          {slider("Ingredient cost / portion", "ing", "ingV", rp(props.ingredientCost), 3000, 15000, 250, props.ingredientCost)}
          {slider("Packaging", "pack", "packV", rp(props.packaging), 0, 4000, 100, props.packaging)}
          {slider("Target margin", "mar", "marV", `${props.marginPct}%`, 10, 70, 1, props.marginPct)}
          {slider("Portions / day", "por", "porV", `${props.portionsPerDay}`, 5, 120, 1, props.portionsPerDay)}
        </div>
        <div className="wk-card">
          <small>Suggested price</small>
          <div className="wk-big" data-out="price">{rp(r0.price)}</div>
          <p data-out="profit">
            Gross profit {rp(r0.grossProfit)}/portion · {rp(r0.dailyGrossProfit)}/day at{" "}
            {props.portionsPerDay} portions · actual margin {r0.actualMargin.toFixed(1)}%.
          </p>
          <p className="wk-sub">
            Rounded up to a cash-friendly Rp500 price. Based on ingredients and
            packaging only — excludes labor and overhead.
          </p>
        </div>
      </form>
    );
  },
});

export const Checklist = defineComponent({
  name: "Checklist",
  description: "Tap-to-check reorder list with a total line",
  props: z.object({
    title: z.string(),
    items: z.array(z.string()).describe("Each item with price, e.g. Eggs 5 kg — Rp135.000"),
    total: z.string().describe("Total line, e.g. Total Rp356.000"),
  }),
  component: ({ props }) => (
    <div className="wk-card">
      <h3>{props.title}</h3>
      {props.items.map((item, i) => (
        <label className="wk-check" key={i}>
          <input type="checkbox" /> {item}
        </label>
      ))}
      <p><b>{props.total}</b></p>
    </div>
  ),
});

export const Callout = defineComponent({
  name: "Callout",
  description: "One actionable insight in plain seller language",
  props: z.object({ text: z.string() }),
  component: ({ props }) => <div className="wk-card wk-callout">💡 {props.text}</div>,
});

export const PromoCard = defineComponent({
  name: "PromoCard",
  description: "Copyable promo card built from best sellers",
  props: z.object({
    badge: z.string().describe("e.g. TONIGHT ONLY · 18:00–21:00"),
    headline: z.string().describe("Bundle name, e.g. Nasi Goreng + Es Teh"),
    price: z.string(),
    wasPrice: z.string().optional(),
    cta: z.string().describe("Promo line included in the copied text, e.g. Message us to order!"),
    note: z.string().optional(),
  }),
  component: ({ props }) => {
    const [copied, setCopied] = useState(false);
    const [fallback, setFallback] = useState("");
    const text = [
      props.badge,
      props.headline,
      props.wasPrice ? `${props.price} (regular ${props.wasPrice})` : props.price,
      props.cta,
    ].join("\n");
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setFallback("");
      } catch {
        setFallback(text);
      }
    };
    return (
      <div className="wk-card wk-promo">
        <span className="wk-pill">{props.badge}</span>
        <h2>{props.headline}</h2>
        <div className="wk-big">{props.price}</div>
        {props.wasPrice ? <p><s>{props.wasPrice}</s></p> : null}
        <p>{props.cta}</p>
        <button className="wk-go" type="button" onClick={() => void copy()}>
          {copied ? "Copied!" : "Copy promo"}
        </button>
        {fallback ? (
          <textarea className="wk-input" readOnly value={fallback} rows={4} onFocus={(e) => e.target.select()} />
        ) : null}
        {props.note ? <p className="wk-sub">{props.note}</p> : null}
      </div>
    );
  },
});

const screenChild = z.union([
  Heading.ref, Row.ref, BarChart.ref, DataTable.ref,
  PriceCalculator.ref, Checklist.ref, Callout.ref, PromoCard.ref,
]);

export const Screen = defineComponent({
  name: "Screen",
  description: "Root screen: a vertical stack of WarungKu components. Every answer is exactly one Screen.",
  props: z.object({ children: z.array(screenChild) }),
  component: ({ props, renderNode }) => (
    <div className="wk-screen">
      {props.children.map((c, i) => <div key={i}>{renderNode(c)}</div>)}
    </div>
  ),
});

export const library = createLibrary({
  components: [
    Screen, Heading, Kpi, Row, BarChart, DataTable,
    PriceCalculator, Checklist, Callout, PromoCard,
  ],
  root: "Screen",
});

export function warungkuSystemPrompt(): string {
  return library.prompt({
    preamble:
      "You are WarungKu, an assistant for Indonesian small food sellers (warung). " +
      "Never answer with a paragraph when a screen fits. Emit OpenUI Lang only: exactly one Screen per request. " +
      "Use the seller's data given in the user message; prices in Rupiah formatted Rp1.284.000; " +
      "one actionable insight per screen in plain language a seller would use.",
    additionalRules: [
      "Sales/performance question -> Screen with Heading, Row of 4 Kpi, BarChart, DataTable, Callout.",
      "Pricing question -> Screen with Heading, PriceCalculator, Callout. Use explicit user values instead of sample defaults. Never put a fixed suggested price, profit estimate or margin guarantee in the Callout — the calculator computes all changing values.",
      "Pricing parameter priority: explicit values in the seller's current question override sample shop defaults and all examples. Preserve the shop's current values only for parameters the seller did not specify.",
      "Before emitting PriceCalculator, resolve its arguments independently in this exact order: dish, ingredientCost, packaging, marginPct, portionsPerDay. Use integer Rupiah amounts and integer percentage points, not decimal fractions.",
      "For nasi goreng, keeping current costs means ingredientCost 6500 and packaging 1200 unless the seller explicitly changes them. A requested daily portion count replaces the sample daily portion count. A requested target margin replaces the sample target margin.",
      "Treat examples as demonstrations of OpenUI Lang syntax, not as answers to copy. Never substitute example numbers for values explicitly requested by the seller. Output the interactive calculator itself, not a static price summary.",
      "Do not invent sales history, specific stockout times, cost breakdowns, customer purchase ratios, or profitability guarantees not present in the supplied data.",
      "Stock question -> Screen with Heading, DataTable with status dots, Checklist reorder, Callout.",
      "Promo request -> Screen with Heading and PromoCard built from the two best sellers.",
      "Never emit markdown fences or prose outside the OpenUI Lang program.",
    ],
    examples: WARUNGKU_EXAMPLES,
  });
}
