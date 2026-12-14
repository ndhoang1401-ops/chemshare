import { chromium } from "@playwright/test";

const browser = await chromium.launch({ headless: true });
const results = [];
for (const theme of ["light", "dark"]) {
  for (const route of ["/", "/search", "/tools", "/login", "/register"]) {
    for (const viewport of [
      { name: "narrow", width: 320, height: 700 },
      { name: "mobile", width: 390, height: 844 },
      { name: "tablet", width: 768, height: 1024 },
      { name: "desktop", width: 1440, height: 1000 },
    ]) {
      const page = await browser.newPage({
        viewport: { width: viewport.width, height: viewport.height },
        colorScheme: theme,
      });
      await page.addInitScript((initialTheme) => {
        localStorage.setItem("theme", initialTheme);
      }, theme);
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(`http://localhost:3000${route}`, {
        waitUntil: "networkidle",
      });
      const result = await page.evaluate(
        ({ name, route, theme, errors }) => {
          const hero =
            document.querySelector(".glass-hero-badge")?.parentElement;
          const heading = document.querySelector("main h1");
          const heroRadius = hero
            ? Number.parseFloat(getComputedStyle(hero).borderTopLeftRadius)
            : null;
          const heroPadding = hero
            ? Number.parseFloat(getComputedStyle(hero).paddingLeft)
            : null;
          const headingSize = heading
            ? Number.parseFloat(getComputedStyle(heading).fontSize)
            : null;
          const expectedHeroPadding =
            innerWidth >= 1024
              ? 56
              : innerWidth >= 640
                ? 40
                : innerWidth >= 360
                  ? 20
                  : 16;
          const styleIssues =
            route === "/" &&
            (heroRadius === null ||
              heroRadius === 0 ||
              heroPadding !== expectedHeroPadding ||
              headingSize === null ||
              headingSize < 24)
              ? ["Homepage design styles are missing or incorrectly applied"]
              : [];
          const horizontalOverflow =
            document.documentElement.scrollWidth > innerWidth;
          const issues = [
            ...(horizontalOverflow ? ["Horizontal overflow"] : []),
            ...errors.map((error) => `Page error: ${error}`),
            ...styleIssues,
          ];

          return {
            route,
            theme,
            viewport: name,
            title: document.title,
            width: innerWidth,
            documentWidth: document.documentElement.scrollWidth,
            horizontalOverflow,
            darkMode: document.documentElement.classList.contains("dark"),
            glassPanels: document.querySelectorAll(".glass-panel").length,
            cards: document.querySelectorAll(".glass-card").length,
            heading: document.querySelector("h1")?.innerText,
            heroRadius,
            heroPadding,
            headingSize,
            bodyStart: document.body.innerText.slice(0, 180),
            errors,
            issues,
          };
        },
        { name: viewport.name, route, theme, errors },
      );
      results.push(result);
      await page.close();
    }
  }
}
await browser.close();
console.log(JSON.stringify(results, null, 2));
const failures = results.filter((result) => result.issues.length > 0);
if (failures.length > 0) {
  console.error(`${failures.length} responsive UI check(s) failed.`);
  process.exitCode = 1;
}
