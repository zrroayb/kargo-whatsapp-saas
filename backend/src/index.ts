import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPaths = [
  path.resolve(__dirname, "../.env"),
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "backend", ".env"),
];
for (const p of envPaths) {
  dotenv.config({ path: p });
  if (process.env.INTERNAL_API_KEY) break;
}

import express from "express";
import cors from "cors";
import { whatsappRouter } from "./routes/whatsapp.js";
import { stripeWebhookRouter } from "./routes/stripeWebhook.js";
import { apiRouter } from "./routes/api.js";
import { healthRouter } from "./routes/health.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.DASHBOARD_URL || "http://localhost:3000" }));
app.use("/webhook/stripe", express.raw({ type: "application/json" }), stripeWebhookRouter);
app.use(express.json());

app.use("/webhook/whatsapp", whatsappRouter);
app.use("/api", apiRouter);
app.use("/health", healthRouter);

app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
  const keySet = !!process.env.INTERNAL_API_KEY?.trim();
  if (!keySet) console.warn("⚠️ INTERNAL_API_KEY .env'de yok veya boş — proxy istekleri 401 döner.");
  else console.log("✓ INTERNAL_API_KEY yüklü");
});
