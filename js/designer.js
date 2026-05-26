class DesignerApp {
  constructor() {
    this.registry = new ComponentRegistry();
    ComponentBootstrap.registerDefaults(this.registry);
    this.model = new ReportModel();
    this.commands = new CommandManager();
    this.bindingEngine = new BindingEngine();
    this.selectedId = null;
    this.selectedIds = new Set();
    this.clipboardComponent = null;
    this.zoom = 1;
    this.gridSize = 10;
    this.snapToGrid = true;

    this.shell = document.getElementById("designerShell");
    this.canvas = document.getElementById("reportCanvas");
    this.canvasZoom = document.getElementById("canvasZoom");
    this.propertyForm = document.getElementById("propertyForm");
    this.propertyResizer = document.getElementById("propertyResizer");
    this.jsonDialog = document.getElementById("jsonDialog");
    this.jsonText = document.getElementById("jsonText");
    this.sampleDataInput = document.getElementById("sampleDataInput");
    this.fieldList = document.getElementById("fieldList");
    this.sampleList = document.getElementById("sampleList");
    this.sampleSelect = document.getElementById("sampleSelect");
    this.loadSampleTemplateBtn = document.getElementById("loadSampleTemplateBtn");
    this.bandToggle = document.getElementById("bandToggle");
  }

  async start() {
    await this.loadSamples();
    this.bindToolbar();
    this.bindPalette();
    this.bindSamplePanel();
    this.bindCanvas();
    this.bindDataPanel();
    this.bindKeyboard();
    this.bindPropertyResizer();
    this.render();
  }

  async loadSamples() {
    try {
      const dataResponse = await fetch("./samples/sample-data.json");
      const data = await dataResponse.json();
      this.bindingEngine.setData(data);
      this.sampleDataInput.value = JSON.stringify(data, null, 2);
    } catch {
      const data = PureReportSample.createData();
      this.bindingEngine.setData(data);
      this.sampleDataInput.value = JSON.stringify(data, null, 2);
    }
    this.model = new ReportModel();
    this.commands = new CommandManager();
    this.clearSelection();
    this.renderFields();
  }

  bindToolbar() {
    document.getElementById("exportBtn").addEventListener("click", () => {
      this.jsonText.value = this.model.toJSONString();
      this.jsonDialog.showModal();
    });

    document.getElementById("importBtn").addEventListener("click", () => {
      this.jsonText.value = this.model.toJSONString();
      this.jsonDialog.showModal();
    });

    document.getElementById("loadJsonBtn").addEventListener("click", () => {
      try {
        this.model = new ReportModel(JSON.parse(this.jsonText.value));
        this.clearSelection();
        this.render();
        this.jsonDialog.close();
      } catch (error) {
        alert(`JSON을 확인하세요.\n${error.message}`);
      }
    });

    document.getElementById("undoBtn").addEventListener("click", () => {
      this.commands.undo();
      this.render();
    });

    document.getElementById("redoBtn").addEventListener("click", () => {
      this.commands.redo();
      this.render();
    });

    document.getElementById("bringForwardBtn").addEventListener("click", () => this.changeZIndex(1));
    document.getElementById("sendBackwardBtn").addEventListener("click", () => this.changeZIndex(-1));
    document.getElementById("togglePropertyPanelBtn").addEventListener("click", () => this.togglePropertyPanel());
    document.getElementById("zoomInBtn").addEventListener("click", () => this.setZoom(this.zoom + 0.1));
    document.getElementById("zoomOutBtn").addEventListener("click", () => this.setZoom(this.zoom - 0.1));
    document.getElementById("previewBtn").addEventListener("click", () => this.openPreview());

    this.bandToggle.addEventListener("change", (event) => {
      this.updateUseBands(event.target.checked);
    });

    document.getElementById("snapToggle").addEventListener("change", (event) => {
      this.snapToGrid = event.target.checked;
    });

    document.getElementById("gridSizeInput").addEventListener("change", (event) => {
      const value = NumberUtil.toNumber(event.target.value, 10);
      this.gridSize = Math.max(1, Math.min(100, value));
      event.target.value = this.gridSize;
      this.updateGridBackground();
    });
  }

  bindPalette() {
    document.querySelectorAll("[data-type]").forEach((button) => {
      button.addEventListener("dragstart", (event) => {
        event.dataTransfer.setData("component/type", button.dataset.type);
      });
    });
  }

  bindSamplePanel() {
    this.loadSampleTemplateBtn.addEventListener("click", () => this.loadReportSample(this.sampleSelect.value));
    this.sampleSelect.addEventListener("change", () => this.loadReportSample(this.sampleSelect.value));
  }

  loadReportSample(sampleId) {
    this.model = new ReportModel(this.createReportSample(sampleId));
    this.commands = new CommandManager();
    this.clearSelection();
    this.render();
  }

  createReportSample(sampleId) {
    if (sampleId === "evidence") return this.createEvidenceSample();
    if (sampleId === "table") return this.createTableSample();
    if (sampleId === "chart") return this.createChartSample();
    if (sampleId === "band") return this.createBandSample();
    return ReportModel.createDefault();
  }

  createEvidenceSample() {
    const template = ReportModel.createDefault();
    template.name = "Security Evidence Summary";
    template.settings.useBands = false;
    template.variables = {
      totalAmount: { type: "sum", expression: "${items[].amount}" },
      itemCount: { type: "count", expression: "${items[]}" }
    };
    template.components = [
      RectangleComponent.createDefault({
        id: "sample-evidence-cover",
        name: "Header Background",
        x: 44,
        y: 42,
        width: 706,
        height: 150,
        style: { backgroundColor: "#f8fafc", border: "1px solid #cbd5e1" }
      }),
      TextComponent.createDefault({
        id: "sample-evidence-title",
        name: "Title",
        x: 72,
        y: 66,
        width: 540,
        height: 46,
        style: { fontSize: 27, fontWeight: "700", border: "none", backgroundColor: "transparent" },
        props: { text: "Security Evidence Report" }
      }),
      TextComponent.createDefault({
        id: "sample-evidence-subtitle",
        name: "Subtitle",
        x: 74,
        y: 112,
        width: 520,
        height: 34,
        style: { fontSize: 14, color: "#475569", border: "none", backgroundColor: "transparent" },
        props: { text: "Collected evidence summary, review scope, and billing reference." }
      }),
      DataFieldComponent.createDefault({
        id: "sample-evidence-report-no",
        name: "Report No",
        x: 604,
        y: 72,
        width: 120,
        height: 28,
        expression: "${order.reportNo}",
        style: { border: "none", backgroundColor: "transparent", textAlign: "right", fontWeight: "700" }
      }),
      DataFieldComponent.createDefault({
        id: "sample-evidence-date",
        name: "Created Date",
        x: 604,
        y: 104,
        width: 120,
        height: 26,
        expression: "${order.createdAt}",
        style: { border: "none", backgroundColor: "transparent", textAlign: "right", color: "#64748b" }
      }),
      ...this.createInfoRow(72, 226),
      TextComponent.createDefault({
        id: "sample-evidence-section",
        name: "Section Title",
        x: 72,
        y: 348,
        width: 420,
        height: 34,
        style: { fontSize: 18, fontWeight: "700", border: "none" },
        props: { text: "Evidence Overview" }
      }),
      TableComponent.createDefault({
        id: "sample-evidence-table",
        name: "Evidence Table",
        x: 72,
        y: 392,
        width: 650,
        height: 260,
        binding: { expression: "${items[]}" },
        props: {
          columns: [
            { label: "Category", field: "category", width: 130, fixed: true },
            { label: "Evidence", field: "productName", width: 320, fixed: false },
            { label: "Qty", field: "quantity", width: 70, fixed: true },
            { label: "Amount", field: "amount", width: 130, fixed: true, format: "number" }
          ],
          headerStyle: { backgroundColor: "#e2e8f0", color: "#111827", fontWeight: "700" },
          cellStyle: { backgroundColor: "#ffffff", color: "#111827" }
        }
      }),
      TextComponent.createDefault({
        id: "sample-evidence-note",
        name: "Note",
        x: 72,
        y: 696,
        width: 650,
        height: 62,
        style: { color: "#475569", backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", padding: 10 },
        props: { text: "Review note: Evidence items are grouped by source area and should be verified against the original collection logs before final approval." }
      })
    ];
    return template;
  }

  createTableSample() {
    const template = ReportModel.createDefault();
    template.name = "Evidence Inventory Report";
    template.settings.useBands = false;
    template.variables = {
      totalAmount: { type: "sum", expression: "${items[].amount}" },
      itemCount: { type: "count", expression: "${items[]}" }
    };
    template.components = [
      TextComponent.createDefault({
        id: "sample-table-title",
        name: "Title",
        x: 54,
        y: 54,
        width: 620,
        height: 48,
        style: { fontSize: 26, fontWeight: "700" },
        props: { text: "Evidence Inventory Report" }
      }),
      TextComponent.createDefault({
        id: "sample-table-description",
        name: "Description",
        x: 56,
        y: 104,
        width: 590,
        height: 36,
        style: { color: "#64748b", border: "none" },
        props: { text: "Detailed inventory of collected evidence items with quantity and amount." }
      }),
      ...this.createInfoRow(56, 160),
      DataFieldComponent.createDefault({
        id: "sample-table-total",
        name: "Total",
        x: 566,
        y: 258,
        width: 150,
        height: 32,
        expression: "${variables.totalAmount}",
        style: { fontWeight: "700", textAlign: "right", backgroundColor: "#f8fafc", border: "1px solid #cbd5e1" },
        binding: { expression: "${variables.totalAmount}", format: "number" }
      }),
      TableComponent.createDefault({
        id: "sample-table-items",
        name: "Items Table",
        x: 56,
        y: 308,
        width: 680,
        height: 430,
        binding: { expression: "${items[]}" },
        props: {
          columns: [
            { label: "Category", field: "category", width: 140, fixed: true },
            { label: "Evidence Item", field: "productName", width: 280, fixed: false },
            { label: "Qty", field: "quantity", width: 70, fixed: true },
            { label: "Amount", field: "amount", width: 130, fixed: true, format: "number" }
          ],
          headerStyle: { backgroundColor: "#e2e8f0", color: "#111827", fontWeight: "700" },
          cellStyle: { backgroundColor: "#ffffff", color: "#111827" }
        }
      })
    ];
    return template;
  }

  createChartSample() {
    const template = ReportModel.createDefault();
    template.name = "Evidence Cost Analysis";
    template.settings.useBands = false;
    template.variables = {
      totalAmount: { type: "sum", expression: "${items[].amount}" },
      itemCount: { type: "count", expression: "${items[]}" }
    };
    template.components = [
      TextComponent.createDefault({
        id: "sample-chart-title",
        name: "Title",
        x: 54,
        y: 54,
        width: 560,
        height: 48,
        style: { fontSize: 26, fontWeight: "700" },
        props: { text: "Evidence Cost Analysis" }
      }),
      TextComponent.createDefault({
        id: "sample-chart-description",
        name: "Description",
        x: 56,
        y: 104,
        width: 610,
        height: 36,
        style: { color: "#64748b", border: "none" },
        props: { text: "Cost distribution by evidence item for review and approval." }
      }),
      ...this.createInfoRow(56, 158),
      RectangleComponent.createDefault({
        id: "sample-chart-panel",
        name: "Chart Panel",
        x: 56,
        y: 274,
        width: 680,
        height: 420,
        style: { backgroundColor: "#ffffff", border: "1px solid #cbd5e1" }
      }),
      ChartComponent.createDefault({
        id: "sample-chart-amount",
        name: "Amount Chart",
        x: 82,
        y: 306,
        width: 630,
        height: 340,
        binding: { expression: "${items[]}" },
        props: {
          chartType: "bar",
          title: "Amount by Evidence Item",
          labelField: "productName",
          valueField: "amount",
          manualLabels: "A,B,C",
          manualValues: "10,20,30"
        }
      }),
      TextComponent.createDefault({
        id: "sample-chart-footer-note",
        name: "Footer Note",
        x: 56,
        y: 730,
        width: 680,
        height: 46,
        style: { color: "#64748b", border: "none" },
        props: { text: "The chart is rendered by Chart.js. Values are mapped from items[].productName and items[].amount." }
      })
    ];
    return template;
  }

  createInfoRow(x, y) {
    const cardStyle = { backgroundColor: "#ffffff", border: "1px solid #cbd5e1", padding: 8 };
    const labelStyle = { color: "#64748b", fontSize: 11, border: "none", backgroundColor: "transparent" };
    return [
      RectangleComponent.createDefault({ id: `sample-info-customer-card-${x}-${y}`, x, y, width: 205, height: 82, style: cardStyle }),
      TextComponent.createDefault({ id: `sample-info-customer-label-${x}-${y}`, x: x + 12, y: y + 10, width: 170, height: 20, style: labelStyle, props: { text: "Customer" } }),
      DataFieldComponent.createDefault({ id: `sample-info-customer-value-${x}-${y}`, x: x + 12, y: y + 36, width: 170, height: 28, expression: "${customer.name}", style: { border: "none", backgroundColor: "transparent", fontWeight: "700" } }),
      RectangleComponent.createDefault({ id: `sample-info-report-card-${x}-${y}`, x: x + 224, y, width: 205, height: 82, style: cardStyle }),
      TextComponent.createDefault({ id: `sample-info-report-label-${x}-${y}`, x: x + 236, y: y + 10, width: 170, height: 20, style: labelStyle, props: { text: "Report No" } }),
      DataFieldComponent.createDefault({ id: `sample-info-report-value-${x}-${y}`, x: x + 236, y: y + 36, width: 170, height: 28, expression: "${order.reportNo}", style: { border: "none", backgroundColor: "transparent", fontWeight: "700" } }),
      RectangleComponent.createDefault({ id: `sample-info-date-card-${x}-${y}`, x: x + 448, y, width: 205, height: 82, style: cardStyle }),
      TextComponent.createDefault({ id: `sample-info-date-label-${x}-${y}`, x: x + 460, y: y + 10, width: 170, height: 20, style: labelStyle, props: { text: "Created At" } }),
      DataFieldComponent.createDefault({ id: `sample-info-date-value-${x}-${y}`, x: x + 460, y: y + 36, width: 170, height: 28, expression: "${order.createdAt}", style: { border: "none", backgroundColor: "transparent", fontWeight: "700" } })
    ];
  }

  createBandSample() {
    const template = ReportModel.createDefault();
    template.name = "Band Detail Report Sample";
    template.settings.useBands = true;
    template.bands = [
      { id: "band-title", type: "title", height: 130 },
      { id: "band-page-header", type: "pageHeader", height: 72 },
      { id: "band-detail", type: "detail", height: 42, dataBinding: "${items[]}", emptyPolicy: "message" },
      { id: "band-page-footer", type: "pageFooter", height: 46 },
      { id: "band-summary", type: "summary", height: 96 }
    ];
    template.variables = {
      totalAmount: { type: "sum", expression: "${items[].amount}" },
      itemCount: { type: "count", expression: "${items[]}" }
    };
    template.components = [
      this.withBand(TextComponent.createDefault({
        id: "sample-band-title",
        name: "Title",
        x: 0,
        y: 18,
        width: 470,
        height: 42,
        style: { fontSize: 25, fontWeight: "700", border: "none", backgroundColor: "transparent" },
        props: { text: "Security Evidence Detail Report" }
      }), "band-title"),
      this.withBand(DataFieldComponent.createDefault({
        id: "sample-band-customer",
        name: "Customer",
        x: 0,
        y: 72,
        width: 260,
        height: 26,
        expression: "${customer.name}",
        style: { border: "none", backgroundColor: "transparent", fontWeight: "700", color: "#334155" }
      }), "band-title"),
      this.withBand(DataFieldComponent.createDefault({
        id: "sample-band-report-no",
        name: "Report No",
        x: 300,
        y: 72,
        width: 180,
        height: 26,
        expression: "${order.reportNo}",
        style: { border: "none", backgroundColor: "transparent", color: "#475569" }
      }), "band-title"),
      this.withBand(DataFieldComponent.createDefault({
        id: "sample-band-date",
        name: "Report Date",
        x: 510,
        y: 72,
        width: 160,
        height: 26,
        expression: "${order.createdAt}",
        style: { border: "none", backgroundColor: "transparent", color: "#475569", textAlign: "right" }
      }), "band-title"),
      this.withBand(TextComponent.createDefault({
        id: "sample-band-header-no",
        name: "Header Category",
        x: 0,
        y: 24,
        width: 58,
        height: 30,
        style: { fontWeight: "700", backgroundColor: "#e2e8f0", border: "1px solid #cbd5e1", textAlign: "center" },
        props: { text: "Category" }
      }), "band-page-header"),
      this.withBand(TextComponent.createDefault({
        id: "sample-band-header-product",
        name: "Header Product",
        x: 58,
        y: 20,
        width: 290,
        height: 34,
        style: { fontWeight: "700", backgroundColor: "#e2e8f0", border: "1px solid #cbd5e1" },
        props: { text: "Evidence Item" }
      }), "band-page-header"),
      this.withBand(TextComponent.createDefault({
        id: "sample-band-header-qty",
        name: "Header Qty",
        x: 348,
        y: 20,
        width: 90,
        height: 34,
        style: { fontWeight: "700", backgroundColor: "#e2e8f0", border: "1px solid #cbd5e1", textAlign: "center" },
        props: { text: "Qty" }
      }), "band-page-header"),
      this.withBand(TextComponent.createDefault({
        id: "sample-band-header-amount",
        name: "Header Amount",
        x: 438,
        y: 20,
        width: 160,
        height: 34,
        style: { fontWeight: "700", backgroundColor: "#e2e8f0", border: "1px solid #cbd5e1", textAlign: "right" },
        props: { text: "Amount" }
      }), "band-page-header"),
      this.withBand(DataFieldComponent.createDefault({
        id: "sample-band-row-no",
        name: "Category",
        x: 0,
        y: 5,
        width: 58,
        height: 30,
        expression: "${category}",
        style: { border: "1px solid #e5e7eb", backgroundColor: "#ffffff", textAlign: "center", color: "#64748b" }
      }), "band-detail"),
      this.withBand(DataFieldComponent.createDefault({
        id: "sample-band-product",
        name: "Product",
        x: 58,
        y: 5,
        width: 290,
        height: 30,
        expression: "${productName}",
        style: { border: "1px solid #e5e7eb", backgroundColor: "#ffffff" }
      }), "band-detail"),
      this.withBand(DataFieldComponent.createDefault({
        id: "sample-band-qty",
        name: "Quantity",
        x: 348,
        y: 5,
        width: 90,
        height: 30,
        expression: "${quantity}",
        style: { border: "1px solid #e5e7eb", backgroundColor: "#ffffff", textAlign: "center" }
      }), "band-detail"),
      this.withBand(DataFieldComponent.createDefault({
        id: "sample-band-amount",
        name: "Amount",
        x: 438,
        y: 5,
        width: 160,
        height: 30,
        expression: "${amount}",
        style: { border: "1px solid #e5e7eb", backgroundColor: "#ffffff", textAlign: "right" },
        binding: { expression: "${amount}", format: "number" }
      }), "band-detail"),
      this.withBand(TextComponent.createDefault({
        id: "sample-band-footer-left",
        name: "Footer Left",
        x: 0,
        y: 10,
        width: 320,
        height: 26,
        style: { color: "#64748b", border: "none" },
        props: { text: "Confidential - Security Evidence Review" }
      }), "band-page-footer"),
      this.withBand(PageNumberComponent.createDefault({
        id: "sample-band-page",
        name: "Page Number",
        x: 520,
        y: 10,
        width: 150,
        height: 26,
        style: { textAlign: "right", color: "#64748b" }
      }), "band-page-footer"),
      this.withBand(TextComponent.createDefault({
        id: "sample-band-summary-label",
        name: "Summary Label",
        x: 318,
        y: 18,
        width: 120,
        height: 32,
        style: { fontWeight: "700", textAlign: "right", border: "none" },
        props: { text: "Total" }
      }), "band-summary"),
      this.withBand(DataFieldComponent.createDefault({
        id: "sample-band-summary-total",
        name: "Total Amount",
        x: 438,
        y: 18,
        width: 160,
        height: 32,
        expression: "${variables.totalAmount}",
        style: { fontWeight: "700", textAlign: "right", border: "1px solid #cbd5e1", backgroundColor: "#f8fafc" },
        binding: { expression: "${variables.totalAmount}", format: "number" }
      }), "band-summary"),
      this.withBand(DataFieldComponent.createDefault({
        id: "sample-band-summary-count",
        name: "Item Count",
        x: 0,
        y: 18,
        width: 210,
        height: 32,
        expression: "${variables.itemCount}",
        style: { fontWeight: "700", border: "1px solid #cbd5e1", backgroundColor: "#f8fafc" },
        binding: { expression: "${variables.itemCount}", format: "number" }
      }), "band-summary")
    ];
    return template;
  }

  withBand(component, bandId) {
    return {
      ...component,
      bandId
    };
  }

  bindCanvas() {
    this.canvas.addEventListener("dragover", (event) => event.preventDefault());
    this.canvas.addEventListener("drop", (event) => {
      event.preventDefault();
      const type = event.dataTransfer.getData("component/type");
      const expression = event.dataTransfer.getData("component/expression");
      if (!type) return;

      const point = this.getCanvasPoint(event);
      const bandInfo = this.getBandAt(point.y);
      const componentX = bandInfo ? point.x - (this.model.template.page.margin?.left || 0) : point.x;
      const componentY = bandInfo ? point.y - bandInfo.top : point.y;
      const component = this.registry.createDefault(type, componentX, componentY, { expression });
      if (this.isBandEnabled() && bandInfo) {
        component.bandId = bandInfo.band.id;
      }
      component.zIndex = this.getNextZIndex();

      this.commands.execute({
        do: () => this.model.addComponent(component),
        undo: () => this.model.removeComponent(component.id)
      });
      this.selectSingle(component.id);
      this.render();
    });

    this.canvas.addEventListener("pointerdown", (event) => {
      if (event.target === this.canvas) {
        this.clearSelection();
        this.render();
      }
    });
  }

  bindDataPanel() {
    document.getElementById("applyDataBtn").addEventListener("click", () => {
      try {
        const data = JSON.parse(this.sampleDataInput.value || "{}");
        this.bindingEngine.setData(data);
        this.renderFields();
        this.render();
      } catch (error) {
        alert(`샘플 JSON을 확인하세요.\n${error.message}`);
      }
    });
  }

  bindKeyboard() {
    document.addEventListener("keydown", (event) => {
      if (this.isEditingText(event.target)) return;

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c") {
        event.preventDefault();
        this.copySelected();
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        this.commands.undo();
        this.render();
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") {
        event.preventDefault();
        this.commands.redo();
        this.render();
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "v") {
        event.preventDefault();
        this.pasteComponent();
      } else if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        this.deleteSelected();
      } else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
        this.moveSelectedByKey(event.key, event.shiftKey ? 10 : 1);
      }
    });
  }

  bindPropertyResizer() {
    if (!this.propertyResizer) return;

    this.propertyResizer.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      const startX = event.clientX;
      const startWidth = this.getPropertyPanelWidth();
      this.propertyResizer.classList.add("dragging");

      const onMove = (moveEvent) => {
        const nextWidth = Math.max(320, Math.min(680, startWidth - (moveEvent.clientX - startX)));
        this.shell.style.setProperty("--property-panel-width", `${nextWidth}px`);
      };

      const onUp = () => {
        this.propertyResizer.classList.remove("dragging");
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
  }

  isEditingText(target) {
    return ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
  }

  renderFields() {
    this.fieldList.innerHTML = "";
    this.bindingEngine.listFields().forEach((field) => {
      const item = document.createElement("div");
      const isArrayField = field.endsWith("[]");
      item.className = `field-item${isArrayField ? " array-field" : ""}`;
      item.draggable = true;
      item.title = `드래그해서 ${isArrayField ? "Table" : "Data Field"} 컴포넌트로 추가`;
      item.appendChild(this.createFieldText(field));
      item.appendChild(DomUtil.create("span", {
        className: "field-kind",
        text: isArrayField ? "배열" : "필드"
      }));
      item.addEventListener("dragstart", (event) => {
        event.dataTransfer.setData("component/type", isArrayField ? "table" : "dataField");
        event.dataTransfer.setData("component/expression", `\${${field}}`);
      });
      this.fieldList.appendChild(item);
    });
  }

  createFieldText(field) {
    const wrapper = DomUtil.create("span", { className: "field-text" });
    const normalized = field.replace(/\[\]$/, "");
    const parts = normalized.split(".");
    const name = parts.pop() || field;
    const path = parts.join(".");

    if (path) {
      wrapper.appendChild(DomUtil.create("span", {
        className: "field-path",
        text: `${path}.`
      }));
    }
    wrapper.appendChild(DomUtil.create("span", {
      className: "field-name",
      text: field.endsWith("[]") ? `${name}[]` : name
    }));
    return wrapper;
  }

  render() {
    const page = this.model.template.page;
    this.canvas.style.width = `${page.width}px`;
    this.canvas.style.height = `${page.height}px`;
    this.canvas.innerHTML = "";
    this.syncBandToggle();
    this.updateGridBackground();
    this.renderBandGuides();
    this.bindingEngine.calculateVariables(this.model.template.variables || {});

    this.model.template.components
      .slice()
      .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
      .forEach((componentData) => {
        const component = this.registry.create(componentData);
        const element = component.render(this.bindingEngine);
        element.classList.add("designer-component");
        this.applyBandOffset(element, componentData);
        if (this.isSelected(componentData.id)) {
          element.classList.add("selected");
          if (this.selectedIds.size === 1) {
            element.appendChild(this.createResizeHandle(componentData));
          }
        }
        element.addEventListener("pointerdown", (event) => this.startMove(event, componentData));
        this.canvas.appendChild(element);
      });

    this.renderPropertyPanel();
  }

  updateGridBackground() {
    this.canvas.style.backgroundSize = `${this.gridSize}px ${this.gridSize}px`;
  }

  renderPropertyPanel() {
    const component = this.model.getComponent(this.selectedId);
    this.propertyForm.innerHTML = "";

    if (this.selectedIds.size > 1) {
      this.renderMultiPropertyPanel();
      return;
    }

    if (!component) {
      this.propertyForm.innerHTML = '<p class="empty-state">컴포넌트를 선택하세요.</p>';
      this.renderBandEditor();
      return;
    }

    this.propertyForm.appendChild(this.createSummary(component));
    this.renderCommonProperties(component);

    if (component.type === "text") {
      this.addPropertyControl("text", "Text", component.props.text || "", "text");
    } else if (component.type === "dataField") {
      this.addPropertyControl("expression", "Data Binding", component.binding.expression || "", "text");
    } else if (component.type === "image") {
      this.addPropertyControl("src", "Image URL / Base64", component.props.src || "", "text");
      this.addPropertyControl("alt", "Alt", component.props.alt || "", "text");
    } else if (component.type === "dateTime") {
      this.addPropertyControl("pattern", "Pattern", component.props.pattern || "YYYY-MM-DD", "text");
    } else if (component.type === "pageNumber") {
      this.addPropertyControl("pageText", "Text", component.props.text || "Page 1", "text");
    } else if (component.type === "table") {
      this.addPropertyControl("expression", "Data Binding", component.binding.expression || "", "text");
      this.renderTableColumnEditor(component);
      this.addPropertyControl("headerBackgroundColor", "Header Background", component.props.headerStyle?.backgroundColor || "#eef2f7", "color");
      this.addPropertyControl("cellBackgroundColor", "Cell Background", component.props.cellStyle?.backgroundColor || "#ffffff", "color");
    } else if (component.type === "chart") {
      this.addPropertyControl("expression", "Data Binding", component.binding.expression || "", "text");
      this.addPropertyControl("chartType", "Chart Type", component.props.chartType || "bar", "select", false, ["bar", "line", "pie", "doughnut"]);
      this.addPropertyControl("chartTitle", "Chart Title", component.props.title || "", "text");
      this.addPropertyControl("labelField", "Label Field", component.props.labelField || "", "text");
      this.addPropertyControl("valueField", "Value Field", component.props.valueField || "", "text");
      this.addPropertyControl("manualLabels", "Manual Labels", component.props.manualLabels || "", "text");
      this.addPropertyControl("manualValues", "Manual Values", component.props.manualValues || "", "text");
    }

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "wide";
    deleteButton.textContent = "삭제";
    deleteButton.addEventListener("click", () => this.deleteSelected());
    this.propertyForm.appendChild(deleteButton);
  }

  renderMultiPropertyPanel() {
    const components = this.getSelectedComponents();
    const summary = document.createElement("div");
    summary.className = "component-summary";
    summary.innerHTML = `
      <strong>다중 선택</strong>
      <span>${components.length}개 컴포넌트 공통 속성 편집</span>
    `;
    this.propertyForm.appendChild(summary);

    const mixed = "mixed";
    const first = components[0];
    const sameValue = (resolver) => {
      const value = resolver(first);
      return components.every((component) => String(resolver(component)) === String(value)) ? value : mixed;
    };

    if (this.isBandEnabled()) {
      this.addPropertyControl("bandId", "Band", sameValue((component) => component.bandId || ""), "select", false, [
        mixed,
        "",
        ...(this.model.template.bands || []).map((band) => band.id)
      ]);
    }
    this.addPropertyControl("x", "X", sameValue((component) => component.x), "number");
    this.addPropertyControl("y", "Y", sameValue((component) => component.y), "number");
    this.addPropertyControl("width", "Width", sameValue((component) => component.width), "number");
    this.addPropertyControl("height", "Height", sameValue((component) => component.height), "number");
    this.addPropertyControl("zIndex", "Z Index", sameValue((component) => component.zIndex), "number");
    this.addPropertyControl("fontFamily", "Font Family", sameValue((component) => component.style.fontFamily), "select", false, [
      mixed,
      "Arial",
      "Verdana",
      "Georgia",
      "Courier New",
      "Times New Roman"
    ]);
    this.addPropertyControl("fontSize", "Font Size", sameValue((component) => component.style.fontSize), "number");
    this.addPropertyControl("fontWeight", "Font Weight", sameValue((component) => component.style.fontWeight), "select", false, [mixed, "400", "500", "700"]);
    this.addPropertyControl("color", "Color", sameValue((component) => component.style.color), "color");
    this.addPropertyControl("backgroundColor", "Background", sameValue((component) => component.style.backgroundColor), "color");
    this.addPropertyControl("border", "Border", sameValue((component) => component.style.border), "text");
    this.addPropertyControl("textAlign", "Text Align", sameValue((component) => component.style.textAlign), "select", false, [mixed, "left", "center", "right"]);
    this.addPropertyControl("verticalAlign", "Vertical Align", sameValue((component) => component.style.verticalAlign), "select", false, [mixed, "top", "middle", "bottom"]);
    this.addPropertyControl("padding", "Padding", sameValue((component) => component.style.padding), "number");

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "wide";
    deleteButton.textContent = "삭제";
    deleteButton.addEventListener("click", () => this.deleteSelected());
    this.propertyForm.appendChild(deleteButton);
  }

  createSummary(component) {
    const summary = document.createElement("div");
    summary.className = "component-summary";
    summary.innerHTML = `
      <strong>${this.getComponentTypeLabel(component.type)}</strong>
      <span>${component.name || component.id}</span>
    `;
    return summary;
  }

  renderBandEditor() {
    if (!this.isBandEnabled()) return;
    const wrapper = document.createElement("div");
    wrapper.className = "band-editor";
    wrapper.innerHTML = "<strong>Band 높이</strong>";

    (this.model.template.bands || []).forEach((band, index) => {
      const row = document.createElement("label");
      row.className = "band-editor-row";
      const text = document.createElement("span");
      text.textContent = `${band.type} (${band.id})`;
      const input = document.createElement("input");
      input.type = "number";
      input.min = "1";
      input.value = band.height || 1;
      input.addEventListener("change", () => this.updateBandHeight(index, input.value));
      row.appendChild(text);
      row.appendChild(input);
      wrapper.appendChild(row);

      if (band.type === "detail") {
        wrapper.appendChild(this.createBandTextInput("Detail data", band.dataBinding || "", (value) => this.updateBandProperty(index, "dataBinding", value)));
        wrapper.appendChild(this.createBandTextInput("Group by", band.groupBy || "", (value) => this.updateBandProperty(index, "groupBy", value)));
        wrapper.appendChild(this.createBandSelectInput("Empty policy", band.emptyPolicy || "message", ["message", "blank", "hide"], (value) => this.updateBandProperty(index, "emptyPolicy", value)));
      }
    });

    this.propertyForm.appendChild(wrapper);
  }

  createBandTextInput(labelText, value, onChange) {
    const label = document.createElement("label");
    label.className = "band-editor-row";
    const text = document.createElement("span");
    text.textContent = labelText;
    const input = document.createElement("input");
    input.value = value;
    input.addEventListener("change", () => onChange(input.value));
    label.appendChild(text);
    label.appendChild(input);
    return label;
  }

  createBandSelectInput(labelText, value, options, onChange) {
    const label = document.createElement("label");
    label.className = "band-editor-row";
    const text = document.createElement("span");
    text.textContent = labelText;
    const select = document.createElement("select");
    options.forEach((optionValue) => {
      const option = document.createElement("option");
      option.value = optionValue;
      option.textContent = optionValue;
      option.selected = optionValue === value;
      select.appendChild(option);
    });
    select.addEventListener("change", () => onChange(select.value));
    label.appendChild(text);
    label.appendChild(select);
    return label;
  }

  updateBandHeight(index, value) {
    this.updateBandProperty(index, "height", Math.max(1, NumberUtil.toNumber(value, 1)));
  }

  updateBandProperty(index, key, value) {
    const before = this.clone(this.model.template);
    this.model.template.bands[index][key] = value;
    const after = this.clone(this.model.template);
    this.commands.execute({
      do: () => { this.model.template = this.clone(after); },
      undo: () => { this.model.template = this.clone(before); }
    });
    this.render();
  }

  renderCommonProperties(component) {
    this.addPropertyControl("id", "ID", component.id, "text", true);
    this.addPropertyControl("name", "Name", component.name || "", "text");
    if (this.isBandEnabled()) {
      this.addPropertyControl("bandId", "Band", component.bandId || "", "select", false, [
        "",
        ...(this.model.template.bands || []).map((band) => band.id)
      ]);
    }
    this.addPropertyControl("x", "X", component.x, "number");
    this.addPropertyControl("y", "Y", component.y, "number");
    this.addPropertyControl("width", "Width", component.width, "number");
    this.addPropertyControl("height", "Height", component.height, "number");
    this.addPropertyControl("zIndex", "Z Index", component.zIndex, "number");
    this.addPropertyControl("fontFamily", "Font Family", component.style.fontFamily, "select", false, [
      "Arial",
      "Verdana",
      "Georgia",
      "Courier New",
      "Times New Roman"
    ]);
    this.addPropertyControl("fontSize", "Font Size", component.style.fontSize, "number");
    this.addPropertyControl("fontWeight", "Font Weight", component.style.fontWeight, "select", false, ["400", "500", "700"]);
    this.addPropertyControl("color", "Color", component.style.color, "color");
    this.addPropertyControl("backgroundColor", "Background", component.style.backgroundColor, "color");
    this.addPropertyControl("border", "Border", component.style.border, "text");
    this.addPropertyControl("textAlign", "Text Align", component.style.textAlign, "select", false, ["left", "center", "right"]);
    this.addPropertyControl("verticalAlign", "Vertical Align", component.style.verticalAlign, "select", false, ["top", "middle", "bottom"]);
    this.addPropertyControl("padding", "Padding", component.style.padding, "number");
  }

  addPropertyControl(key, label, value, type = "text", readonly = false, options = []) {
    const labelElement = document.createElement("label");
    if (["border", "expression", "text", "src", "alt", "pattern", "pageText", "chartTitle", "labelField", "valueField", "manualLabels", "manualValues"].includes(key)) {
      labelElement.classList.add("wide");
    }
    labelElement.textContent = label;

    let control;
    if (type === "select") {
      control = document.createElement("select");
      options.forEach((optionValue) => {
        const option = document.createElement("option");
        option.value = optionValue;
        option.textContent = optionValue;
        option.selected = String(optionValue) === String(value);
        control.appendChild(option);
      });
    } else {
      control = document.createElement("input");
      control.type = type;
      control.value = value === "mixed" ? "" : type === "color" ? this.toColorValue(value) : value ?? "";
      if (value === "mixed") control.placeholder = "mixed";
      control.readOnly = readonly;
    }

    control.name = key;
    control.disabled = readonly;
    control.addEventListener("change", () => this.updateProperty(key, control.value));
    labelElement.appendChild(control);
    this.propertyForm.appendChild(labelElement);
  }

  renderTableColumnEditor(component) {
    const wrapper = document.createElement("div");
    wrapper.className = "table-column-editor";
    wrapper.innerHTML = "<strong>Table Columns</strong>";

    const columns = component.props.columns || [];
    const effectiveColumns = this.getEffectiveTableColumns(component);

    columns.forEach((column, index) => {
      const row = document.createElement("div");
      row.className = "table-column-row";
      row.appendChild(this.createColumnInput("Label", column.label || "", (value) => this.updateTableColumn(index, "label", value)));
      row.appendChild(this.createColumnInput("Field", column.field || "", (value) => this.updateTableColumn(index, "field", value)));
      row.appendChild(this.createColumnInput(
        column.fixed ? "Width" : `Auto ${effectiveColumns[index]?.effectiveWidth || ""}`,
        column.fixed ? column.width || "" : effectiveColumns[index]?.effectiveWidth || "",
        (value) => this.updateTableColumn(index, "width", NumberUtil.toNumber(value, 80)),
        "number",
        !column.fixed
      ));
      row.appendChild(this.createFixedCheckbox(column.fixed, (checked) => this.updateTableColumn(index, "fixed", checked)));

      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.textContent = "삭제";
      removeButton.addEventListener("click", () => this.removeTableColumn(index));
      row.appendChild(removeButton);
      wrapper.appendChild(row);
    });

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.textContent = "컬럼 추가";
    addButton.addEventListener("click", () => this.addTableColumn());
    wrapper.appendChild(addButton);
    this.propertyForm.appendChild(wrapper);
  }

  createColumnInput(label, value, onChange, type = "text", disabled = false) {
    const input = document.createElement("input");
    input.type = type;
    input.placeholder = label;
    input.value = value;
    input.disabled = disabled;
    input.addEventListener("change", () => onChange(input.value));
    return input;
  }

  createFixedCheckbox(checked, onChange) {
    const label = document.createElement("label");
    label.className = "fixed-field";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(checked);
    input.addEventListener("change", () => onChange(input.checked));
    label.appendChild(input);
    label.appendChild(document.createTextNode("고정"));
    return label;
  }

  updateTableColumn(index, key, value) {
    const component = this.model.getComponent(this.selectedId);
    if (!component) return;
    const before = this.clone(component);
    component.props.columns[index][key] = value;
    this.commitSnapshot(component, before);
  }

  addTableColumn() {
    const component = this.model.getComponent(this.selectedId);
    if (!component) return;
    const before = this.clone(component);
    component.props.columns.push({ label: "Column", field: "field", width: 120, fixed: false });
    this.commitSnapshot(component, before);
  }

  removeTableColumn(index) {
    const component = this.model.getComponent(this.selectedId);
    if (!component) return;
    const before = this.clone(component);
    component.props.columns.splice(index, 1);
    this.commitSnapshot(component, before);
  }

  updateProperty(key, value) {
    if (value === "mixed") return;
    const components = this.getSelectedComponents();
    if (components.length === 0) return;

    const before = this.clone(components);
    const applied = components.every((component) => this.applyProperty(component, key, value));
    if (!applied) {
      before.forEach((snapshot) => {
        const component = this.model.getComponent(snapshot.id);
        if (component) Object.assign(component, snapshot);
      });
      this.render();
      return;
    }
    this.commitComponentsSnapshot(components, before);
  }

  applyProperty(component, key, value) {
    const numericKeys = ["x", "y", "width", "height", "zIndex", "fontSize", "padding"];
    const styleKeys = ["fontFamily", "fontSize", "fontWeight", "color", "backgroundColor", "border", "textAlign", "verticalAlign", "padding"];

    if (numericKeys.includes(key)) {
      value = NumberUtil.toNumber(value, null);
      if (value === null) return false;
      if (["width", "height"].includes(key)) value = Math.max(1, value);
    }

    if (key === "textAlign" && !["left", "center", "right"].includes(value)) value = "left";
    if (key === "verticalAlign" && !["top", "middle", "bottom"].includes(value)) value = "middle";

    if (styleKeys.includes(key)) component.style[key] = value;
    else if (key === "bandId") component.bandId = value || undefined;
    else if (key === "expression") component.binding.expression = value;
    else if (key === "text") component.props.text = value;
    else if (key === "src") component.props.src = value;
    else if (key === "alt") component.props.alt = value;
    else if (key === "pattern") component.props.pattern = value;
    else if (key === "pageText") component.props.text = value;
    else if (key === "chartType") component.props.chartType = value;
    else if (key === "chartTitle") component.props.title = value;
    else if (key === "labelField") component.props.labelField = value;
    else if (key === "valueField") component.props.valueField = value;
    else if (key === "manualLabels") component.props.manualLabels = value;
    else if (key === "manualValues") component.props.manualValues = value;
    else if (key === "headerBackgroundColor") {
      component.props.headerStyle = component.props.headerStyle || {};
      component.props.headerStyle.backgroundColor = value;
    } else if (key === "cellBackgroundColor") {
      component.props.cellStyle = component.props.cellStyle || {};
      component.props.cellStyle.backgroundColor = value;
    } else component[key] = value;

    return true;
  }

  commitSnapshot(component, before) {
    const after = this.clone(component);
    this.commands.execute({
      do: () => Object.assign(component, this.clone(after)),
      undo: () => Object.assign(component, this.clone(before))
    });
    this.render();
  }

  commitComponentsSnapshot(components, before) {
    const after = this.clone(components);
    this.commands.execute({
      do: () => {
        after.forEach((snapshot) => {
          const component = this.model.getComponent(snapshot.id);
          if (component) Object.assign(component, this.clone(snapshot));
        });
      },
      undo: () => {
        before.forEach((snapshot) => {
          const component = this.model.getComponent(snapshot.id);
          if (component) Object.assign(component, this.clone(snapshot));
        });
      }
    });
    this.render();
  }

  deleteSelected() {
    const removed = this.getSelectedComponents();
    if (removed.length === 0) return;
    const snapshots = this.clone(removed);
    this.commands.execute({
      do: () => snapshots.forEach((snapshot) => this.model.removeComponent(snapshot.id)),
      undo: () => snapshots.forEach((snapshot) => this.model.addComponent(this.clone(snapshot)))
    });
    this.clearSelection();
    this.render();
  }

  copySelected() {
    const component = this.model.getComponent(this.selectedId);
    if (!component) return;
    this.clipboardComponent = this.clone(component);
  }

  pasteComponent() {
    if (!this.clipboardComponent) return;
    const component = this.clone(this.clipboardComponent);
    component.id = IdUtil.next(component.type);
    component.name = `${component.name || component.type} Copy`;
    component.x = this.applySnap((component.x || 0) + 20);
    component.y = this.applySnap((component.y || 0) + 20);
    component.zIndex = this.getNextZIndex();

    this.commands.execute({
      do: () => this.model.addComponent(component),
      undo: () => this.model.removeComponent(component.id)
    });
    this.selectSingle(component.id);
    this.render();
  }

  moveSelectedByKey(key, amount) {
    const components = this.getSelectedComponents();
    if (components.length === 0) return;
    const before = this.clone(components);

    components.forEach((component) => {
      if (key === "ArrowLeft") component.x -= amount;
      if (key === "ArrowRight") component.x += amount;
      if (key === "ArrowUp") component.y -= amount;
      if (key === "ArrowDown") component.y += amount;

      component.x = Math.max(0, this.snapToGrid && amount > 1 ? this.applySnap(component.x) : component.x);
      component.y = Math.max(0, this.snapToGrid && amount > 1 ? this.applySnap(component.y) : component.y);
    });
    this.commitComponentsSnapshot(components, before);
  }

  changeZIndex(delta) {
    const components = this.getSelectedComponents();
    if (components.length === 0) return;
    const before = this.clone(components);
    components.forEach((component) => {
      component.zIndex = Math.max(0, NumberUtil.toNumber(component.zIndex, 0) + delta);
    });
    this.commitComponentsSnapshot(components, before);
  }

  startMove(event, component) {
    if (event.target.classList.contains("resize-handle")) return;
    event.stopPropagation();
    if (event.ctrlKey || event.metaKey) {
      this.toggleSelection(component.id);
      this.render();
      return;
    }
    if (!this.isSelected(component.id)) {
      this.selectSingle(component.id);
    }
    const before = this.clone(component);
    const start = { pointerX: event.clientX, pointerY: event.clientY, x: component.x, y: component.y };

    const onMove = (moveEvent) => {
      component.x = Math.max(0, this.applySnap(start.x + (moveEvent.clientX - start.pointerX) / this.zoom));
      component.y = Math.max(0, this.applySnap(start.y + (moveEvent.clientY - start.pointerY) / this.zoom));
      this.render();
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      this.commitSnapshot(component, before);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    this.render();
  }

  renderBandGuides() {
    if (!this.isBandEnabled()) return;
    const page = this.model.template.page;
    let y = page.margin?.top || 0;
    (this.model.template.bands || []).forEach((band) => {
      const guide = document.createElement("div");
      guide.className = "band-guide";
      guide.style.top = `${y}px`;
      guide.style.height = `${band.height}px`;
      guide.style.left = `${page.margin?.left || 0}px`;
      guide.style.right = `${page.margin?.right || 0}px`;
      const label = document.createElement("span");
      label.className = "band-guide-label";
      label.textContent = `${band.type} ${band.height}px`;
      guide.appendChild(label);
      this.canvas.appendChild(guide);
      y += NumberUtil.toNumber(band.height, 0);
    });
  }

  applyBandOffset(element, component) {
    if (!this.isBandEnabled()) return;
    if (!component.bandId) return;
    const page = this.model.template.page;
    const offset = this.getBandOffset(component.bandId);
    element.style.left = `${(page.margin?.left || 0) + component.x}px`;
    element.style.top = `${offset.top + component.y}px`;
  }

  getBandOffset(bandId) {
    const page = this.model.template.page;
    let top = page.margin?.top || 0;
    for (const band of this.model.template.bands || []) {
      if (band.id === bandId) {
        return { top, height: band.height };
      }
      top += NumberUtil.toNumber(band.height, 0);
    }
    return { top: 0, height: 0 };
  }

  getBandAt(pageY) {
    if (!this.isBandEnabled()) return null;
    const page = this.model.template.page;
    let top = page.margin?.top || 0;
    for (const band of this.model.template.bands || []) {
      const height = NumberUtil.toNumber(band.height, 0);
      if (pageY >= top && pageY <= top + height) {
        return { band, top, height };
      }
      top += height;
    }
    return null;
  }

  createResizeHandle(component) {
    const handle = document.createElement("div");
    handle.className = "resize-handle";
    handle.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
      const before = this.clone(component);
      const start = { pointerX: event.clientX, pointerY: event.clientY, width: component.width, height: component.height };

      const onMove = (moveEvent) => {
        component.width = Math.max(20, this.applySnap(start.width + (moveEvent.clientX - start.pointerX) / this.zoom));
        component.height = Math.max(20, this.applySnap(start.height + (moveEvent.clientY - start.pointerY) / this.zoom));
        this.render();
      };

      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        this.commitSnapshot(component, before);
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
    return handle;
  }

  getCanvasPoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: this.applySnap((event.clientX - rect.left) / this.zoom),
      y: this.applySnap((event.clientY - rect.top) / this.zoom)
    };
  }

  setZoom(value) {
    this.zoom = Math.min(2, Math.max(0.4, Number(value.toFixed(2))));
    this.canvasZoom.style.transform = `scale(${this.zoom})`;
    document.getElementById("zoomLabel").textContent = `${Math.round(this.zoom * 100)}%`;
  }

  togglePropertyPanel() {
    this.shell.classList.toggle("property-collapsed");
  }

  updateUseBands(useBands) {
    const before = this.clone(this.model.template);
    this.model.template.settings = this.model.template.settings || {};
    this.model.template.settings.useBands = Boolean(useBands);
    const after = this.clone(this.model.template);
    this.commands.execute({
      do: () => { this.model.template = this.clone(after); },
      undo: () => { this.model.template = this.clone(before); }
    });
    this.render();
  }

  isBandEnabled() {
    return this.model.template.settings?.useBands !== false;
  }

  syncBandToggle() {
    if (this.bandToggle) {
      this.bandToggle.checked = this.isBandEnabled();
    }
  }

  openPreview() {
    let data = {};
    try {
      data = JSON.parse(this.sampleDataInput.value || "{}");
    } catch (error) {
      alert(`샘플 JSON을 확인하세요.\n${error.message}`);
      return;
    }

    ViewerPopup.open(this.clone(this.model.template), data);
  }

  getPropertyPanelWidth() {
    const value = getComputedStyle(this.shell).getPropertyValue("--property-panel-width");
    return NumberUtil.toNumber(String(value).replace("px", ""), 420);
  }

  getEffectiveTableColumns(component) {
    return new TableComponent(component).getEffectiveColumns(component.props.columns || []);
  }

  selectSingle(componentId) {
    this.selectedId = componentId;
    this.selectedIds = new Set(componentId ? [componentId] : []);
  }

  toggleSelection(componentId) {
    if (this.selectedIds.has(componentId)) {
      this.selectedIds.delete(componentId);
      this.selectedId = Array.from(this.selectedIds).at(-1) || null;
      return;
    }
    this.selectedIds.add(componentId);
    this.selectedId = componentId;
  }

  clearSelection() {
    this.selectedId = null;
    this.selectedIds.clear();
  }

  isSelected(componentId) {
    return this.selectedIds.has(componentId);
  }

  getSelectedComponents() {
    return Array.from(this.selectedIds)
      .map((id) => this.model.getComponent(id))
      .filter(Boolean);
  }

  applySnap(value) {
    return this.snapToGrid ? NumberUtil.snap(value, this.gridSize) : Math.round(NumberUtil.toNumber(value));
  }

  getNextZIndex() {
    return this.model.template.components.reduce((max, component) => Math.max(max, NumberUtil.toNumber(component.zIndex, 0)), 0) + 1;
  }

  getComponentTypeLabel(type) {
    const labels = {
      text: "Text 컴포넌트",
      dataField: "Data Field 컴포넌트",
      rectangle: "Rectangle 컴포넌트",
      table: "Table 컴포넌트",
      chart: "Chart 컴포넌트",
      line: "Line 컴포넌트",
      image: "Image 컴포넌트",
      dateTime: "Date / Time 컴포넌트",
      pageNumber: "Page Number 컴포넌트"
    };
    return labels[type] || `${type} 컴포넌트`;
  }

  toColorValue(value) {
    return /^#[0-9a-f]{6}$/i.test(String(value)) ? value : "#ffffff";
  }

  clone(value) {
    return JSON.parse(JSON.stringify(value));
  }
}

new DesignerApp().start();
