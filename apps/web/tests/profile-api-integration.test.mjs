import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const accountDirectory = fileURLToPath(
  new URL("../src/features/account/", import.meta.url),
);

test("profile reads and updates the signed-in user through the OpenAPI query client", async () => {
  const hook = await readFile(
    `${accountDirectory}hooks/use-profile-form.ts`,
    "utf8",
  );

  assert.match(hook, /apiQuery\.useQuery\("get", "\/users\/getMe"/);
  assert.match(hook, /apiQuery\.useMutation\("put", "\/users\/updateMe"\)/);
  assert.match(hook, /invalidateQueries/);
});
