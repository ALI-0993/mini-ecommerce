import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import { routes } from "./routes";
import { errorHandler, notFound } from "./middleware/error-handler";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1); // behind Render's proxy → use the real client IP for rate limiting
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN.split(",") }));
  app.use(express.json({ limit: "100kb" }));

  app.use("/api", routes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
