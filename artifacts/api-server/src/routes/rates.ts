import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, exchangeRatesTable } from "@workspace/db";
import {
  ListRatesResponse,
  GetRateParams,
  GetRateResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/rates", async (req, res): Promise<void> => {
  const rates = await db.select().from(exchangeRatesTable);
  res.json(ListRatesResponse.parse(rates));
});

router.get("/rates/:symbol", async (req, res): Promise<void> => {
  const params = GetRateParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [rate] = await db
    .select()
    .from(exchangeRatesTable)
    .where(eq(exchangeRatesTable.symbol, params.data.symbol));

  if (!rate) {
    res.status(404).json({ error: "Rate not found" });
    return;
  }

  res.json(GetRateResponse.parse(rate));
});

export default router;
