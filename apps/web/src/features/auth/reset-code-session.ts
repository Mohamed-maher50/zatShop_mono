import { z } from "zod";

const storageKey = "zat:password-reset";
const resetSessionSchema = z.object({
  email: z.string().email(),
  code: z.string().regex(/^\d{6}$/),
});

export const resetCodeSession = {
  save(email: string, code: string) {
    sessionStorage.setItem(storageKey, JSON.stringify({ email, code }));
  },
  read(email: string): string | null {
    try {
      const stored = sessionStorage.getItem(storageKey);
      if (!stored) return null;
      const parsed = resetSessionSchema.safeParse(JSON.parse(stored));
      return parsed.success && parsed.data.email === email
        ? parsed.data.code
        : null;
    } catch {
      return null;
    }
  },
  clear() {
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      // Clearing browser storage must not interrupt a completed reset.
    }
  },
};
