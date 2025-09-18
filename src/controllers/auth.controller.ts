import type { Request, Response } from "express";
import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import { z } from "zod";

import User from "../models/User.js";
import { hashPassword, comparePassword } from "../utils/hash.js";
import { env } from "../config/env.js";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function register(req: Request, res: Response) {
  const data = registerSchema.parse(req.body);

  const existing = await User.findOne({ email: data.email });
  if (existing)
    return res.status(409).json({ error: "Email already registered" });

  const passwordHash = await hashPassword(data.password);
  const user = await User.create({
    name: data.name,
    email: data.email,
    passwordHash,
  });

  const token = jwt.sign(
    { sub: user.id, name: user.name, email: user.email },
    env.JWT_SECRET as Secret,
    { expiresIn: env.JWT_EXPIRES_IN } as SignOptions
  );

  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
}

export async function login(req: Request, res: Response) {
  const data = loginSchema.parse(req.body);

  const user = await User.findOne({ email: data.email });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const ok = await comparePassword(data.password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const token = jwt.sign(
    { sub: user.id, name: user.name, email: user.email },
    env.JWT_SECRET as Secret,
    { expiresIn: env.JWT_EXPIRES_IN } as SignOptions
  );

  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
}

export async function me(_req: Request, res: Response) {
  // req.user is set by requireAuth middleware
  return res.json({ user: (res.req as any).user });
}
