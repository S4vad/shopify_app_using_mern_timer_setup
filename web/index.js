import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import serveStatic from "serve-static";
import { join } from "path";
import { readFileSync } from "fs";

import shopify from "./shopify.js";
import authRoutes from "./routes/auth.js";
import timerApiRoutes from "./routes/api/timers.js";
import proxyRoutes from "./routes/proxy/timer.js";

dotenv.config();

mongoose.connect(process.env.MONGODB_URI);

const app = express();
const PORT = process.env.BACKEND_PORT;

const STATIC_PATH =
  process.env.NODE_ENV === "production"
    ? `${process.cwd()}/frontend/dist`
    : `${process.cwd()}/frontend`;

app.use(cors());
app.use(express.json());

app.use(authRoutes);

app.use("/", proxyRoutes);

app.use("/api/timers", timerApiRoutes);

app.use(shopify.cspHeaders());
app.use(serveStatic(STATIC_PATH, { index: false }));

app.use("/*", shopify.ensureInstalledOnShop(), (req, res) => {
  res
    .status(200)
    .set("Content-Type", "text/html")
    .send(
      readFileSync(join(STATIC_PATH, "index.html"))
        .toString()
        .replace("%VITE_SHOPIFY_API_KEY%", process.env.SHOPIFY_API_KEY),
    );
});

app.listen(PORT, () => {
  console.log(` Server running on port ${PORT}`);
});
