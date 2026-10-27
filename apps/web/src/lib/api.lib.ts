import createClient from "openapi-fetch";

import { baseUrl } from "@/constants/api";

import type { paths } from "./api-schema";

export const apiClient = createClient<paths>({ baseUrl });

export type { components, paths } from "./api-schema";
