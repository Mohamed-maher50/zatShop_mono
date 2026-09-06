import type { RequestHandler } from "express";

import { i18n, resolveLocale } from "../i18n/index.js";

export const localizationMiddleware: RequestHandler = (
  request,
  response,
  next,
) => {
  const locale = resolveLocale(request.header("accept-language"));

  request.locale = locale;
  request.t = i18n.getFixedT(locale);
  response.setHeader("Content-Language", locale);

  next();
};
