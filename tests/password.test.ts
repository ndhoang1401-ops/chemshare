import assert from "node:assert/strict";
import { test } from "node:test";
import { hashPassword, verifyPassword } from "../src/lib/password";

const legacyHash =
  "$argon2id$v=19$m=19456,t=2,p=1$5huCCsRtNSWf/w9GRYD2uA$DGUaXU5quFDVnx0vfAbAJjT2Lnhl4HLzudCRKIq85q8";

test("new hashes verify and reject a different password", async () => {
  const hash = await hashPassword("test-password");

  assert.match(hash, /^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
  assert.equal(await verifyPassword(hash, "test-password"), true);
  assert.equal(await verifyPassword(hash, "wrong-password"), false);
});

test("WASM verifier accepts existing native Argon2id hashes", async () => {
  assert.equal(await verifyPassword(legacyHash, "sample-password"), true);
  assert.equal(await verifyPassword(legacyHash, "wrong-password"), false);
});
