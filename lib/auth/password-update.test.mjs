// Run with: node --test lib/auth/password-update.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { classifyPasswordUpdateFailure } from "./password-update.ts";

test("a password Descope rejects keeps the invitation so the user can retry", () => {
  assert.equal(classifyPasswordUpdateFailure(401, "E062906"), "weak");
});

test("a 401 for any other reason still ends the invitation as expired", () => {
  assert.equal(classifyPasswordUpdateFailure(401, "E062003"), "expired");
  assert.equal(classifyPasswordUpdateFailure(401, undefined), "expired");
});

test("rate limits and outages keep the invitation", () => {
  assert.equal(classifyPasswordUpdateFailure(429, undefined), "rate");
  assert.equal(classifyPasswordUpdateFailure(500, "E061001"), "unavailable");
});

test("unrecognised failures keep the invitation and ask for a stronger password", () => {
  assert.equal(classifyPasswordUpdateFailure(400, "E000000"), "weak");
});
