import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./config/env.js";
import { apiRoutes } from "./routes/index.js";
import { error_handler } from "./utils/error_handler.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", apiRoutes);

app.use(error_handler);

app.listen(env.port, () => {
  console.log(`API listening on port ${env.port}`);
});
