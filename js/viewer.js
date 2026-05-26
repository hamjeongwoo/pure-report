class ReportRenderer {
  constructor(pageElement, registry) {
    this.pageElement = pageElement;
    this.registry = registry;
    this.pages = [];
  }

  render(input, fallbackData) {
    const items = this.normalizeRenderItems(input, fallbackData);
    this.resetPages();

    items.forEach((item) => {
      this.renderTemplate(item.template, item.data, item.parameters);
    });

    this.updatePageNumbers();
  }

  normalizeRenderItems(input, fallbackData) {
    if (Array.isArray(input)) {
      return input.map((item) => this.createRenderItem(item, fallbackData, {}));
    }

    if (input && input.type === "reportPackage" && Array.isArray(input.templates)) {
      const packageParameters = input.parameters || {};
      return input.templates.map((item) => {
        const renderItem = this.createRenderItem(item, input.data || fallbackData, packageParameters);
        return renderItem;
      });
    }

    return [this.createRenderItem(input, fallbackData, {})];
  }

  createRenderItem(item, fallbackData, inheritedParameters) {
    const template = item?.template || item || {};
    const data = item?.data || template.data || fallbackData || {};
    const parameters = {
      ...(inheritedParameters || {}),
      ...(template.parameters || {}),
      ...(item?.parameters || {})
    };

    return {
      template: {
        ...template,
        parameters
      },
      data,
      parameters
    };
  }

  renderTemplate(template, data, parameters) {
    const model = new ReportModel(template);
    const bindingEngine = new BindingEngine(data);
    bindingEngine.setParameters(parameters || model.template.parameters || {});
    bindingEngine.calculateVariables(model.template.variables || {}, data);

    if (this.hasBandComponents(model.template)) {
      this.renderBandReport(model.template, bindingEngine);
    } else {
      this.renderLegacyPage(model.template, bindingEngine);
    }
  }

  hasBandComponents(template) {
    if (template.settings?.useBands === false) return false;
    return template.components.some((component) => component.bandId);
  }

  renderLegacyPage(template, bindingEngine) {
    const page = this.createPage(template.page, this.pages.length + 1);
    template.components
      .slice()
      .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
      .forEach((componentData) => this.appendComponent(page, componentData, bindingEngine));
  }

  renderBandReport(template, bindingEngine) {
    const page = template.page;
    const bands = this.getBands(template);
    const footerHeight = NumberUtil.toNumber(bands.pageFooter?.height, 0);
    const footerTop = page.height - (page.margin?.bottom || 0) - footerHeight;
    let currentPage = this.createPage(page, this.pages.length + 1);
    let y = page.margin?.top || 0;

    const renderBand = (band, rowData = null, options = {}) => {
      if (!band) return;
      const height = NumberUtil.toNumber(band.height, 0);
      if (!options.allowOverflow && y + height > footerTop) {
        renderPageFooter(currentPage);
        currentPage = this.createPage(page, this.pages.length + 1);
        y = page.margin?.top || 0;
        renderPageHeader(currentPage);
      }
      const bandElement = this.createBandElement(band, y, page, options.rowIndex || 0);
      currentPage.appendChild(bandElement);
      this.renderBandComponents(bandElement, template, band, bindingEngine, rowData);
      y += height;
    };

    const renderPageHeader = () => {
      if (bands.pageHeader) renderBand(bands.pageHeader, null, { allowOverflow: true });
    };

    const renderPageFooter = (targetPage) => {
      if (!bands.pageFooter || targetPage.dataset.footerRendered === "true") return;
      const band = bands.pageFooter;
      const bandElement = this.createBandElement(band, footerTop, page, 0);
      targetPage.appendChild(bandElement);
      this.renderBandComponents(bandElement, template, band, bindingEngine, {
        pageNumber: Number(targetPage.dataset.pageNumber),
        totalPages: 0
      });
      targetPage.dataset.footerRendered = "true";
    };

    if (bands.title) renderBand(bands.title, null, { allowOverflow: true });
    renderPageHeader();

    const detailBand = bands.detail;
    if (detailBand) {
      const rows = this.resolveDetailRows(detailBand, bindingEngine);
      if (rows.length === 0) {
        this.renderEmptyDetail(template, currentPage, detailBand, page, y, bindingEngine);
        y += NumberUtil.toNumber(detailBand.height, 0);
      } else if (detailBand.groupBy) {
        const groups = this.groupRows(rows, detailBand.groupBy, bindingEngine);
        groups.forEach((group) => {
          const groupData = this.createGroupData(group);
          renderBand(bands.groupHeader, groupData);
          group.rows.forEach((row, rowIndex) => renderBand(detailBand, row, { rowIndex }));
          renderBand(bands.groupFooter, groupData);
        });
      } else {
        rows.forEach((row, rowIndex) => renderBand(detailBand, row, { rowIndex }));
      }
    }

    if (bands.summary) renderBand(bands.summary);
    renderPageFooter(currentPage);
  }

  getBands(template) {
    const result = {};
    (template.bands || []).forEach((band) => {
      result[band.type] = band;
    });
    return result;
  }

  resolveDetailRows(detailBand, bindingEngine) {
    const rows = bindingEngine.resolveExpression(detailBand.dataBinding || detailBand.binding?.expression || "");
    return Array.isArray(rows) ? rows : rows ? [rows] : [];
  }

  renderEmptyDetail(template, pageElement, detailBand, page, y, bindingEngine) {
    const policy = detailBand.emptyPolicy || "message";
    if (policy === "hide") return;
    const bandElement = this.createBandElement(detailBand, y, page, 0);
    pageElement.appendChild(bandElement);
    if (policy === "blank") return;

    const message = detailBand.emptyMessage || "데이터가 없습니다.";
    const messageComponent = {
      id: "empty-detail-message",
      type: "text",
      x: 0,
      y: 0,
      width: page.width - (page.margin?.left || 0) - (page.margin?.right || 0),
      height: detailBand.height,
      zIndex: 1,
      style: {
        fontFamily: "Arial",
        fontSize: 13,
        fontWeight: "400",
        color: "#6b7280",
        backgroundColor: "#ffffff",
        border: "1px solid #cbd5e1",
        textAlign: "center",
        verticalAlign: "middle",
        padding: 6,
        margin: 0
      },
      binding: { expression: "", visibleWhen: "", format: "" },
      props: { text: message }
    };
    this.appendComponent(bandElement, messageComponent, bindingEngine, null, true);
  }

  groupRows(rows, expression, bindingEngine) {
    const groups = [];
    let current = null;

    rows.forEach((row) => {
      const key = String(bindingEngine.resolveExpression(expression, row));
      if (!current || current.key !== key) {
        current = { key, rows: [] };
        groups.push(current);
      }
      current.rows.push(row);
    });

    return groups;
  }

  createGroupData(group) {
    const totalAmount = group.rows.reduce((sum, row) => sum + NumberUtil.toNumber(row.amount, 0), 0);
    return {
      groupKey: group.key,
      groupCount: group.rows.length,
      groupTotalAmount: totalAmount,
      rows: group.rows
    };
  }

  resetPages() {
    const container = this.pageElement.parentElement || this.pageElement;
    container.innerHTML = "";
    this.container = container;
    this.pages = [];
  }

  createPage(page, pageNumber) {
    if (!this.container) {
      this.resetPages();
    }
    const pageElement = DomUtil.create("section", {
      className: "report-page viewer-page",
      attrs: {
        "data-page-number": pageNumber
      },
      style: {
        width: `${page.width}px`,
        height: `${page.height}px`
      }
    });
    pageElement.dataset.pageNumber = String(pageNumber);
    this.container.appendChild(pageElement);
    this.pages.push(pageElement);
    this.pageElement = pageElement;
    return pageElement;
  }

  updatePageNumbers() {
    const totalPages = this.pages.length;
    this.pages.forEach((pageElement, index) => {
      pageElement.querySelectorAll('[data-type="pageNumber"]').forEach((element) => {
        element.textContent = `Page ${index + 1} / ${totalPages}`;
      });
    });
  }

  createBandElement(band, y, page, rowIndex) {
    return DomUtil.create("section", {
      className: `report-band report-band-${band.type}`,
      attrs: {
        "data-band-id": band.id,
        "data-band-type": band.type,
        "data-row-index": rowIndex
      },
      style: {
        position: "absolute",
        left: `${page.margin?.left || 0}px`,
        top: `${y}px`,
        width: `${page.width - (page.margin?.left || 0) - (page.margin?.right || 0)}px`,
        height: `${band.height}px`
      }
    });
  }

  renderBandComponents(bandElement, template, band, bindingEngine, rowData) {
    template.components
      .filter((component) => component.bandId === band.id)
      .slice()
      .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
      .forEach((componentData) => this.appendComponent(bandElement, componentData, bindingEngine, rowData, true));
  }

  appendComponent(parent, componentData, bindingEngine, rowData = null, bandMode = false) {
    try {
      if (!bindingEngine.isVisible(componentData, rowData)) return;
      const component = this.registry.create(componentData);
      const element = component.render(bindingEngine, rowData);
      if (bandMode) {
        element.style.left = `${componentData.x || 0}px`;
        element.style.top = `${componentData.y || 0}px`;
      }
      parent.appendChild(element);
    } catch (error) {
      parent.appendChild(this.createErrorComponent(componentData, error));
    }
  }

  createErrorComponent(componentData, error) {
    return DomUtil.create("div", {
      className: "report-component",
      text: `Render error: ${error.message}`,
      style: {
        left: `${componentData.x || 0}px`,
        top: `${componentData.y || 0}px`,
        width: `${componentData.width || 220}px`,
        height: `${componentData.height || 40}px`,
        border: "1px solid #dc2626",
        color: "#dc2626",
        backgroundColor: "#fff1f2",
        padding: "6px",
        fontSize: "12px"
      }
    });
  }
}

