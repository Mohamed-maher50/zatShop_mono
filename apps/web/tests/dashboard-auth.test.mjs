import assert from "node:assert/strict";
import test from "node:test";

const baseUrl = process.env.AUTH_TEST_WEB_URL;

test(
  "signed out visitors are redirected from the dashboard",
  {
    skip: !baseUrl,
  },
  async () => {
    const response = await fetch(`${baseUrl}/ar/dashboard`, {
      redirect: "manual",
    });

    assert.ok([307, 308].includes(response.status));
    assert.equal(
      new URL(response.headers.get("location"), baseUrl).pathname,
      "/ar/auth/login",
    );
  },
);
