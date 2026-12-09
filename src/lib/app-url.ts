export function getAppUrl() {
  const configuredUrl = process.env.APP_URL || process.env.AUTH_URL;
  return (configuredUrl || "http://localhost:3000").replace(/\/+$/, "");
}
