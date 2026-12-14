import assert from "node:assert/strict";
import test from "node:test";
import { getClientIp } from "../src/lib/rate-limit";

function withRateLimitEnvironment(
  variables: Record<string, string | undefined>,
  run: () => void,
) {
  const previous = Object.fromEntries(
    Object.keys(variables).map((key) => [key, process.env[key]]),
  );
  for (const [key, value] of Object.entries(variables)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }

  try {
    run();
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test("ignores client-supplied forwarding headers without trusted proxy config", () => {
  withRateLimitEnvironment(
    { VERCEL: undefined, RATE_LIMIT_TRUSTED_IP_HEADER: undefined },
    () => {
      const request = new Request("https://example.test", {
        headers: {
          "x-forwarded-for": "203.0.113.8",
          "x-real-ip": "203.0.113.9",
        },
      });
      assert.equal(getClientIp(request), "unknown");
    },
  );
});

test("uses the platform-provided Vercel client address, not x-forwarded-for", () => {
  withRateLimitEnvironment(
    { VERCEL: "1", RATE_LIMIT_TRUSTED_IP_HEADER: undefined },
    () => {
      const request = new Request("https://example.test", {
        headers: {
          "x-forwarded-for": "203.0.113.8",
          "x-real-ip": "198.51.100.4",
        },
      });
      assert.equal(getClientIp(request), "198.51.100.4");
    },
  );
});

test("uses only a single configured trusted-proxy address", () => {
  withRateLimitEnvironment(
    { VERCEL: undefined, RATE_LIMIT_TRUSTED_IP_HEADER: "cf-connecting-ip" },
    () => {
      assert.equal(
        getClientIp(
          new Request("https://example.test", {
            headers: { "cf-connecting-ip": "192.0.2.6" },
          }),
        ),
        "192.0.2.6",
      );
      assert.equal(
        getClientIp(
          new Request("https://example.test", {
            headers: { "cf-connecting-ip": "192.0.2.6, 192.0.2.7" },
          }),
        ),
        "unknown",
      );
    },
  );
});
