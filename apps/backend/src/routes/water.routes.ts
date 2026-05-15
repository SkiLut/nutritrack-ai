import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { validateBody, validateQuery } from "../middleware/validate.js";
import {
  addWater,
  deleteWater,
  rangeSeries,
  todayTotal,
} from "../services/water.service.js";

export const waterRouter: Router = Router();
waterRouter.use(requireAuth);

const addSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  ml: z.number().int().min(1).max(5000),
});

const rangeSchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

waterRouter.get("/today", async (req, res, next) => {
  try {
    res.json({ totalMl: await todayTotal(req.user!.sub) });
  } catch (err) {
    next(err);
  }
});

waterRouter.get(
  "/range",
  validateQuery(rangeSchema),
  async (req, res, next) => {
    try {
      res.json(
        await rangeSeries(
          req.user!.sub,
          req.query.from as string,
          req.query.to as string,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

waterRouter.post("/", validateBody(addSchema), async (req, res, next) => {
  try {
    res.status(201).json(await addWater(req.user!.sub, req.body));
  } catch (err) {
    next(err);
  }
});

waterRouter.delete("/:id", async (req, res, next) => {
  try {
    await deleteWater(req.user!.sub, req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