class ViewerApp {
  constructor() {
    this.registry = new ComponentRegistry();
    ComponentBootstrap.registerDefaults(this.registry);
    this.renderer = new ReportRenderer(document.getElementById("viewerPage"), this.registry);
    this.templateInput = document.getElementById("templateInput");
    this.dataInput = document.getElementById("dataInput");
    this.parameterPanel = document.getElementById("parameterPanel");
    this.viewerZoom = document.getElementById("viewerZoom");
    this.status = document.getElementById("viewerStatus");
    this.previewControlsToggle = document.getElementById("previewControlsToggle");
    this.zoom = 1;
  }

  async start() {
    this.applyPreviewMode();
    this.bindEvents();
    await this.loadInitialData();
    this.renderParameterInputs();
    this.render();
  }

  applyPreviewMode() {
    if (!ViewerPopup.isPreviewMode()) return;

    const params = new URLSearchParams(window.location.search);
    const showControls = params.get("controls") === "1";
    document.body.classList.add("preview-mode");
    document.body.classList.toggle("preview-controls-hidden", !showControls);

    if (this.previewControlsToggle) {
      this.previewControlsToggle.hidden = false;
      this.updatePreviewControlsToggleText();
    }
  }

  async loadInitialData() {
    if (ViewerPopup.hasPreviewPayload()) {
      const payload = ViewerPopup.readPreviewPayload();
      this.templateInput.value = JSON.stringify(payload.template || {}, null, 2);
      this.dataInput.value = JSON.stringify(payload.data || {}, null, 2);
      this.showStatus("프리뷰 데이터를 로드했습니다.", false);
      return;
    }

    await this.loadSample();
  }

