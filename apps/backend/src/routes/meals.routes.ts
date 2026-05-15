import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { validateBody, validateQuery } from "../middleware/validate.js";
import {
  addEntry,
  deleteEntry,
  getDay,
  getRange,
  updateEntry,
} from "../services/meal.service.js";
import { todayIso } from "../lib/date.js";

export const mealsRouter: Router = Router();
mealsRouter.use(requireAuth);

const addSchema = z.object({
  foodId: z.string().min(1),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  grams: z.number().min(1).max(5000),
  source: z.enum(["manual", "barcode", "ai_photo", "ocr"]).optional(),
  imageUrl: z.string().url().optional(),
});

const updateSchema = z.object({
  grams: z.number().min(1).max(5000).optional(),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]).optional(),
});

const daySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

const rangeSchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

mealsRouter.post("/entries", validateBody(addSchema), async (req, res, next) => {
  try {
    res.status(201).json(await addEntry(req.user!.sub, req.body));
  } catch (err) {
    next(err);
  }
});

mealsRouter.patch(
  "/entries/:id",
  validateBody(updateSchema),
  async (req, res, next) => {
    try {
      res.json(await updateEntry(req.user!.sub, req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  },
);

mealsRouter.delete("/entries/:id", async (req, res, next) => {
  try {
    await deleteEntry(req.user!.sub, req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

mealsRouter.get("/day", validateQuery(daySchema), async (req, res, next) => {
  try {
    const date = (req.query.date as string) || todayIso();
    res.json(await getDay(req.user!.sub, date));
  } catch (err) {
    next(err);
  }
});

mealsRouter.get("/range", validateQuery(rangeSchema), async (req, res, next) => {
  try {
    res.json(
      await getRange(
        req.user!.sub,
        req.query.from as string,
        req.query.to as string,
      ),
    );
  } catch (err) {
    next(err);
  }
});
