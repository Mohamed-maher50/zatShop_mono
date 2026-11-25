import type { components } from "@/lib";

export type GovernmentOption = Pick<
  components["schemas"]["Governorate"],
  "_id" | "name" | "shappingPrice"
>;
