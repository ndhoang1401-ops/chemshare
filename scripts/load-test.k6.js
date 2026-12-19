import http from "k6/http";
import { check, sleep } from "k6";

/**
 * Kịch bản đo tải cục bộ cho Nguyên Tố (CHỈ chạy trên môi trường local).
 * KHÔNG chạy vào production/Neon.
 *
 * Ví dụ chạy:
 *   k6 run -e BASE_URL=http://127.0.0.1:3100 -e DOC_SLUG=<slug> scripts/load-test.k6.js
 */
const BASE_URL = __ENV.BASE_URL || "http://127.0.0.1:3100";
const DOC_SLUG = __ENV.DOC_SLUG || "";

export const options = {
  stages: [
    { duration: "15s", target: 10 },
    { duration: "20s", target: 50 },
    { duration: "20s", target: 100 },
    { duration: "10s", target: 0 },
  ],
  thresholds: {
    http_req_failed: ["rate<0.05"],
    http_req_duration: ["p(95)<2000"],
  },
};

export default function runLoadScenario() {
  const home = http.get(`${BASE_URL}/`);
  check(home, { "home 200": (r) => r.status === 200 });

  const search = http.get(`${BASE_URL}/search?q=hoa+hoc+8`);
  check(search, { "search 200": (r) => r.status === 200 });

  if (DOC_SLUG) {
    const detail = http.get(`${BASE_URL}/documents/${DOC_SLUG}`);
    check(detail, { "detail 200": (r) => r.status === 200 });
  }

  sleep(0.5);
}
