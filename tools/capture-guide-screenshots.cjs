const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const screenshotDir = path.join(root, "docs", "screenshots");
const port = 4187;
const host = "127.0.0.1";
const browserExecutable =
  process.env.PURE_REPORT_BROWSER_EXE ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png"
};

function createStaticServer() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${host}`);
      let pathname = decodeURIComponent(url.pathname);
      if (pathname === "/") pathname = "/index.html";

      const filePath = path.normalize(path.join(root, pathname));
      if (!filePath.startsWith(root)) {
        res.writeHead(403, { "Content-Type": "text/plain" });
        res.end("Forbidden");
        return;
      }

      const data = await fs.readFile(filePath);
      res.writeHead(200, {
        "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream"
      });
      res.end(data);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
    }
  });
}

async function withServer(callback) {
  const server = createStaticServer();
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
  const logs = [];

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

    page.on("console", (msg) => {
      if (["error", "warning"].includes(msg.type())) {
        logs.push({ type: msg.type(), text: msg.text() });
      }
    });
    page.on("pageerror", (error) => logs.push({ type: "pageerror", text: error.message }));

    const url = (file) => `http://${host}:${port}/${file}`;
    const screenshot = async (name) => {
      await page.screenshot({ path: path.join(screenshotDir, name), fullPage: false });
    };

    await page.goto(url("index.html"), { waitUntil: "load" });
    await screenshot("01-home.png");
    results.home = {
      title: await page.title(),
      h1: await page.locator("h1").innerText()
    };

    await page.goto(url("viewer.html"), { waitUntil: "load" });
    await page.waitForTimeout(700);
    await screenshot("02-viewer-sample-package.png");
    results.viewerInitial = await page.evaluate(() => ({
      pages: document.querySelectorAll(".viewer-page").length,
      parameters: Array.from(document.querySelectorAll("#parameterPanel [data-parameter-name]")).map((el) => el.getAttribute("data-parameter-name")),
      textIncludes: {
        coverTitle: document.body.innerText.includes("Security Evidence Report"),
        coverCustomer: document.body.innerText.includes("Acme Security"),
        summary: document.body.innerText.includes("Evidence Summary")
      },
      pageNumbers: Array.from(document.querySelectorAll('[data-type="pageNumber"]')).map((el) => el.textContent.trim())
    }));

    await page.locator("#viewerZoomInBtn").click();
    await page.waitForTimeout(150);
    await screenshot("03-viewer-zoom.png");
    results.viewerZoomLabel = await page.locator("#viewerZoomLabel").innerText();

    await page.locator("#templateInput").fill("{ bad json");
    await page.locator("#renderBtn").click();
    await page.waitForTimeout(250);
    await screenshot("04-viewer-json-error.png");
    results.viewerError = await page.locator("#viewerStatus").innerText();

    await page.goto(url("designer.html"), { waitUntil: "load" });
    await page.waitForTimeout(700);
    await screenshot("05-designer-initial.png");
    results.designerInitial = await page.evaluate(() => ({
      components: document.querySelectorAll(".designer-component").length,
      bands: Array.from(document.querySelectorAll(".band-guide-label")).map((el) => el.textContent.trim()),
      fields: Array.from(document.querySelectorAll(".field-item")).map((el) => el.textContent.trim()),
      property: document.querySelector("#propertyForm")?.innerText || ""
    }));

    await page.locator('[data-id="cmp-title"]').click();
    await page.waitForTimeout(200);
    await screenshot("06-designer-selected-text.png");
    results.selectedProperty = await page.locator("#propertyForm").innerText();

    await page.keyboard.press("Control+C");
    await page.keyboard.press("Control+V");
    await page.waitForTimeout(300);
    await screenshot("07-designer-copy-paste.png");
    results.afterPaste = await page.evaluate(() => ({
      components: document.querySelectorAll(".designer-component").length,
      selected: Array.from(document.querySelectorAll(".designer-component.selected")).map((el) => el.dataset.id)
    }));

    await page.keyboard.press("Control+Z");
    await page.waitForTimeout(200);
    await screenshot("08-designer-undo.png");
    results.afterUndo = await page.evaluate(() => document.querySelectorAll(".designer-component").length);

    await page.locator('[data-id="cmp-title"]').click({ modifiers: ["Control"] });
    await page.locator('[data-id="cmp-customer"]').click({ modifiers: ["Control"] });
    await page.waitForTimeout(200);
    await screenshot("09-designer-multi-select.png");
    results.multiSelect = await page.locator("#propertyForm").innerText();

    await page.locator("#togglePropertyPanelBtn").click();
    await page.waitForTimeout(200);
    await screenshot("10-designer-property-collapsed.png");
    results.propertyCollapsed = await page.locator("#designerShell").evaluate((el) => el.classList.contains("property-collapsed"));

    await page.locator("#togglePropertyPanelBtn").click();
    await page.waitForTimeout(100);
    const popupPromise = page.waitForEvent("popup", { timeout: 5000 }).catch(() => null);
    await page.locator("#previewBtn").click();
    const popup = await popupPromise;
    if (popup) {
      await popup.waitForLoadState("load");
      await popup.waitForTimeout(700);
      await popup.screenshot({ path: path.join(screenshotDir, "11-designer-preview-popup.png"), fullPage: false });
      results.previewPopup = await popup.evaluate(() => ({
        url: location.href,
        controlsHidden: document.body.classList.contains("preview-controls-hidden"),
        pages: document.querySelectorAll(".viewer-page").length,
        hasToggle: !document.querySelector("#previewControlsToggle")?.hidden
      }));

      await popup.locator("#previewControlsToggle").click();
      await popup.waitForTimeout(200);
      await popup.screenshot({ path: path.join(screenshotDir, "12-preview-controls-visible.png"), fullPage: false });
      results.previewAfterToggle = await popup.evaluate(() => ({
        controlsHidden: document.body.classList.contains("preview-controls-hidden")
      }));
      await popup.close();
    } else {
      results.previewPopup = { error: "Preview popup did not open in headless test." };
    }

    await browser.close();
  });

  await fs.writeFile(path.join(screenshotDir, "qa-results.json"), JSON.stringify({ results, logs }, null, 2), "utf-8");
  console.log(JSON.stringify({ results, logs, screenshotDir }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
