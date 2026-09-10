export interface VariantConfigurationOption {
  name: string;
  values: string[];
}

const optionSignature = (
  optionNames: string[],
  attributes: Record<string, string>,
): string =>
  JSON.stringify(optionNames.map((optionName) => attributes[optionName]));

export const getVariantConfigurationError = (
  options: VariantConfigurationOption[],
  variants: Array<Record<string, string>>,
): string | undefined => {
  if (options.length === 0) {
    return "validation.product.options.required";
  }

  const optionNames = options.map((option) => option.name);
  if (
    optionNames.some((optionName) => optionName.length === 0) ||
    new Set(optionNames).size !== optionNames.length
  ) {
    return "validation.product.options.namesInvalid";
  }

  const optionValues = new Map<string, Set<string>>();
  for (const option of options) {
    if (
      option.values.length === 0 ||
      option.values.some((value) => value.length === 0) ||
      new Set(option.values).size !== option.values.length
    ) {
      return "validation.product.options.valuesInvalid";
    }

    optionValues.set(option.name, new Set(option.values));
  }

  const combinations = new Set<string>();
  for (const attributes of variants) {
    const attributeNames = Object.keys(attributes);
    if (
      attributeNames.length !== optionNames.length ||
      optionNames.some((optionName) => !(optionName in attributes))
    ) {
      return "validation.product.variants.attributesIncomplete";
    }

    const hasInvalidValue = optionNames.some((optionName) => {
      const value = attributes[optionName];
      return (
        typeof value !== "string" || !optionValues.get(optionName)?.has(value)
      );
    });
    if (hasInvalidValue) {
      return "validation.product.variants.attributesInvalid";
    }

    const signature = optionSignature(optionNames, attributes);
    if (combinations.has(signature)) {
      return "validation.product.variants.duplicateAttributes";
    }

    combinations.add(signature);
  }

  return undefined;
};
