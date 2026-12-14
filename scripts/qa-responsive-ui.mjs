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
      results.push(
        await page.evaluate(
          ({ name, route, theme, errors }) => ({
            route,
            theme,
            viewport: name,
            title: document.title,
            width: innerWidth,
            documentWidth: document.documentElement.scrollWidth,
            horizontalOverflow:
              document.documentElement.scrollWidth > innerWidth,
            darkMode: document.documentElement.classList.contains("dark"),
            glassPanels: document.querySelectorAll(".glass-panel").length,
            cards: document.querySelectorAll(".glass-card").length,
            heading: document.querySelector("h1")?.innerText,
            bodyStart: document.body.innerText.slice(0, 180),
            errors,
          }),
          { name: viewport.name, route, theme, errors },
        ),
      );
      await page.close();
    }
  }
}
await browser.close();
console.log(JSON.stringify(results, null, 2));
