import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  addWeight,
  deleteWeight,
  forecast,
  listWeight,
} from "../services/weight.service.js";

export const weightRouter: Router = Router();
weightRouter.use(requireAuth);

const addSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  weightKg: z.number().min(20).max(400),
  note: z.string().max(280).optional(),
});

weightRouter.get("/", async (req, res, next) => {
  try {
    const logs = await listWeight(req.user!.sub);
    res.json({
      logs,
      forecast: {
        in7d: forecast(logs, 7),
        in30d: forecast(logs, 30),
      },
    });
  } catch (err) {
    next(err);
  }
});

weightRouter.post("/", validateBody(addSchema), async (req, res, next) => {
  try {
    res.status(201).json(await addWeight(req.user!.sub, req.body));
  } catch (err) {
    next(err);
  }
});

weightRouter.delete("/:id", async (req, res, next) => {
  try {
    await deleteWeight(req.user!.sub, req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});
