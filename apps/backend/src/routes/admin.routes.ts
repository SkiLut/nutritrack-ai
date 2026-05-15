import { Router } from "express";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { prisma } from "../prisma.js";

export const adminRouter: Router = Router();
adminRouter.use(requireAuth, requireAdmin);

adminRouter.get("/users", async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        email: true,
        name: true,
        provider: true,
        isAdmin: true,
        createdAt: true,
      },
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

adminRouter.get("/foods", async (_req, res, next) => {
  try {
    const foods = await prisma.food.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    res.json({ foods });
  } catch (err) {
    next(err);
  }
});

adminRouter.get("/stats", async (_req, res, next) => {
  try {
    const [users, foods, entries] = await Promise.all([
      prisma.user.count(),
      prisma.food.count(),
      prisma.foodEntry.count(),
    ]);
    res.json({ users, foods, entries });
  } catch (err) {
    next(err);
  }
});
