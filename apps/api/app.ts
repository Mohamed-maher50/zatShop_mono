import bodyParser from "body-parser";
import compression from "compression";
import cors from "cors";
import express from "express";
import morgan from "morgan";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  getPort,
  getTrustedProxies,
  isDevelopmentEnvironment,
} from "./config/env.js";
import { webhookCheckout } from "./controllers/orderService.js";
import { i18n } from "./lib/i18n.js";
import { globalError } from "./middlewares/errorMiddleware.js";
import { mountRoutes } from "./routes/index.js";
import { ApiError } from "./utils/apiError.js";
import * as i18nMiddleware from "i18next-http-middleware";
const filename = fileURLToPath(import.meta.url);
const directory = path.dirname(filename);
const port = getPort();
export const app = express();
app.use(cors());
app.use(express.json());
app.options("/{*splat}", cors());
app.set("trust proxy", getTrustedProxies());
app.use(i18nMiddleware.handle(i18n, { ignoreRoutes: ["/uploads"] }));

app.post(
  "/webhook-checkout",
  bodyParser.raw({ type: "application/json" }),
  webhookCheckout,
);

app.use(express.json());
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(express.static(path.join(directory, "uploads")));

if (isDevelopmentEnvironment()) {
  app.use(morgan("dev"));
}

app.use(compression());
mountRoutes(app);

app.get("/api/v1", (request, response) => {
  response.json({ message: request.t("server.running", { port }) });
});

app.all("/{*splat}", (request, _response, next) => {
  next(
    new ApiError(
      request.t("errors.routeNotFound", { path: request.originalUrl }),
      400,
    ),
  );
});

app.use(globalError);
