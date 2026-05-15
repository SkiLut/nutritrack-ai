import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth.js";
import { badRequest } from "../lib/errors.js";
import {
  analyzeFoodPhoto,
  ocrNutritionLabel,
} from "../services/ai-food.service.js";

export const aiRouter: Router = Router();
aiRouter.use(requireAuth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      cb(new Error("Only image uploads are allowed"));
      return;
    }
    cb(null, true);
  },
});

aiRouter.post(
  "/analyze-food-photo",
  upload.single("image"),
  async (req, res, next) => {
    try {
      if (!req.file) throw badRequest("image file is required");
      const result = await analyzeFoodPhoto(
        req.file.buffer,
        req.file.mimetype,
        req.file.originalname,
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

aiRouter.post(
  "/ocr-label",
  upload.single("image"),
  async (req, res, next) => {
    try {
      if (!req.file) throw badRequest("image file is required");
      const result = await ocrNutritionLabel(
        req.file.buffer,
        req.file.mimetype,
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);