  bindEvents() {
    document.getElementById("loadSampleBtn").addEventListener("click", async () => {
      await this.loadSample();
      this.renderParameterInputs();
      this.render();
    });
    document.getElementById("renderBtn").addEventListener("click", () => this.render());
    document.getElementById("printBtn").addEventListener("click", () => window.print());
    document.getElementById("viewerZoomInBtn").addEventListener("click", () => this.setZoom(this.zoom + 0.1));
    document.getElementById("viewerZoomOutBtn").addEventListener("click", () => this.setZoom(this.zoom - 0.1));
    this.templateInput.addEventListener("change", () => this.renderParameterInputs());
    this.previewControlsToggle?.addEventListener("click", () => this.togglePreviewControls());
  }

  togglePreviewControls() {
    document.body.classList.toggle("preview-controls-hidden");
    this.updatePreviewControlsToggleText();
  }

  updatePreviewControlsToggleText() {
    if (!this.previewControlsToggle) return;
    const isHidden = document.body.classList.contains("preview-controls-hidden");
    this.previewControlsToggle.textContent = isHidden ? "옵션 보기" : "옵션 숨기기";
  }

  async loadSample() {
    let template;
    let data;

    try {
      const [templateResponse, dataResponse] = await Promise.all([
        fetch("./samples/sample-package.json"),
        fetch("./samples/sample-data.json")
      ]);
      template = await templateResponse.json();
      data = await dataResponse.json();
      this.showStatus("샘플을 로드했습니다.", false);
    } catch {
      template = this.createFallbackPackage();
      data = {};
      this.showStatus("파일 직접 실행 환경이라 내장 샘플을 사용합니다.", false);
    }

    this.templateInput.value = JSON.stringify(template, null, 2);
    this.dataInput.value = JSON.stringify(data, null, 2);
  }

