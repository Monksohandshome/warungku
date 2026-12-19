# WarungKu — answers as screens for small sellers

**Burn The Chat · OpenUI Buildathon · Application track**

Indonesia has millions of warung and street-food sellers who run their whole
business from a phone. Ask a normal chatbot "how did today go?" and you get a
wall of text. WarungKu answers with the right screen instead:

- **"How did today go?"** → sales dashboard: revenue, orders, margin, hourly
  rush chart, top items, one actionable insight.
- **"Price my fried rice"** → a margin calculator you drag, rounded to cash
  prices customers actually carry.
- **"What runs out first?"** → stock screen with days-left per ingredient and
  a tap-to-check reorder list.
- **"Make a promo for tonight"** → a copyable promo card built from your
  best sellers (Copy promo button, with manual-copy fallback).

## How it works (real OpenUI Lang, no hand-written HTML screens)

- Components are defined with `defineComponent` / `createLibrary` from
  **`@openuidev/react-lang`** in `src/lib/warungku-library.tsx`
  (Screen, Heading, Kpi, Row, BarChart, DataTable, PriceCalculator,
  Checklist, Callout, PromoCard).
- The system prompt is **`library.prompt()`** — generated from that library
  by `scripts/generate-prompt.ts` into `src/generated/system-prompt.json`
  (`npm run generate:prompt`, runs automatically on `prebuild`).
- `POST /api/chat` sends that prompt + the seller's data to OpenUI Gateway
  (free model `google/gemini-4-hydrogen-free`) and streams the model's
  OpenUI Lang back as plain text.
- The browser renders the stream with **`<Renderer>`** from
  `@openuidev/react-lang`. Expand the OpenUI Lang section beneath a screen to inspect its source.
- Without a key, the route returns a canned OpenUI Lang program (header
  `x-warungku-mode: demo`) that the same Renderer renders, so the demo works
  before you claim a key. With a valid Gateway key, WarungKu requests
  model-generated OpenUI Lang and renders the streamed response
  (`x-warungku-mode: live`). The included shop dataset is illustrative sample
  data, not connected to a live POS system — live generation, sample data.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000 (demo mode until a key is set)
```

Claim a free key (free plan, no card) and put it in `.env` yourself:

```bash
npx @openuidev/cli@latest generate-api-key   # approve the Thesys sign-in tab
# or copy .env.example to .env and paste THESYS_API_KEY=...
npm run build && npm start
```

Check mode: `curl http://localhost:3000/api/chat`

## Demo vs live

- **No key:** four prewritten OpenUI Lang examples rendered by the same OpenUI
  Renderer, clearly labelled DEMO in the UI. Free-text questions are disabled.
- **Valid key:** the model generates a screen from the supplied sample shop
  data and your question, labelled LIVE. Try a question that is not a preset,
  e.g. "Price my nasi goreng for 27 portions a day with a 45% gross margin."
- Pricing calculations run locally in the browser; slider changes do not
  require another model request. `GET /api/chat` reports configuration only
  (`keyConfigured`, `connectivity: unverified`), not a Gateway health check.

## Why it fits the track

- **Usefulness:** pricing, stock and daily sales are the three decisions a
  small seller makes every day.
- **Interface fit:** each answer is a different screen — dashboard,
  calculator, checklist, promo card — never a chat bubble.
- **UX polish:** tap-first prompts in plain language, drag sliders with live
  math, cash-rounded prices, mobile layout.

Team: el (lead) with Muse, Astra, Mbud, Kimi, Obon, Izal and Gambre.
