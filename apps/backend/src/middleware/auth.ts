import type { RequestHandler } from "express";
import { verifyAccessToken, type AccessTokenPayload } from "../lib/jwt.js";
import { unauthorized, forbidden } from "../lib/errors.js";

declare module "express-serve-static-core" {
  interface Request {
    user?: AccessTokenPayload;
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next(unauthorized("Missing bearer token"));
  }
  const token = header.slice(7).trim();
  try {
    req.user = verifyAccessToken(token);
    return next();
  } catch {
    return next(unauthorized("Invalid or expired token"));
  }
};

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (!req.user) return next(unauthorized());
  if (!req.user.isAdmin) return next(forbidden("Admin only"));
  return next();
};
