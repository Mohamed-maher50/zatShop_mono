import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const messagesDirectory = fileURLToPath(
  new URL("../src/i18n/messages/", import.meta.url),
);

function messageKeys(value, path = "") {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return [path];
  }

  return Object.entries(value).flatMap(([key, nestedValue]) =>
    messageKeys(nestedValue, path ? `${path}.${key}` : key),
  );
}

test("homepage has the same Arabic and English message keys", async () => {
  const [arabicSource, englishSource] = await Promise.all([
    readFile(`${messagesDirectory}ar.json`, "utf8"),
    readFile(`${messagesDirectory}en.json`, "utf8"),
  ]);
  const arabic = JSON.parse(arabicSource);
  const english = JSON.parse(englishSource);

  assert.deepEqual(
    messageKeys(arabic.home).sort(),
    messageKeys(english.home).sort(),
  );
  assert.deepEqual(
    messageKeys(arabic.homePage).sort(),
    messageKeys(english.homePage).sort(),
  );
});

const baseUrl = process.env.HOME_BASE_URL;

for (const locale of ["en", "ar"]) {
  test(
    `${locale} homepage uses localized category links`,
    { skip: !baseUrl },
    async () => {
      const response = await fetch(`${baseUrl}/${locale}`);
      assert.equal(response.status, 200);
      const html = await response.text();
      assert.ok(html.includes(`href="/${locale}/categories/decor"`));
      assert.ok(html.includes(`href="/${locale}/categories/antique"`));
      assert.ok(!html.includes(`href="/${locale}//categories/`));
    },
  );
}
