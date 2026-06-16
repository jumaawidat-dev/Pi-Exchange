import { Router, type IRouter } from "express";
import healthRouter from "./health";
import ratesRouter from "./rates";
import tradesRouter from "./trades";
import walletRouter from "./wallet";
import marketRouter from "./market";

const router: IRouter = Router();

router.use(healthRouter);
router.use(ratesRouter);
router.use(tradesRouter);
router.use(walletRouter);
router.use(marketRouter);

export default router;
