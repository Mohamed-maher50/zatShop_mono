import bodyParser from "body-parser";
import compression from "compression";
import cors from "cors";
import express from "express";
import morgan from "morgan";
import path from "node:path";
import { fileURLToPath } from "node:url";
import toobusy from "toobusy-js";

import { getPort, isDevelopmentEnvironment } from "./config/env.js";
import { webhookCheckout } from "./controllers/orderService.js";
import { globalError } from "./middlewares/errorMiddleware.js";
import { localizationMiddleware } from "./middlewares/localizationMiddleware.js";
import { mountRoutes } from "./routes/index.js";
import { ApiError } from "./utils/apiError.js";

const filename = fileURLToPath(import.meta.url);
const directory = path.dirname(filename);
const port = getPort();

export const app = express();
app.use(cors());
app.use(localizationMiddleware);
app.use(express.json());
app.options("/{*splat}", cors());
app.enable("trust proxy");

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

app.get("/", (request, response) => {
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
