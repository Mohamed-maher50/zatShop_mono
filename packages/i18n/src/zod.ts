import type { ZodErrorMap } from "zod";

import type { SharedMessages } from "./messages.js";

type ValidationMessageKey = keyof SharedMessages["validation"];

type TranslationValues = Record<string, string | number | bigint>;

export type ZodTranslator = (
  key: `validation.${ValidationMessageKey}`,
  values?: TranslationValues,
) => string;

const getInputType = (input: unknown): string => {
  if (input === null) {
    return "null";
  }

  if (Array.isArray(input)) {
    return "array";
  }

  return typeof input;
};

const displayValue = (value: unknown): string => {
  if (typeof value === "string") {
    return `"${value}"`;
  }

  return String(value);
};

const getUnit = (origin: string): string => {
  const units: Record<string, string> = {
    array: "validation.items",
    file: "validation.bytes",
    set: "validation.items",
    string: "validation.characters",
  };
  return units[origin] ?? "";
};

export const createZodErrorMap =
  (
    translate: ZodTranslator,
    translator: (value: string) => string,
  ): ZodErrorMap =>
  (issue) => {
    switch (issue.code) {
      case "invalid_type":
        if (issue.input === undefined) {
          return translate("validation.required");
        }

        return translate("validation.invalidType", {
          expected: issue.expected,
          received: getInputType(issue.input),
        });
      case "invalid_value":
        if (issue.values.length === 1) {
          return translate("validation.invalidValue", {
            expected: displayValue(issue.values[0]),
          });
        }

        return translate("validation.invalidOption", {
          options: issue.values.map(displayValue).join(", "),
        });
      case "too_big":
        if (issue.exact) {
          return translate("validation.exact", {
            size: issue.maximum,
            unit: getUnit(issue.origin),
          });
        }

        if (!issue.inclusive) {
          return translate("validation.lessThan", { maximum: issue.maximum });
        }

        return translate("validation.tooBig", {
          maximum: issue.maximum,
          unit: getUnit(issue.origin),
        });
      case "too_small":
        if (issue.exact) {
          return translate("validation.exact", {
            size: issue.minimum,
            unit: translator(getUnit(issue.origin)),
          });
        }

        if (!issue.inclusive) {
          return translate("validation.greaterThan", {
            minimum: issue.minimum,
          });
        }

        return translate("validation.tooSmall", {
          minimum: issue.minimum,
          unit: translator(getUnit(issue.origin)),
        });
      case "invalid_format":
        if (issue.format === "starts_with") {
          return translate("validation.startsWith", {
            prefix: String(issue.prefix),
          });
        }

        if (issue.format === "ends_with") {
          return translate("validation.endsWith", {
            suffix: String(issue.suffix),
          });
        }

        if (issue.format === "includes") {
          return translate("validation.includes", {
            includes: String(issue.includes),
          });
        }

        return translate("validation.invalidFormat", { format: issue.format });
      case "not_multiple_of":
        return translate("validation.notMultipleOf", {
          divisor: issue.divisor,
        });
      case "unrecognized_keys":
        return translate("validation.unrecognizedKeys", {
          keys: issue.keys.join(", "),
        });
      case "invalid_key":
        return translate("validation.invalidKey");
      case "invalid_element":
        return translate("validation.invalidElement");
      default:
        return translate("validation.invalidInput");
    }
  };
