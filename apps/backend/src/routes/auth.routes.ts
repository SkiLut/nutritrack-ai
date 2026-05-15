import { Router } from "express";
import { z } from "zod";
import { validateBody } from "../middleware/validate.js";
import {
  login,
  logout,
  refresh,
  register,
  requestPasswordReset,
  loginWithProvider,
} from "../services/auth.service.js";

export const authRouter: Router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(64).optional(),
  locale: z.string().length(2).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(128),
});

const refreshSchema = z.object({ refreshToken: z.string().min(10) });

const resetSchema = z.object({ email: z.string().email() });

const providerSchema = z.object({
  provider: z.enum(["google", "apple"]),
  providerId: z.string().min(1),
  email: z.string().email(),
  name: z.string().optional(),
  avatarUrl: z.string().url().optional(),
});

authRouter.post(
  "/register",
  validateBody(registerSchema),
  async (req, res, next) => {
    try {
      res.status(201).json(await register(req.body));
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post("/login", validateBody(loginSchema), async (req, res, next) => {
  try {
    res.json(await login(req.body));
  } catch (err) {
    next(err);
  }
});

authRouter.post(
  "/refresh",
  validateBody(refreshSchema),
  async (req, res, next) => {
    try {
      res.json(await refresh(req.body.refreshToken));
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post(
  "/logout",
  validateBody(refreshSchema),
  async (req, res, next) => {
    try {
      await logout(req.body.refreshToken);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post(
  "/forgot-password",
  validateBody(resetSchema),
  async (req, res, next) => {
    try {
      await requestPasswordReset(req.body.email);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post(
  "/oauth",
  validateBody(providerSchema),
  async (req, res, next) => {
    try {
      res.json(await loginWithProvider(req.body));
    } catch (err) {
      next(err);
    }
  },
);
