import { sharedMessages } from "./messages.js";

type MessageTree = string | { readonly [key: string]: MessageTree };

const toI18nextMessages = <T extends MessageTree>(messages: T): T => {
  if (typeof messages === "string") {
    return messages.replaceAll(/\{(\w+)\}/g, "{{$1}}") as T;
  }

  return Object.fromEntries(
    Object.entries(messages).map(([key, value]) => [
      key,
      toI18nextMessages(value),
    ]),
  ) as T;
};

export const createI18nextResources = () => ({
  ar: { translation: toI18nextMessages(sharedMessages.ar) },
  en: { translation: toI18nextMessages(sharedMessages.en) },
});
