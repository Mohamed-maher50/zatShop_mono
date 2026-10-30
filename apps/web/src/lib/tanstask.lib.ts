import createQueryClient from "openapi-react-query";
import { apiClient } from "./api.lib";

// Temporary compatibility export for imports created before api.lib.ts existed.
export { apiClient as client } from "./api.lib";
export const apiQuery = createQueryClient(apiClient);
