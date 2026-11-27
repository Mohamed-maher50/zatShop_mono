import assert from "node:assert/strict";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import { build } from "esbuild";

test("activation provider validates the code/ticket and creates a session from the API identity", async () => {
  const directory = path.resolve("node_modules/.cache");
  await mkdir(directory, { recursive: true });
  const output = path.join(directory, `activation-provider-${process.pid}.cjs`);
  const calls = [];
  let accepted = true;
  globalThis.__activationApi = async (...args) => {
    calls.push(args);
    return accepted
      ? {
          data: {
            data: {
              _id: "verified-user",
              name: "Customer",
              email: "audit@example.com",
              role: "user",
            },
            token: "api-access-token",
          },
          response: { ok: true },
        }
      : { error: { message: "Invalid proof" }, response: { ok: false } };
  };
  try {
    const result = await build({
      entryPoints: ["src/features/auth/server/auth-options.ts"],
      bundle: true,
      format: "cjs",
      platform: "node",
      packages: "external",
      write: false,
      plugins: [
        {
          name: "auth-dependencies",
          setup(builder) {
            builder.onResolve({ filter: /^(server-only|@\/lib)$/ }, (args) => ({
              path: args.path,
              namespace: "auth-test",
            }));
            builder.onLoad(
              { filter: /.*/, namespace: "auth-test" },
              (args) => ({
                contents:
                  args.path === "server-only"
                    ? ""
                    : "export const apiClient = { POST: (...args) => globalThis.__activationApi(...args) };",
              }),
            );
          },
        },
      ],
    });
    await writeFile(output, result.outputFiles[0].contents);
    const { authOptions } = createRequire(import.meta.url)(output);
    const provider = authOptions.providers.find(
      (provider) => provider.options?.id === "activation",
    );
    const input = {
      email: "audit@example.com",
      verificationCode: "000123",
      activationToken: "t".repeat(64),
      locale: "en",
    };
    assert.equal(
      await provider.options.authorize({
        ...input,
        activationToken: undefined,
      }),
      null,
    );
    assert.equal(calls.length, 0);
    const user = await provider.options.authorize(input);
    assert.deepEqual(calls[0], [
      "/auth/activate",
      {
        body: {
          email: input.email,
          verificationCode: input.verificationCode,
          activationToken: input.activationToken,
        },
        headers: { "Accept-Language": "en" },
      },
    ]);
    const token = await authOptions.callbacks.jwt({ token: {}, user });
    const session = await authOptions.callbacks.session({
      session: { user: {} },
      token,
    });
    assert.equal(session.user.id, "verified-user");
    assert.equal(session.accessToken, "api-access-token");
    assert.equal(session.activationToken, undefined);
    accepted = false;
    assert.equal(await provider.options.authorize(input), null);
  } finally {
    delete globalThis.__activationApi;
    await unlink(output).catch(() => {});
  }
});
