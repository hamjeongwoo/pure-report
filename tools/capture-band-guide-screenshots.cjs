const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const screenshotDir = path.join(root, "docs", "screenshots");
const port = 4188;
const host = "127.0.0.1";
const browserExecutable =
  process.env.PURE_REPORT_BROWSER_EXE ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function createServer() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${host}`);
      let pathname = decodeURIComponent(url.pathname);
      if (pathname === "/") pathname = "/index.html";
      const filePath = path.normalize(path.join(root, pathname));
      if (!filePath.startsWith(root)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      const data = await fs.readFile(filePath);
      res.writeHead(200, {
        "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream"
      });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  });
}

async function withServer(callback) {
  const server = createServer();
  await new Promise((resolve) => server.listen(port, host, resolve));
  try {
    return await callback();
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function main() {
  await fs.mkdir(screenshotDir, { recursive: true });

  const results = {};

  await withServer(async () => {
    const browser = await chromium.launch({
      headless: true,
      executablePath: browserExecutable
    });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      deviceScaleFactor: 1
    });
    const page = await context.newPage();
    const url = (file) => `http://${host}:${port}/${file}`;
    const screenshot = (name) => page.screenshot({
      path: path.join(screenshotDir, name),
      fullPage: false
    });

    await page.goto(url("designer.html"), { waitUntil: "load" });
    await page.waitForTimeout(700);
    await page.locator("#canvasScroller").evaluate((el) => {
      el.scrollTop = 0;
      el.scrollLeft = 0;
    });
    await screenshot("13-band-guides-overview.png");

    await page.locator("#canvasScroller").evaluate((el) => {
      el.scrollTop = 210;
      el.scrollLeft = 0;
    });
    await page.waitForTimeout(150);
    await screenshot("14-band-detail-group-guides.png");

    await page.locator('[data-id="cmp-detail-product"]').click();
    await page.waitForTimeout(200);
    await screenshot("15-band-component-property.png");
    results.detailComponentProperty = await page.locator("#propertyForm").innerText();

    await page.locator("#reportCanvas").click({ position: { x: 760, y: 20 } });
    await page.waitForTimeout(150);
    await screenshot("16-band-editor-settings.png");
    results.bandEditor = await page.locator("#propertyForm").innerText();

    await page.goto(url("viewer.html"), { waitUntil: "load" });
    await page.waitForTimeout(700);
    await page.locator("#viewerWorkspace").evaluate((el) => {
      el.scrollTop = 0;
    });
    await screenshot("17-viewer-band-render-top.png");

    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(150);
    await screenshot("18-viewer-band-render-summary.png");

    await browser.close();
  });

  await fs.writeFile(
    path.join(screenshotDir, "band-qa-results.json"),
    JSON.stringify(results, null, 2),
    "utf-8"
  );
  console.log(JSON.stringify(results, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
