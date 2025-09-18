import { Router } from "express";
import { register, login, me } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

export const api = Router();

api.get("/healthz", (_req, res) => res.json({ ok: true }));
api.post("/auth/register", register);
api.post("/auth/login", login);
api.get("/auth/me", requireAuth, me);
