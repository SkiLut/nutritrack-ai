import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { validateBody, validateQuery } from "../middleware/validate.js";
import {
  createCustomFood,
  getFood,
  searchFoods,
} from "../services/food.service.js";
import { notFound } from "../lib/errors.js";

export const foodsRouter: Router = Router();
foodsRouter.use(requireAuth);

const searchSchema = z.object({
  q: z.string().min(1).max(120),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

foodsRouter.get(
  "/",
  validateQuery(searchSchema),
  async (req, res, next) => {
    try {
      const result = await searchFoods(
        String(req.query.q),
        {
          userId: req.user!.sub,
          limit: req.query.limit ? Number(req.query.limit) : undefined,
        },
      );
      res.json({ items: result });
    } catch (err) {
      next(err);
    }
  },
);

foodsRouter.get("/:id", async (req, res, next) => {
  try {
    const item = await getFood(req.params.id);
    if (!item) throw notFound();
    res.json(item);
  } catch (err) {
    next(err);
  }
});

const createSchema = z.object({
  name: z.string().min(1).max(120),
  brand: z.string().max(120).optional(),
  servingSizeG: z.number().min(1).max(2000).optional(),
  caloriesPer100g: z.number().min(0).max(900),
  proteinPer100g: z.number().min(0).max(100).optional(),
  fatPer100g: z.number().min(0).max(100).optional(),
  carbsPer100g: z.number().min(0).max(100).optional(),
});

foodsRouter.post("/", validateBody(createSchema), async (req, res, next) => {
  try {
    const food = await createCustomFood(req.user!.sub, req.body);
    res.status(201).json(food);
  } catch (err) {
    next(err);
  }
});
