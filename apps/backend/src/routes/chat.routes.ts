import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { chat } from "../services/chat.service.js";

export const chatRouter: Router = Router();
chatRouter.use(requireAuth);

const schema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(2000),
      }),
    )
    .min(1)
    .max(50),
});

chatRouter.post("/", validateBody(schema), async (req, res, next) => {
  try {
    const reply = await chat(req.user!.sub, req.body.messages);
    res.json({ reply });
  } catch (err) {
    next(err);
  }
});