  createFallbackPackage() {
    const firstTemplate = PureReportSample.createTemplate();
    const secondTemplate = JSON.parse(JSON.stringify(firstTemplate));
    secondTemplate.name = "Second Static Page";
    secondTemplate.components = (secondTemplate.components || []).map((component) => {
      const nextComponent = {
        ...component,
        id: `${component.id}-page-2`
      };
      if (component.type === "text" && component.props?.text) {
        nextComponent.props = {
          ...component.props,
          text: "Second Static Page"
        };
      }
      return nextComponent;
    });

    return {
      version: "1.0.0",
      type: "reportPackage",
      name: "Fallback Two Page Package",
      parameters: {
        reportTitle: "Security Evidence Report"
      },
      templates: [
        {
          id: "fallback-page-1",
          name: "Fallback Page 1",
          data: PureReportSample.createData(),
          template: firstTemplate
        },
        {
          id: "fallback-page-2",
          name: "Fallback Page 2",
          data: PureReportSample.createData(),
          template: secondTemplate
        }
      ]
    };
  }

  renderParameterInputs() {
    this.parameterPanel.innerHTML = "";
    let template;
    try {
      template = this.parseJson(this.templateInput.value, "Template JSON");
    } catch {
      return;
    }

    Object.entries(template.parameters || {}).forEach(([key, value]) => {
      const label = DomUtil.create("label", { text: key });
      const input = DomUtil.create("input", {
        attrs: {
          "data-parameter-name": key
        }
      });
      input.value = String(value ?? "");
      label.appendChild(input);
      this.parameterPanel.appendChild(label);
    });
  }

  collectParameters(template) {
    const parameters = { ...(template.parameters || {}) };
    this.parameterPanel.querySelectorAll("[data-parameter-name]").forEach((input) => {
      parameters[input.dataset.parameterName] = input.value;
    });
    return parameters;
  }

  render() {
    try {
      const template = this.parseJson(this.templateInput.value, "Template JSON");
      const data = this.parseJson(this.dataInput.value, "Data JSON");
      this.applyParameters(template, this.collectParameters(template));
      this.renderer.render(template, data);
      this.showStatus("렌더링 완료", false);
    } catch (error) {
      this.showStatus(error.message, true);
    }
  }

  applyParameters(template, parameters) {
    if (Array.isArray(template)) return;
    template.parameters = parameters;
  }

  parseJson(value, label) {
    try {
      return JSON.parse(value || "{}");
    } catch (error) {
      throw new Error(`${label} 파싱 실패: ${error.message}`);
    }
  }

  setZoom(value) {
    this.zoom = Math.min(2, Math.max(0.4, Number(value.toFixed(2))));
    this.viewerZoom.style.transform = `scale(${this.zoom})`;
    document.getElementById("viewerZoomLabel").textContent = `${Math.round(this.zoom * 100)}%`;
  }

  showStatus(message, isError) {
    this.status.textContent = message;
    this.status.classList.add("visible");
    this.status.style.backgroundColor = isError ? "#991b1b" : "#111827";
    window.clearTimeout(this.statusTimer);
    this.statusTimer = window.setTimeout(() => {
      this.status.classList.remove("visible");
    }, isError ? 6000 : 2500);
  }
}

class ViewerPopup {
  static get storageKey() {
    return "pure-report-preview";
  }

  static open(template, data, options = {}) {
    const payload = {
      template,
      data,
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(ViewerPopup.storageKey, JSON.stringify(payload));
    const controls = options.showControls ? "1" : "0";
    window.open(`./viewer.html?preview=1&popup=1&controls=${controls}`, "pureReportPreview", "width=1200,height=900,noopener");
  }

  static isPreviewMode() {
    return new URLSearchParams(window.location.search).get("preview") === "1";
  }

  static hasPreviewPayload() {
    return ViewerPopup.isPreviewMode() && Boolean(localStorage.getItem(ViewerPopup.storageKey));
  }

  static readPreviewPayload() {
    try {
      return JSON.parse(localStorage.getItem(ViewerPopup.storageKey) || "{}");
    } catch {
      return {};
    }
  }
}

window.ViewerPopup = ViewerPopup;

if (document.getElementById("viewerPage") && document.getElementById("templateInput")) {
  new ViewerApp().start();
}
