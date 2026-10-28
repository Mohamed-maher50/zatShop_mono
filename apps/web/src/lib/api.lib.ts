import createClient from "openapi-fetch";
import createQueryClient from "openapi-react-query";

import { baseUrl } from "@/constants/api";

import type { paths } from "./api-schema";

export const apiClient = createClient<paths>({ baseUrl });
export const apiQuery = createQueryClient(apiClient);

export type { components, paths } from "./api-schema";
