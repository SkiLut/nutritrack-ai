import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { validateQuery } from "../middleware/validate.js";
import {
  getNutritionSeries,
  getRecommendations,
} from "../services/analytics.service.js";

export const analyticsRouter: Router = Router();
analyticsRouter.use(requireAuth);

const rangeSchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

analyticsRouter.get(
  "/nutrition",
  validateQuery(rangeSchema),
  async (req, res, next) => {
    try {
      res.json(
        await getNutritionSeries(req.user!.sub, {
          from: req.query.from as string,
          to: req.query.to as string,
        }),
      );
    } catch (err) {
      next(err);
    }
  },
);

analyticsRouter.get("/recommendations", async (req, res, next) => {
  try {
    res.json(await getRecommendations(req.user!.sub));
  } catch (err) {
    next(err);
  }
});
