import bodyParser from "body-parser";
import compression from "compression";
import cors from "cors";
import express from "express";
import morgan from "morgan";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createI18nextResources, defaultLocale, locales } from "@repo/i18n";

import { getPort, isDevelopmentEnvironment } from "./config/env.js";
import { webhookCheckout } from "./controllers/orderService.js";
import { globalError } from "./middlewares/errorMiddleware.js";
import { mountRoutes } from "./routes/index.js";
import { ApiError } from "./utils/apiError.js";
import * as i18next from "i18next";
import FilesystemBackend from "i18next-fs-backend";
import * as i18nMiddleware from "i18next-http-middleware";
const filename = fileURLToPath(import.meta.url);
const directory = path.dirname(filename);
const port = getPort();
i18next
  .use(FilesystemBackend)
  .use(i18nMiddleware.LanguageDetector)
  .init({
    fallbackLng: defaultLocale,
    partialBundledLanguages: true,
    preload: locales,
    resources: createI18nextResources(),
    backend: {
      loadPath: "./locales/{{lng}}.json",
    },
  });

export const app = express();
app.use(cors());
app.use(express.json());
app.options("/{*splat}", cors());
app.enable("trust proxy");
app.use(i18nMiddleware.handle(i18next.default, { ignoreRoutes: ["/uploads"] }));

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
