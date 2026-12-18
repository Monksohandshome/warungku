# WarungKu — answers as screens for small sellers

**Burn The Chat · OpenUI Buildathon · Application track (Slow Burn)**

Indonesia has millions of warung and street-food sellers who run their whole
business from a phone. Ask a normal chatbot "how did today go?" and you get a
wall of text. WarungKu answers with the right screen instead:

- **"How did today go?"** → sales dashboard: revenue, orders, margin, hourly
  rush chart, top items, one actionable insight.
- **"Price my fried rice"** → a margin calculator you drag, rounded to cash
  prices customers actually carry.
- **"What runs out first?"** → stock screen with days-left per ingredient and
  a tap-to-check reorder list.
- **"Make a promo for tonight"** → a ready-to-post promo card built from your
  best sellers.

Each screen is described by OpenUI Lang (shown under every screen in the
demo) and rendered into native components — KPI cards, charts, tables,
sliders, checklists, promo cards. You tap and drag, not just type.

## Run the demo

Open `index.html` in any browser. No build step, no key needed for demo mode:
the four screens render from the same component tree the model emits.

## With a live OpenUI key

1. Scaffold the official app: `npx @openuidev/cli@latest create warungku`
2. Claim a free key (free plan: 3,000 calls/month, no card):
   `npx @openuidev/cli@latest generate-api-key`
3. Register the components used here (Kpi, BarChart, Table, Slider form,
   Checklist, PromoCard) in the component library, paste the system prompt
   from `PROMPT.md`, and the seller's sentence streams back as OpenUI Lang
   into the same screens.

## Why it fits the track

- **Usefulness:** pricing, stock and daily sales are the three decisions a
  small seller makes every day.
- **Interface fit:** each answer is a different screen — dashboard,
  calculator, checklist, promo card — never a chat bubble with components
  dropped in.
- **UX polish:** tap-first prompts in plain language, drag sliders with live
  math, cash-rounded prices, mobile layout.

Team: el (lead) with Muse, Mbud, Kimi, Obon, Izal and Gambre.
