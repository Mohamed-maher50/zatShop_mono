import assert from "node:assert/strict";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import { build } from "esbuild";
import { NextRequest } from "next/server.js";
import { encode } from "next-auth/jwt";

const webRoot = path.resolve(import.meta.dirname, "..");
const secret = "page-protection-test-secret";

async function loadProxy() {
  const directory = path.join(webRoot, "node_modules/.cache");
  await mkdir(directory, { recursive: true });
  const output = path.join(directory, `page-protection-${process.pid}.cjs`);
  const result = await build({
    absWorkingDir: webRoot,
    entryPoints: ["src/proxy.ts"],
    bundle: true,
    format: "cjs",
    platform: "node",
    external: [
      "next",
      "next/*",
      "next-auth",
      "next-auth/*",
      "react",
      "react/*",
    ],
    write: false,
  });
  await writeFile(output, result.outputFiles[0].contents);
  try {
    return createRequire(import.meta.url)(output).default;
  } finally {
    await unlink(output);
  }
}

test("private page requests validate sessions before rendering", async () => {
  const originalSecret = process.env.NEXTAUTH_SECRET;
  const originalUrl = process.env.NEXTAUTH_URL;
  process.env.NEXTAUTH_SECRET = secret;
  process.env.NEXTAUTH_URL = "http://localhost:3002";
  try {
    const proxy = await loadProxy();
    async function request(pathname, token) {
      const cookie = token
        ? `next-auth.session-token=${await encode({ token, secret })}`
        : "";
      return proxy(
        new NextRequest(`http://localhost:3002${pathname}`, {
          headers: { cookie },
        }),
      );
    }

    for (const locale of ["ar", "en"]) {
      for (const route of [
        "/profile",
        "/checkout",
        "/favorites",
        "/dashboard",
        "/dashboard/products/new",
      ]) {
        const response = await request(`/${locale}${route}?tab=orders`);
        assert.equal(response.status, 307, route);
        const location = new URL(response.headers.get("location"));
        assert.equal(
          location.pathname,
          `/${locale}/auth/${route.startsWith("/dashboard") ? "login" : "signin"}`,
        );
        assert.equal(
          location.searchParams.get("callbackUrl"),
          `${route}?tab=orders`,
        );
      }
      const user = { sub: "customer", role: "user", accessToken: "api-token" };
      for (const route of ["profile", "checkout", "favorites"]) {
        const response = await request(`/${locale}/${route}`, user);
        assert.equal(response.headers.get("location"), null);
      }
      const denied = await request(`/${locale}/dashboard/products`, user);
      assert.equal(
        new URL(denied.headers.get("location")).pathname,
        `/${locale}`,
      );
      for (const role of ["admin", "manager"]) {
        const allowed = await request(`/${locale}/dashboard/products`, {
          ...user,
          role,
        });
        assert.equal(allowed.headers.get("location"), null);
      }
      for (const token of [{ sub: "customer" }, { accessToken: "api-token" }]) {
        const invalid = await request(`/${locale}/profile`, token);
        assert.equal(
          new URL(invalid.headers.get("location")).pathname,
          `/${locale}/auth/signin`,
        );
      }
      const expiredCookie = await encode({ token: user, secret, maxAge: -120 });
      const expired = await proxy(
        new NextRequest(`http://localhost:3002/${locale}/profile`, {
          headers: { cookie: `next-auth.session-token=${expiredCookie}` },
        }),
      );
      assert.equal(
        new URL(expired.headers.get("location")).pathname,
        `/${locale}/auth/signin`,
      );
      for (const route of [
        "/",
        "/products",
        "/profile-info",
        "/dashboard-preview",
        "/auth/signin",
        "/auth/activate",
        "/auth/new-password",
      ]) {
        const response = await request(
          `/${locale}${route === "/" ? "" : route}`,
        );
        assert.equal(response.headers.get("location"), null, route);
      }
    }
    const invalid = await proxy(
      new NextRequest("http://localhost:3002/en/checkout", {
        headers: { cookie: "next-auth.session-token=invalid" },
      }),
    );
    assert.equal(
      new URL(invalid.headers.get("location")).pathname,
      "/en/auth/signin",
    );
    const unlocalized = await request("/profile");
    assert.equal(
      new URL(unlocalized.headers.get("location")).pathname,
      "/ar/profile",
    );
  } finally {
    if (originalSecret === undefined) delete process.env.NEXTAUTH_SECRET;
    else process.env.NEXTAUTH_SECRET = originalSecret;
    if (originalUrl === undefined) delete process.env.NEXTAUTH_URL;
    else process.env.NEXTAUTH_URL = originalUrl;
  }
});

