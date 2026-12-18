// Shared OpenUI Lang examples + seller data (server route + client library).

export const WARUNGKU_EXAMPLES = [
  `root = Screen([header, kpis, chart, topItems, insight])
header = Heading("Today at Warung Bu Sari", "Dinner rush is 2.1x lunch — prep rice before 18:30")
kpis = Row([Kpi("Revenue", "Rp1.284.000", "+18% vs yesterday"), Kpi("Orders", "96", "peak 19:00"), Kpi("Avg basket", "Rp13.375", "es teh in 61%"), Kpi("Gross margin", "41%", "+3 pts")])
chart = BarChart("Orders by hour", ["11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"], [8, 14, 22, 31, 18, 26, 34, 21])
topItems = DataTable("Top items", ["Item", "Sold", "Revenue"], [["Nasi goreng", "34", "Rp510.000"], ["Es teh", "58", "Rp290.000"], ["Mie ayam", "21", "Rp315.000"]])
insight = Callout("Es teh rides along with 61% of orders — bundle it at dinner instead of discounting the main dish.")`,
  `root = Screen([header, calculator, verdict])
header = Heading("Price my fried rice", "Drag anything — the screen does the math")
calculator = PriceCalculator("Nasi goreng", 6500, 1200, 40, 35)
verdict = Callout("Sell at Rp15.000 — margin holds even if egg prices rise 10%.")`,
  `root = Screen([header, stock, reorder, why])
header = Heading("What runs out first?", "Days-left from your last 14 days of sales")
stock = DataTable("Stock", ["Ingredient", "Left", "Days", "Status"], [["Eggs", "1.2 kg", "0.8", "🔴 order today"], ["Rice", "6 kg", "1.5", "🟠 tomorrow"], ["Chili", "0.9 kg", "2.2", "🟠 tomorrow"], ["Cooking oil", "9 L", "6", "🟢 fine"], ["Tea", "1.4 kg", "9", "🟢 fine"]])
reorder = Checklist("Reorder list (tap to check)", ["Eggs 5 kg — Rp135.000", "Rice 10 kg — Rp145.000", "Chili 2 kg — Rp76.000"], "Total Rp356.000 · fits today's revenue 3.6x over")
why = Callout("Order eggs today: at tonight's rush pace you run out before 20:00.")`,
  `root = Screen([header, promo])
header = Heading("Make a promo for tonight", "Built from your two best sellers")
promo = PromoCard("TONIGHT ONLY · 18:00–21:00", "Nasi Goreng + Es Teh", "Rp17.000", "Rp20.000", "Order on WhatsApp", "Bundle clears eggs before they run low.")`,
];


export const SELLER_DATA =
  "Seller data (Warung Bu Sari, today): revenue Rp1.284.000 (+18%), 96 orders, avg basket Rp13.375, gross margin 41%. " +
  "Orders by hour 11:00-18:00: 8,14,22,31,18,26,34,21. Top items: Nasi goreng 34 sold Rp510.000, Es teh 58 Rp290.000, Mie ayam 21 Rp315.000. " +
  "Nasi goreng costs: ingredients Rp6.500, packaging Rp1.200, target margin 40%, 35 portions/day. " +
  "Stock: Eggs 1.2kg (0.8 days), Rice 6kg (1.5), Chili 0.9kg (2.2), Cooking oil 9L (6), Tea 1.4kg (9). " +
  "Reorder prices: Eggs 5kg Rp135.000, Rice 10kg Rp145.000, Chili 2kg Rp76.000.";
