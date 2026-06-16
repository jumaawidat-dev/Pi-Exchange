import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, tradesTable, exchangeRatesTable } from "@workspace/db";
import {
  ListTradesResponse,
  CreateTradeBody,
  GetTradeParams,
  GetTradeResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/trades", async (req, res): Promise<void> => {
  const trades = await db
    .select()
    .from(tradesTable)
    .orderBy(desc(tradesTable.createdAt));
  res.json(ListTradesResponse.parse(trades.map(t => ({
    ...t,
    createdAt: t.createdAt.toISOString(),
  }))));
});

router.post("/trades", async (req, res): Promise<void> => {
  const parsed = CreateTradeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { fromSymbol, toSymbol, fromAmount } = parsed.data;

  let rate = 1;
  if (fromSymbol === "PI") {
    const [toRate] = await db
      .select()
      .from(exchangeRatesTable)
      .where(eq(exchangeRatesTable.symbol, toSymbol));
    if (toRate) {
      rate = toRate.price;
    }
  } else if (toSymbol === "PI") {
    const [fromRate] = await db
      .select()
      .from(exchangeRatesTable)
      .where(eq(exchangeRatesTable.symbol, fromSymbol));
    if (fromRate) {
      rate = 1 / fromRate.price;
    }
  } else {
    const [fromRate] = await db
      .select()
      .from(exchangeRatesTable)
      .where(eq(exchangeRatesTable.symbol, fromSymbol));
    const [toRate] = await db
      .select()
      .from(exchangeRatesTable)
      .where(eq(exchangeRatesTable.symbol, toSymbol));
    if (fromRate && toRate) {
      rate = toRate.price / fromRate.price;
    }
  }

  const toAmount = fromAmount * rate;

  const [trade] = await db
    .insert(tradesTable)
    .values({
      fromSymbol,
      toSymbol,
      fromAmount,
      toAmount,
      rate,
      status: "completed",
    })
    .returning();

  res.status(201).json(GetTradeResponse.parse({
    ...trade,
    createdAt: trade.createdAt.toISOString(),
  }));
});

router.get("/trades/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetTradeParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [trade] = await db
    .select()
    .from(tradesTable)
    .where(eq(tradesTable.id, params.data.id));

  if (!trade) {
    res.status(404).json({ error: "Trade not found" });
    return;
  }

  res.json(GetTradeResponse.parse({
    ...trade,
    createdAt: trade.createdAt.toISOString(),
  }));
});

export default router;
