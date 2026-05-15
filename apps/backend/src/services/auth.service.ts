import { randomUUID } from "node:crypto";
import { prisma } from "../prisma.js";
import { hashPassword, verifyPassword } from "../lib/password.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../lib/jwt.js";
import { badRequest, conflict, unauthorized } from "../lib/errors.js";
import type { AuthResponse, UserPublic, UserProfile } from "@nutritrack/shared";

export interface RegisterInput {
  email: string;
  password: string;
  name?: string;
  locale?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

function toPublicUser(user: any): UserPublic {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    locale: user.locale,
    theme: user.theme as "light" | "dark" | "system",
    createdAt: user.createdAt.toISOString(),
  };
}

function toProfile(profile: any): UserProfile {
  return {
    age: profile?.age ?? null,
    sex: profile?.sex ?? null,
    heightCm: profile?.heightCm ?? null,
    weightKg: profile?.weightKg ?? null,
    activityLevel: profile?.activityLevel ?? "moderate",
    goal: profile?.goal ?? "maintain",
    dailyCalorieTarget: profile?.dailyCalorieTarget ?? null,
    proteinTargetG: profile?.proteinTargetG ?? null,
    fatTargetG: profile?.fatTargetG ?? null,
    carbsTargetG: profile?.carbsTargetG ?? null,
    waterTargetMl: profile?.waterTargetMl ?? 2500,
  };
}

async function issueTokens(userId: string, email: string, isAdmin: boolean) {
  const accessToken = signAccessToken({ sub: userId, email, isAdmin });
  const jti = randomUUID();
  const refreshToken = signRefreshToken({ sub: userId, jti });
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await prisma.refreshToken.create({
    data: { id: jti, userId, token: refreshToken, expiresAt },
  });
  return { accessToken, refreshToken };
}

export async function register(input: RegisterInput): Promise<AuthResponse> {
  const email = input.email.trim().toLowerCase();
  if (!email.includes("@")) throw badRequest("Invalid email");
  if (input.password.length < 8) {
    throw badRequest("Password must be at least 8 characters");
  }
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw conflict("Email already registered");

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: input.name ?? null,
      locale: input.locale ?? "uk",
      profile: { create: {} },
    },
    include: { profile: true },
  });

  const tokens = await issueTokens(user.id, user.email, user.isAdmin);
  return {
    user: toPublicUser(user),
    profile: toProfile(user.profile),
    tokens,
  };
}

export async function login(input: LoginInput): Promise<AuthResponse> {
  const email = input.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email },
    include: { profile: true },
  });
  if (!user || !user.passwordHash) throw unauthorized("Invalid credentials");
  const ok = await verifyPassword(input.password, user.passwordHash);
  if (!ok) throw unauthorized("Invalid credentials");

  const tokens = await issueTokens(user.id, user.email, user.isAdmin);
  return {
    user: toPublicUser(user),
    profile: toProfile(user.profile),
    tokens,
  };
}

export async function refresh(refreshToken: string): Promise<AuthResponse> {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw unauthorized("Invalid refresh token");
  }
  const record = await prisma.refreshToken.findUnique({
    where: { id: payload.jti },
  });
  if (!record || record.revokedAt || record.token !== refreshToken) {
    throw unauthorized("Refresh token revoked");
  }
  if (record.expiresAt.getTime() < Date.now()) {
    throw unauthorized("Refresh token expired");
  }
  await prisma.refreshToken.update({
    where: { id: payload.jti },
    data: { revokedAt: new Date() },
  });
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    include: { profile: true },
  });
  if (!user) throw unauthorized("User not found");
  const tokens = await issueTokens(user.id, user.email, user.isAdmin);
  return {
    user: toPublicUser(user),
    profile: toProfile(user.profile),
    tokens,
  };
}

export async function logout(refreshToken: string): Promise<void> {
  try {
    const payload = verifyRefreshToken(refreshToken);
    await prisma.refreshToken.updateMany({
      where: { id: payload.jti, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  } catch {
    // ignore — already invalid
  }
}

export async function requestPasswordReset(email: string): Promise<void> {
  // Stubbed: in production this would queue an email with a signed reset
  // token. We avoid leaking whether the email exists.
  await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
}

export async function loginWithProvider(input: {
  provider: "google" | "apple";
  providerId: string;
  email: string;
  name?: string;
  avatarUrl?: string;
}): Promise<AuthResponse> {
  let user = await prisma.user.findFirst({
    where: { provider: input.provider, providerId: input.providerId },
    include: { profile: true },
  });

  if (!user) {
    user = await prisma.user.upsert({
      where: { email: input.email.toLowerCase() },
      update: {
        provider: input.provider,
        providerId: input.providerId,
        name: input.name ?? undefined,
        avatarUrl: input.avatarUrl ?? undefined,
      },
      create: {
        email: input.email.toLowerCase(),
        provider: input.provider,
        providerId: input.providerId,
        name: input.name ?? null,
        avatarUrl: input.avatarUrl ?? null,
        emailVerified: true,
        profile: { create: {} },
      },
      include: { profile: true },
    });
  }

  const tokens = await issueTokens(user.id, user.email, user.isAdmin);
  return {
    user: toPublicUser(user),
    profile: toProfile(user.profile),
    tokens,
  };
}

export { toPublicUser, toProfile };