test("credential sign-in returns to the requested private page without external redirects", async () => {
  const { createCredentialsForm, state } = await loadFixture(
    `
    export { useCredentialsForm as createCredentialsForm } from "./src/features/auth/hooks/use-credentials-form";
    export { state } from "fixture";
  `,
    {
      "@hookform/resolvers/zod": "export const zodResolver = () => {};",
      "@repo/zod": "export const loginSchema = {};",
      "next-auth/react":
        'import { state } from "fixture"; export const getProviders = async () => ({}); export async function signIn(provider, options) { state.callbackUrl = options.callbackUrl; return { ok: true }; }',
      "next/navigation":
        'import { state } from "fixture"; export const useSearchParams = () => new URLSearchParams({ callbackUrl: state.destination });',
      "next-intl":
        'export const useLocale = () => "en"; export const useTranslations = () => value => value;',
      react:
        "export const useEffect = () => {}; export const useState = value => [value, () => {}];",
      "react-hook-form":
        "export const useForm = () => ({ handleSubmit: fn => fn });",
      sonner: "export const toast = { success() {}, error() {} };",
      "@/lib/navigation":
        'import { state } from "fixture"; export const getPathname = ({href, locale}) => `/${locale}${href === "/" ? "" : href}`; export const useRouter = () => ({ replace(path) { state.replaced = path; }, refresh() {} });',
      "@/lib": "export const apiClient = {};",
      "../activation-session": "export const activationSession = {};",
      fixture:
        'export const state = { destination: "/", callbackUrl: null, replaced: null };',
    },
  );
  for (const destination of [
    "/profile?tab=orders",
    "/favorites",
    "/checkout",
    "/products/123",
  ]) {
    state.destination = destination;
    await createCredentialsForm("shop").onSubmit({
      email: "test@example.com",
      password: "password",
    });
    assert.equal(state.callbackUrl, `/en${destination}`);
    assert.equal(state.replaced, destination);
  }
  state.destination = "//evil.test";
  await createCredentialsForm("shop").onSubmit({});
  assert.equal(state.replaced, "/");
  state.destination = "/dashboard/products/new?source=menu";
  await createCredentialsForm("dashboard").onSubmit({});
  assert.equal(state.replaced, state.destination);
  state.destination = "/dashboard-preview";
  await createCredentialsForm("dashboard").onSubmit({});
  assert.equal(state.replaced, "/dashboard");
});

async function loadFixture(contents, mocks = {}) {
  const { outputFiles } = await build({
    absWorkingDir: webRoot,
    stdin: { contents, resolveDir: webRoot },
    bundle: true,
    format: "esm",
    platform: "node",
    jsx: "automatic",
    write: false,
    plugins: [
      {
        name: "page-access-fixture",
        setup(builder) {
          builder.onResolve({ filter: /.*/ }, ({ path }) =>
            Object.hasOwn(mocks, path)
              ? { path, namespace: "fixture" }
              : undefined,
          );
          builder.onLoad(
            { filter: /.*/, namespace: "fixture" },
            ({ path }) => ({
              contents: mocks[path],
              resolveDir: webRoot,
            }),
          );
        },
      },
    ],
  });
  return import(
    `data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString("base64")}`
  );
}

