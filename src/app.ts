import express from "express";
import cors from "cors";
import { errorHandler } from "./middleware/errorHandler";
import { sendSuccess } from "./lib/response";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/v1/health", (_req, res) => {
  sendSuccess(res, { status: "ok" });
});

app.use(errorHandler);
