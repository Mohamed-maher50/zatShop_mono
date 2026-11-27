import { z } from "zod";

const key = "zat:activation";
const storedActivation = z.object({
  email: z.string().email(),
  token: z.string().min(64),
  expiresAt: z.number(),
});

export const activationSession = {
  save(email: string, token: string) {
    sessionStorage.setItem(
      key,
      JSON.stringify({
        email: email.toLowerCase(),
        token,
        expiresAt: Date.now() + 30 * 60_000,
      }),
    );
  },
  read(email: string): string | null {
    try {
      const parsed = storedActivation.safeParse(
        JSON.parse(sessionStorage.getItem(key) ?? "null"),
      );
      return parsed.success &&
        parsed.data.email === email.toLowerCase() &&
        parsed.data.expiresAt > Date.now()
        ? parsed.data.token
        : null;
    } catch {
      return null;
    }
  },
  clear() {
    sessionStorage.removeItem(key);
  },
};
