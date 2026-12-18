"use client";
import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { WARUNGKU_EXAMPLES } from "./warungku-data";

const rp = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");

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
    ingredientCost: z.number().describe("Ingredient cost per portion in Rupiah"),
    packaging: z.number().describe("Packaging cost per portion in Rupiah"),
    marginPct: z.number().describe("Target gross margin percent, 10-70"),
    portionsPerDay: z.number(),
  }),
  // Uncontrolled sliders + DOM math: keeps this module importable from the
  // server route (library.prompt()) as well as the client Renderer.
  component: ({ props }) => {
    const calc = (form: HTMLFormElement) => {
      const get = (name: string) =>
        Number((form.elements.namedItem(name) as HTMLInputElement).value);
      const ing = get("ing"), pack = get("pack"), mar = get("mar"), por = get("por");
      const price = Math.ceil((ing + pack) / (1 - mar / 100) / 500) * 500;
      const set = (id: string, text: string) => {
        const el = form.querySelector(`[data-out="${id}"]`);
        if (el) el.textContent = text;
      };
      set("ingV", rp(ing)); set("packV", rp(pack));
      set("marV", `${mar}%`); set("porV", `${por}`);
      set("price", rp(price));
      set("profit", `Profit ${rp(price - ing - pack)}/portion · ${rp((price - ing - pack) * por)}/day at ${por} portions.`);
    };
    const price0 = Math.ceil((props.ingredientCost + props.packaging) / (1 - props.marginPct / 100) / 500) * 500;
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
          <div className="wk-big" data-out="price">{rp(price0)}</div>
          <p data-out="profit">
            Profit {rp(price0 - props.ingredientCost - props.packaging)}/portion ·{" "}
            {rp((price0 - props.ingredientCost - props.packaging) * props.portionsPerDay)}/day at {props.portionsPerDay} portions.
          </p>
          <p className="wk-sub">Rounded to a price customers actually carry in cash.</p>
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
  description: "Ready-to-post promo card built from best sellers",
  props: z.object({
    badge: z.string().describe("e.g. TONIGHT ONLY · 18:00–21:00"),
    headline: z.string().describe("Bundle name, e.g. Nasi Goreng + Es Teh"),
    price: z.string(),
    wasPrice: z.string().optional(),
    cta: z.string().describe("Call to action, e.g. Order on WhatsApp"),
    note: z.string().optional(),
  }),
  component: ({ props }) => (
    <div className="wk-card wk-promo">
      <span className="wk-pill">{props.badge}</span>
      <h2>{props.headline}</h2>
      <div className="wk-big">{props.price}</div>
      {props.wasPrice ? <p><s>{props.wasPrice}</s></p> : null}
      <button className="wk-go" type="button">{props.cta}</button>
      {props.note ? <p className="wk-sub">{props.note}</p> : null}
    </div>
  ),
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
      "Pricing question -> Screen with Heading, PriceCalculator, Callout; suggested price rounded up to nearest Rp500.",
      "Stock question -> Screen with Heading, DataTable with status dots, Checklist reorder, Callout.",
      "Promo request -> Screen with Heading and PromoCard built from the two best sellers.",
      "Never emit markdown fences or prose outside the OpenUI Lang program.",
    ],
    examples: WARUNGKU_EXAMPLES,
  });
}
