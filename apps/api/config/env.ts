const DEFAULT_PORT = 8000;
const DEFAULT_STRIPE_SUCCESS_URL = "http://localhost:3000";

const nodeEnvironments = ["development", "production", "test"] as const;

export type NodeEnvironment = (typeof nodeEnvironments)[number];

export type RequiredEnvironmentVariable =
  | "DB_URI"
  | "EMAIL_HOST"
  | "EMAIL_PASSWORD"
  | "EMAIL_PORT"
  | "EMAIL_USERNAME"
  | "GOOGLE_CLIENT_ID"
  | "JWT_EXPIRES_IN"
  | "JWT_SECRET"
  | "STRIPE_SECRET_KEY"
  | "STRIPE_WEBHOOK_SECRET";

const readEnvironmentVariable = (name: string): string | undefined => {
  const value = process.env[name];

  if (!value || value.trim().length === 0) {
    return undefined;
  }

  return value;
};

const isNodeEnvironment = (value: string): value is NodeEnvironment =>
  nodeEnvironments.some((environment) => environment === value);

export const getRequiredEnv = (name: RequiredEnvironmentVariable): string => {
  const value = readEnvironmentVariable(name);

  if (!value) {
    throw new Error(`Environment variable ${name} must be configured`);
  }

  return value;
};

export const getNodeEnvironment = (): NodeEnvironment | undefined => {
  const value = readEnvironmentVariable("NODE_ENV");

  if (!value) {
    return undefined;
  }

  if (!isNodeEnvironment(value)) {
    throw new Error(
      "Environment variable NODE_ENV must be development, production, or test",
    );
  }

  return value;
};

export const isDevelopmentEnvironment = (): boolean =>
  getNodeEnvironment() === "development";

export const getTrustedProxies = (): string[] | false => {
  const value = readEnvironmentVariable("TRUSTED_PROXIES");
  return value
    ? value
        .split(",")
        .map((proxy) => proxy.trim())
        .filter(Boolean)
    : false;
};

export const getPort = (): number | string => {
  const value = readEnvironmentVariable("PORT");

  if (!value) {
    return DEFAULT_PORT;
  }

  const numericPort = Number(value);

  if (Number.isInteger(numericPort) && numericPort >= 0) {
    return numericPort;
  }

  return value;
};

export const getEmailPort = (): number => {
  const port = Number(getRequiredEnv("EMAIL_PORT"));

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(
      "Environment variable EMAIL_PORT must be a positive integer",
    );
  }

  return port;
};

export const getEmailSender = (): string => {
  const sender = readEnvironmentVariable("EMAIL_FROM");
  if (sender) return sender;
  const username = getRequiredEnv("EMAIL_USERNAME");
  if (!username.includes("@"))
    throw new Error("EMAIL_FROM must be configured for this SMTP user");
  return `Zat House <${username}>`;
};

export const getGoogleClientId = (): string =>
  getRequiredEnv("GOOGLE_CLIENT_ID");

export const getJwtConfig = (): { expiresIn: string; secret: string } => ({
  expiresIn: getRequiredEnv("JWT_EXPIRES_IN"),
  secret: getRequiredEnv("JWT_SECRET"),
});

export const getStripeSecretKey = (): string =>
  getRequiredEnv("STRIPE_SECRET_KEY");
export const getStripeWebhookSecret = (): string =>
  getRequiredEnv("STRIPE_WEBHOOK_SECRET");
export const getStripeSuccessUrl = (): string =>
  readEnvironmentVariable("STRIPE_SUCCESS_URL") ?? DEFAULT_STRIPE_SUCCESS_URL;
