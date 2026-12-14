import assert from "node:assert/strict";
import test from "node:test";

test("verification email fallback exposes the link only in development", async () => {
  const env = process.env as Record<string, string | undefined>;
  const previousNodeEnv = env.NODE_ENV;
  const previousSmtpHost = env.EMAIL_SERVER_HOST;
  const output: string[] = [];
  const errors: string[] = [];
  const originalLog = console.log;
  const originalError = console.error;

  delete env.EMAIL_SERVER_HOST;
  console.log = (...values: unknown[]) => output.push(values.join(" "));
  console.error = (...values: unknown[]) => errors.push(values.join(" "));

  try {
    const { sendMail } = await import("../src/lib/email");
    const message = {
      to: "member@example.test",
      subject: "Email verification",
      html: "<p>link</p>",
      text: "https://example.test/verify-email?token=private-token",
    };

    env.NODE_ENV = "production";
    assert.equal(await sendMail(message), false);
    assert.equal(output.length, 0);
    assert.equal(
      errors.some((entry) => entry.includes("private-token")),
      false,
    );

    env.NODE_ENV = "development";
    assert.equal(await sendMail(message), false);
    assert.equal(
      output.some((entry) => entry.includes("private-token")),
      true,
    );
  } finally {
    console.log = originalLog;
    console.error = originalError;
    if (previousNodeEnv === undefined) delete env.NODE_ENV;
    else env.NODE_ENV = previousNodeEnv;
    if (previousSmtpHost === undefined) delete env.EMAIL_SERVER_HOST;
    else env.EMAIL_SERVER_HOST = previousSmtpHost;
  }
});
