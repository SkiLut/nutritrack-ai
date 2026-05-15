import { Router } from "express";
import { authRouter } from "./auth.routes.js";
import { profileRouter } from "./profile.routes.js";
import { foodsRouter } from "./foods.routes.js";
import { mealsRouter } from "./meals.routes.js";
import { barcodeRouter } from "./barcode.routes.js";
import { aiRouter } from "./ai.routes.js";
import { analyticsRouter } from "./analytics.routes.js";
import { weightRouter } from "./weight.routes.js";
import { waterRouter } from "./water.routes.js";
import { chatRouter } from "./chat.routes.js";
import { adminRouter } from "./admin.routes.js";

export const apiRouter: Router = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/profile", profileRouter);
apiRouter.use("/foods", foodsRouter);
apiRouter.use("/meals", mealsRouter);
apiRouter.use("/scan-barcode", barcodeRouter);
apiRouter.use("/ai", aiRouter);
apiRouter.use("/analytics", analyticsRouter);
apiRouter.use("/weight", weightRouter);
apiRouter.use("/water", waterRouter);
apiRouter.use("/chat", chatRouter);
apiRouter.use("/admin", adminRouter);

apiRouter.get("/health", (_req, res) => {
  res.json({ ok: true, ts: Date.now() });
});
