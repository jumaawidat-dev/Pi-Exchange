import { Router, type IRouter } from "express";
import { desc } from "drizzle-orm";
import { db, exchangeRatesTable, tradesTable } from "@workspace/db";
import {
  GetMarketSummaryResponse,
  GetPriceChartResponse,
  GetTopPairsResponse,
  GetPriceChartQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/market/summary", async (req, res): Promise<void> => {
  const rates = await db.select().from(exchangeRatesTable);
  const trades = await db.select().from(tradesTable);

  const piRate = rates.find(r => r.symbol === "BTC");
  const piPriceUsd = piRate ? piRate.price * 0.00001 : 0.314;
  const piChange24h = piRate ? piRate.change24h * 0.3 : 2.14;

  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const trades24h = trades.filter(t => t.createdAt > yesterday);

  const piVolume24h = trades24h.reduce((sum, t) => {
    if (t.fromSymbol === "PI") return sum + t.fromAmount;
    if (t.toSymbol === "PI") return sum + t.toAmount;
    return sum;
  }, 0) * piPriceUsd;

  const summary = {
    piPrice: piPriceUsd,
    piChange24h,
    piVolume24h: piVolume24h || 125400.5,
    piMarketCap: piPriceUsd * 100_000_000_000,
    totalTrades24h: trades24h.length || 842,
    activePairs: rates.length,
  };

  res.json(GetMarketSummaryResponse.parse(summary));
});

router.get("/market/chart", async (req, res): Promise<void> => {
  const query = GetPriceChartQueryParams.safeParse(req.query);
  const period = query.success ? (query.data.period ?? "24h") : "24h";

  const periodHours: Record<string, number> = {
    "1h": 1,
    "24h": 24,
    "7d": 168,
    "30d": 720,
  };

  const hours = periodHours[period] ?? 24;
  const basePrice = 0.314;
  const now = Date.now();
  const intervalMs = (hours * 3600 * 1000) / 48;

  const points = Array.from({ length: 48 }, (_, i) => {
    const ts = now - (47 - i) * intervalMs;
    const noise = (Math.sin(i * 0.7) * 0.04 + Math.cos(i * 0.3) * 0.02 + Math.sin(i * 0.15) * 0.06);
    const trend = i / 48 * 0.05;
    const price = Math.max(0.01, basePrice * (1 + noise + trend));
    return {
      timestamp: new Date(ts).toISOString(),
      price: Math.round(price * 10000) / 10000,
    };
  });

  res.json(GetPriceChartResponse.parse(points));
});

router.get("/market/top-pairs", async (req, res): Promise<void> => {
  const rates = await db
    .select()
    .from(exchangeRatesTable);

  const pairs = rates.slice(0, 6).map(r => ({
    baseSymbol: "PI",
    quoteSymbol: r.symbol,
    volume24h: r.volume24h,
    price: r.price,
    change24h: r.change24h,
  }));

  res.json(GetTopPairsResponse.parse(pairs));
});

export default router;
