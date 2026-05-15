import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { getProfile, updateProfile } from "../services/profile.service.js";

export const profileRouter: Router = Router();
profileRouter.use(requireAuth);

const updateSchema = z.object({
  name: z.string().min(1).max(64).optional(),
  locale: z.string().min(2).max(5).optional(),
  theme: z.enum(["light", "dark", "system"]).optional(),
  age: z.number().int().min(10).max(120).optional(),
  sex: z.enum(["male", "female"]).optional(),
  heightCm: z.number().min(50).max(260).optional(),
  weightKg: z.number().min(20).max(400).optional(),
  activityLevel: z
    .enum(["sedentary", "light", "moderate", "active", "very_active"])
    .optional(),
  goal: z.enum(["lose", "maintain", "gain"]).optional(),
  waterTargetMl: z.number().int().min(500).max(8000).optional(),
});

profileRouter.get("/", async (req, res, next) => {
  try {
    res.json(await getProfile(req.user!.sub));
  } catch (err) {
    next(err);
  }
});

profileRouter.put("/", validateBody(updateSchema), async (req, res, next) => {
  try {
    res.json(await updateProfile(req.user!.sub, req.body));
  } catch (err) {
    next(err);
  }
});
