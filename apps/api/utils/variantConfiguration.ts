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
    return "At least one option is required";
  }

  const optionNames = options.map((option) => option.name);
  if (
    optionNames.some((optionName) => optionName.length === 0) ||
    new Set(optionNames).size !== optionNames.length
  ) {
    return "Option names must be unique and non-empty";
  }

  const optionValues = new Map<string, Set<string>>();
  for (const option of options) {
    if (
      option.values.length === 0 ||
      option.values.some((value) => value.length === 0) ||
      new Set(option.values).size !== option.values.length
    ) {
      return `Option ${option.name} must contain unique, non-empty values`;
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
      return "Each variant must define exactly one value for every option";
    }

    const hasInvalidValue = optionNames.some((optionName) => {
      const value = attributes[optionName];
      return (
        typeof value !== "string" || !optionValues.get(optionName)?.has(value)
      );
    });
    if (hasInvalidValue) {
      return "Variant attributes must match the declared option values";
    }

    const signature = optionSignature(optionNames, attributes);
    if (combinations.has(signature)) {
      return "Duplicate variant attribute combination";
    }

    combinations.add(signature);
  }

  return undefined;
};
