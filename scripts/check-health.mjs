const healthUrl = process.env.HEALTH_URL ?? "http://localhost:3000/api/health";
const timeoutMs = 10_000;
const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), timeoutMs);
const startedAt = performance.now();

try {
  const response = await fetch(healthUrl, {
    method: "GET",
    cache: "no-store",
    signal: controller.signal,
  });
  const result = await response.json().catch(() => null);
  const elapsedMs = Math.round(performance.now() - startedAt);

  if (!response.ok || result?.status !== "ok") {
    console.error(
      `Health check failed (HTTP ${response.status}, ${elapsedMs} ms).`,
    );
    process.exitCode = 1;
  } else {
    console.log(`Health check passed (${elapsedMs} ms).`);
  }
} catch (error) {
  const reason =
    error instanceof Error && error.name === "AbortError"
      ? `timed out after ${timeoutMs} ms`
      : "request failed";
  console.error(`Health check ${reason}.`);
  process.exitCode = 1;
} finally {
  clearTimeout(timeout);
}
