import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import { connectDB } from "./config/db.js";
import notesRoutes from "./routes/notesRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

const app = express();
const port = process.env.PORT || 5001;
const dist = fileURLToPath(new URL("../../frontend/dist/", import.meta.url));
const origins = new Set(["http://localhost:5173", "http://localhost:4173", ...(process.env.FRONTEND_URL || "").split(",").map(s => s.trim().replace(/\/$/, "")).filter(Boolean)]);
app.disable("x-powered-by");
if (process.env.RENDER === "true" || process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);
app.use(cors({ origin(origin, callback) { callback(null, !origin || origins.has(origin)); } }));
app.use(express.json({ limit: "256kb" }));
app.get("/api/health", (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? "ok" : "unavailable" });
});
app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api", (_req, res) => res.status(404).json({ message: "API route not found" }));
if (existsSync(path.join(dist, "index.html"))) {
  app.use(express.static(dist));
  app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}
app.use((err, _req, res, _next) => {
  if (err.type === "entity.too.large") return res.status(413).json({ message: "Request too large" });
  if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid JSON" });
  console.error("Request failed:", err.name);
  res.status(500).json({ message: "Server error" });
});
async function start() {
  if (!process.env.JWT_SECRET?.trim()) throw new Error("Missing JWT_SECRET environment variable");
  await connectDB();
  const server = app.listen(port, "0.0.0.0", () => console.log(`Server running on port ${port}`));
  for (const signal of ["SIGTERM", "SIGINT"]) process.once(signal, () => {
    server.close(async () => { await mongoose.disconnect(); process.exit(0); });
    setTimeout(() => process.exit(1), 10000).unref();
  });
}
start().catch(error => { console.error("Startup failed:", error.message); process.exit(1); });