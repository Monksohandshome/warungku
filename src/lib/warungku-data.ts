// Shared OpenUI Lang examples + seller data (server route + client library).
// Illustrative sample shop data (Warung Bu Sari) — internally consistent:
// hourly orders 6+10+14+8+7+9+17+25 = 96, peak 18:00, Rp1.284.000/96 = Rp13.375.

export const WARUNGKU_EXAMPLES = [
  `root = Screen([header, kpis, chart, topItems, insight])
header = Heading("Today at Warung Bu Sari", "18:00 was your busiest hour — 25 orders")
kpis = Row([Kpi("Revenue", "Rp1.284.000", "+18% vs yesterday"), Kpi("Orders", "96", "peak 18:00"), Kpi("Avg basket", "Rp13.375", "per order"), Kpi("Gross margin", "41%", "today's estimate")])
chart = BarChart("Orders by hour", ["11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"], [6, 10, 14, 8, 7, 9, 17, 25])
topItems = DataTable("Top items", ["Item", "Sold", "Revenue"], [["Nasi goreng", "34", "Rp510.000"], ["Es teh", "58", "Rp290.000"], ["Mie ayam", "21", "Rp315.000"]])
insight = Callout("58 glasses of es teh sold today — try offering it alongside nasi goreng during the evening rush.")`,
  `root = Screen([header, calculator, verdict])
header = Heading("Price my fried rice", "Drag anything — the screen does the math")
calculator = PriceCalculator("Nasi goreng", 6500, 1200, 40, 35)
verdict = Callout("Adjust the target margin to compare cash-friendly prices. Daily estimates assume all planned portions sell.")`,
  `root = Screen([header, stock, reorder, why])
header = Heading("What runs out first?", "Estimated days left at current usage")
stock = DataTable("Stock", ["Ingredient", "Left", "Days", "Status"], [["Eggs", "1.2 kg", "0.8", "🔴 order today"], ["Rice", "6 kg", "1.5", "🟠 order tomorrow"], ["Chili", "0.9 kg", "2.2", "🟠 plan next order"], ["Cooking oil", "9 L", "6", "🟢 fine"], ["Tea", "1.4 kg", "9", "🟢 fine"]])
reorder = Checklist("Reorder list (tap to check)", ["Eggs 5 kg — Rp135.000", "Rice 10 kg — Rp145.000", "Chili 2 kg — Rp76.000"], "Full reorder list · Rp356.000")
why = Callout("Eggs have the shortest estimated supply: 0.8 days. Restock them first.")`,
  `root = Screen([header, promo])
header = Heading("Make a promo for tonight", "Built from your two best sellers")
promo = PromoCard("TONIGHT ONLY · 18:00–21:00", "Nasi Goreng + Es Teh", "Rp17.000", "Rp20.000", "Message us to order!", "Save Rp3.000 on the bundle.")`,
];

export const SELLER_DATA =
  "Sample shop data (Warung Bu Sari, today, illustrative — not a live POS): revenue Rp1.284.000 (+18% vs yesterday), 96 orders, avg basket Rp13.375, gross margin 41% (today's estimate). " +
  "Orders by hour 11:00-18:00: 6,10,14,8,7,9,17,25 (peak 18:00). Top items: Nasi goreng 34 sold Rp510.000, Es teh 58 sold Rp290.000, Mie ayam 21 sold Rp315.000. " +
  "Nasi goreng costs: ingredients Rp6.500, packaging Rp1.200, target margin 40%, 35 portions/day. " +
  "Stock (estimated days left at current usage): Eggs 1.2kg (0.8 days), Rice 6kg (1.5), Chili 0.9kg (2.2), Cooking oil 9L (6), Tea 1.4kg (9). " +
  "Reorder prices: Eggs 5kg Rp135.000, Rice 10kg Rp145.000, Chili 2kg Rp76.000 (full list Rp356.000).";
