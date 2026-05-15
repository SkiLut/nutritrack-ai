import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { validateQuery } from "../middleware/validate.js";
import { getOrCreateFromBarcode } from "../services/food.service.js";
import { notFound } from "../lib/errors.js";

export const barcodeRouter: Router = Router();
barcodeRouter.use(requireAuth);

const schema = z.object({ code: z.string().min(4).max(64) });

barcodeRouter.get("/", validateQuery(schema), async (req, res, next) => {
  try {
    const food = await getOrCreateFromBarcode(String(req.query.code));
    if (!food) throw notFound("Product not found");
    res.json(food);
  } catch (err) {
    next(err);
  }
});