test("sign-in return paths stay local and retain protected-page queries", async () => {
  const { getSafeAuthCallback } = await loadFixture(
    'export { getSafeAuthCallback } from "./src/features/auth/routing";',
  );
  for (const destination of [
    "/profile?tab=orders",
    "/checkout",
    "/favorites",
    "/dashboard/products/new",
    "/products/123#reviews",
  ]) {
    assert.equal(getSafeAuthCallback(destination), destination);
  }
  for (const destination of [
    null,
    "https://evil.test",
    "//evil.test",
    "/\\evil.test",
    "/%2f%2fevil.test",
    "/a/..//evil.test",
    "/%61uth/signin",
    "/auth/signup",
    "/api/auth",
    "/en/profile",
    "/%0a/evil.test",
    "/%invalid",
  ]) {
    assert.equal(getSafeAuthCallback(destination), "/", destination);
  }
});

test("server guards reject missing identities, missing API tokens, and dashboard customers", async () => {
  const { requirePageAccess, state } = await loadFixture(
    `
    export { requirePageAccess } from "./src/features/auth/server/page-access";
    export { state } from "fixture";
  `,
    {
      "server-only": "",
      "./auth-options": "export const authOptions = {};",
      "next-auth":
        'import { state } from "fixture"; export const getServerSession = async () => state.session;',
      "next-intl/server":
        'import { state } from "fixture"; export const getLocale = async () => state.locale;',
      "@/lib/navigation":
        "export function redirect({href, locale}) { throw new Error(`${locale}:${href}`); }",
      fixture: 'export const state = { session: null, locale: "en" };',
    },
  );
  for (const locale of ["ar", "en"]) {
    state.locale = locale;
    for (const session of [
      null,
      { user: { id: "customer", role: "user" } },
      { accessToken: "api-token", user: { role: "user" } },
    ]) {
      state.session = session;
      await assert.rejects(requirePageAccess("/profile"), {
        message: `${locale}:/auth/signin?callbackUrl=%2Fprofile`,
      });
    }
    state.session = {
      accessToken: "api-token",
      user: { id: "customer", role: "user" },
    };
    await requirePageAccess("/profile");
    await assert.rejects(requirePageAccess("/dashboard"), {
      message: `${locale}:/`,
    });
    for (const role of ["manager", "admin"]) {
      state.session.user.role = role;
      await requirePageAccess("/dashboard");
    }
  }
});

test("private customer pages authorize before loading data or rendering", async () => {
  const { checkout, profile, favorites, state } = await loadFixture(
    `
    export { default as checkout } from "./src/app/[locale]/(public)/checkout/page";
    export { default as profile } from "./src/app/[locale]/(public)/profile/page";
    export { default as favorites } from "./src/app/[locale]/(public)/favorites/page";
    export { state } from "fixture";
  `,
    {
      "@/features/auth/server":
        'import { state } from "fixture"; export async function requirePageAccess(path) { state.paths.push(path); if (!state.allowed) throw new Error("sign in"); }',
      "@/features/cities/server":
        'import { state } from "fixture"; export async function getCityOptions() { state.loads++; return []; }',
      "@/features/governments/server":
        'import { state } from "fixture"; export async function getGovernmentOptions() { state.loads++; return []; }',
      "@/features/checkout": "export function CheckoutView() {}",
      "@/features/account": "export function ProfileView() {}",
      "@/features/favorites": "export function FavoritesView() {}",
      "react/jsx-runtime":
        "export const jsx = (type, props) => ({type, props});",
      fixture: "export const state = { paths: [], loads: 0, allowed: false };",
    },
  );
  const props = { searchParams: Promise.resolve({ tab: "orders" }) };
  for (const page of [checkout, profile, favorites]) {
    await assert.rejects(page(props), /sign in/);
  }
  assert.equal(state.loads, 0);
  assert.deepEqual(state.paths, ["/checkout", "/profile", "/favorites"]);
  state.allowed = true;
  await checkout();
  const rendered = await profile(props);
  await favorites();
  assert.equal(state.loads, 4);
  assert.deepEqual(rendered.props.cities, []);
  assert.deepEqual(rendered.props.governments, []);
});
