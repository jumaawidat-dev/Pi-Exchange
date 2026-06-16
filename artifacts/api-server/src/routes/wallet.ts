import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, walletBalancesTable, exchangeRatesTable } from "@workspace/db";
import {
  GetWalletResponse,
  DepositFundsBody,
  DepositFundsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function buildWalletResponse() {
  const balances = await db.select().from(walletBalancesTable);
  const rates = await db.select().from(exchangeRatesTable);

  const rateMap = new Map(rates.map(r => [r.symbol, r.price]));

  const enriched = balances.map(b => {
    const priceUsd = b.symbol === "PI"
      ? (rateMap.get("BTC") ? 0.00001 * (rateMap.get("BTC") ?? 1) : 0.314)
      : (rateMap.get(b.symbol) ?? 0);
    return {
      symbol: b.symbol,
      name: b.name,
      amount: b.amount,
      valueUsd: b.amount * priceUsd,
      logoUrl: b.logoUrl,
    };
  });

  const totalValueUsd = enriched.reduce((sum, b) => sum + b.valueUsd, 0);

  return { totalValueUsd, balances: enriched };
}

router.get("/wallet", async (req, res): Promise<void> => {
  const wallet = await buildWalletResponse();
  res.json(GetWalletResponse.parse(wallet));
});

router.post("/wallet/deposit", async (req, res): Promise<void> => {
  const parsed = DepositFundsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { symbol, amount } = parsed.data;

  const [existing] = await db
    .select()
    .from(walletBalancesTable)
    .where(eq(walletBalancesTable.symbol, symbol));

  if (!existing) {
    res.status(400).json({ error: `No wallet balance for ${symbol}` });
    return;
  }

  await db
    .update(walletBalancesTable)
    .set({ amount: existing.amount + amount })
    .where(eq(walletBalancesTable.symbol, symbol));

  const wallet = await buildWalletResponse();
  res.json(DepositFundsResponse.parse(wallet));
});

export default router;
