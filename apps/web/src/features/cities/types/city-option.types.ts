import type { components } from "@/lib";

export interface CityOption {
  _id: components["schemas"]["City"]["_id"];
  governmentId: components["schemas"]["Governorate"]["_id"];
  name: components["schemas"]["City"]["name"];
}
