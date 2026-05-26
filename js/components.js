class BaseComponent {
  constructor(data) {
    this.data = this.deserialize(data);
  }

  static baseDefault(type, options = {}) {
    return {
      id: options.id,
      type,
      name: options.name || type,
      x: options.x ?? 40,
      y: options.y ?? 40,
      width: options.width ?? 160,
      height: options.height ?? 40,
      zIndex: options.zIndex ?? 1,
      style: {
        fontFamily: "Arial",
        fontSize: 14,
        fontWeight: "400",
        color: "#111111",
        backgroundColor: "transparent",
        border: "none",
        textAlign: "left",
        verticalAlign: "middle",
        padding: 4,
        margin: 0,
        ...(options.style || {})
      },
      binding: {
        expression: "",
        visibleWhen: "",
        format: "",
        ...(options.binding || {})
      },
      props: {
        ...(options.props || {})
      }
    };
  }

  deserialize(data) {
    return JSON.parse(JSON.stringify(data));
  }

  serialize() {
    return JSON.parse(JSON.stringify(this.data));
  }

  createElement(className = "") {
    const style = this.data.style || {};
    const element = DomUtil.create("div", {
      className: `report-component ${className}`.trim(),
      attrs: { "data-id": this.data.id, "data-type": this.data.type },
      style: {
        left: `${this.data.x}px`,
        top: `${this.data.y}px`,
        width: `${this.data.width}px`,
        height: `${this.data.height}px`,
        zIndex: this.data.zIndex,
        fontFamily: style.fontFamily,
        fontSize: `${style.fontSize}px`,
        fontWeight: style.fontWeight,
        color: style.color,
        backgroundColor: style.backgroundColor,
        border: style.border,
        textAlign: style.textAlign,
        padding: `${style.padding || 0}px`,
        margin: `${style.margin || 0}px`,
        display: "flex",
        alignItems: this.getVerticalAlign(style.verticalAlign),
        justifyContent: this.getTextAlign(style.textAlign)
      }
    });
    return element;
  }

  getVerticalAlign(value) {
    if (value === "bottom") return "flex-end";
    if (value === "top") return "flex-start";
    return "center";
  }

  getTextAlign(value) {
    if (value === "center") return "center";
    if (value === "right") return "flex-end";
    return "flex-start";
  }

  render() {
    return this.createElement();
  }

  setTextContent(element, text) {
    element.innerHTML = "";
    const content = DomUtil.create("span", {
      className: "report-text-content",
      text,
      style: {
        display: "block",
        flex: "1 1 0",
        minWidth: "0",
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        whiteSpace: "pre-wrap",
        textAlign: this.getCssTextAlign(this.data.style.textAlign)
      }
    });
    element.appendChild(content);
  }

  getCssTextAlign(value) {
    if (value === "center") return "center";
    if (value === "right") return "right";
    return "left";
  }

  getCssVerticalAlign(value) {
    if (value === "bottom") return "bottom";
    if (value === "middle") return "middle";
    return "top";
  }
}

class TextComponent extends BaseComponent {
  static createDefault(options = {}) {
    return BaseComponent.baseDefault("text", {
      width: 220,
      height: 42,
      name: "Text",
      props: { text: "Text" },
      ...options
    });
  }

  render(bindingEngine, rowData = null) {
    const element = this.createElement();
    const text = bindingEngine
      ? bindingEngine.resolveText(this.data.props.text, rowData)
      : this.data.props.text;
    this.setTextContent(element, text);
    return element;
  }
}

class DataFieldComponent extends BaseComponent {
  static createDefault(options = {}) {
    return BaseComponent.baseDefault("dataField", {
      width: 220,
      height: 36,
      name: "Data Field",
      binding: { expression: options.expression || "${customer.name}" },
      props: { placeholder: "${customer.name}" },
      style: { border: "1px dashed #94a3b8", backgroundColor: "#f8fafc" },
      ...options
    });
  }

  render(bindingEngine, rowData = null) {
    const element = this.createElement();
    let value = bindingEngine
      ? bindingEngine.resolveExpression(this.data.binding.expression, rowData)
      : this.data.binding.expression;
    value = bindingEngine ? bindingEngine.formatValue(value, this.data.binding.format) : value;
    this.setTextContent(element, value === "" ? this.data.binding.expression : String(value));
    return element;
  }
}

class RectangleComponent extends BaseComponent {
  static createDefault(options = {}) {
    return BaseComponent.baseDefault("rectangle", {
      width: 180,
      height: 90,
      name: "Rectangle",
      style: { border: "1px solid #64748b", backgroundColor: "#f1f5f9" },
      ...options
    });
  }

  render() {
    return this.createElement();
  }
}

class LineComponent extends BaseComponent {
  static createDefault(options = {}) {
    return BaseComponent.baseDefault("line", {
      width: 180,
      height: 2,
      name: "Line",
      style: { border: "none", backgroundColor: "#111111", padding: 0 },
      ...options
    });
  }

  render() {
    return this.createElement();
  }
}

class ImageComponent extends BaseComponent {
  static createDefault(options = {}) {
    return BaseComponent.baseDefault("image", {
      width: 180,
      height: 120,
      name: "Image",
      style: { border: "1px dashed #94a3b8", backgroundColor: "#f8fafc", padding: 4 },
      props: {
        src: "",
        alt: "Image"
      },
      ...options
    });
  }

  render() {
    const element = this.createElement();
    element.style.display = "block";
    const src = this.data.props.src || "";
    if (!src) {
      this.setTextContent(element, "Image");
      return element;
    }
    const image = DomUtil.create("img", {
      className: "report-image",
      attrs: {
        src,
        alt: this.data.props.alt || "Image"
      }
    });
    element.appendChild(image);
    return element;
  }
}

class DateTimeComponent extends BaseComponent {
  static createDefault(options = {}) {
    return BaseComponent.baseDefault("dateTime", {
      width: 180,
      height: 32,
      name: "Date / Time",
      props: {
        pattern: "YYYY-MM-DD"
      },
      ...options
    });
  }

  render() {
    const element = this.createElement();
    this.setTextContent(element, this.formatDate(new Date(), this.data.props.pattern));
    return element;
  }

  formatDate(date, pattern) {
    const yyyy = String(date.getFullYear());
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const hh = String(date.getHours()).padStart(2, "0");
    const mi = String(date.getMinutes()).padStart(2, "0");
    return String(pattern || "YYYY-MM-DD")
      .replace("YYYY", yyyy)
      .replace("MM", mm)
      .replace("DD", dd)
      .replace("HH", hh)
      .replace("mm", mi);
  }
}

class PageNumberComponent extends BaseComponent {
  static createDefault(options = {}) {
    return BaseComponent.baseDefault("pageNumber", {
      width: 120,
      height: 32,
      name: "Page Number",
      props: {
        text: "Page 1"
      },
      ...options
    });
  }

  render() {
    const element = this.createElement();
    this.setTextContent(element, this.data.props.text || "Page 1");
    return element;
  }
}

class TableComponent extends BaseComponent {
  static createDefault(options = {}) {
    return BaseComponent.baseDefault("table", {
      width: 520,
      height: 180,
      name: "Table",
      binding: { expression: options.expression || "${items[]}" },
      props: {
        columns: [
          { label: "Product", field: "productName", width: 260, fixed: false },
          { label: "Qty", field: "quantity", width: 90, fixed: false },
          { label: "Amount", field: "amount", width: 140, fixed: false }
        ],
        headerStyle: {
          backgroundColor: "#eef2f7",
          color: "#111111",
          fontWeight: "700"
        },
        cellStyle: {
          backgroundColor: "#ffffff",
          color: "#111111"
        }
      },
      style: { border: "1px solid #64748b", backgroundColor: "#ffffff", padding: 0 },
      ...options
    });
  }

  render(bindingEngine, rowData = null) {
    const wrapper = this.createElement();
    wrapper.style.display = "block";
    wrapper.style.padding = "0";

    const table = DomUtil.create("table", {
      className: "report-table",
      style: {
        textAlign: this.getCssTextAlign(this.data.style.textAlign)
      }
    });
    const thead = DomUtil.create("thead");
    const tbody = DomUtil.create("tbody");
    const headerRow = DomUtil.create("tr");
    const columns = this.getEffectiveColumns(this.data.props.columns || []);
    const headerStyle = this.data.props.headerStyle || {};
    const cellStyle = this.data.props.cellStyle || {};

    const colgroup = DomUtil.create("colgroup");
    columns.forEach((column) => {
      colgroup.appendChild(DomUtil.create("col", {
        style: {
          width: `${column.effectiveWidth}px`
        }
      }));
    });

    columns.forEach((column) => {
      headerRow.appendChild(DomUtil.create("th", {
        text: column.label || column.field,
        style: {
          width: `${column.effectiveWidth}px`,
          backgroundColor: headerStyle.backgroundColor || "",
          color: headerStyle.color || "",
          fontWeight: headerStyle.fontWeight || "",
          verticalAlign: this.getCssVerticalAlign(this.data.style.verticalAlign)
        }
      }));
    });
    thead.appendChild(headerRow);

    const rows = bindingEngine ? bindingEngine.resolveExpression(this.data.binding.expression, rowData) : [];
    const safeRows = Array.isArray(rows) ? rows : [];

    safeRows.forEach((row) => {
      const tr = DomUtil.create("tr");
      columns.forEach((column) => {
        let value = bindingEngine ? bindingEngine.resolvePath(bindingEngine.createContext(row), column.field) : "";
        value = bindingEngine ? bindingEngine.formatValue(value, column.format || "") : value;
        tr.appendChild(DomUtil.create("td", {
          text: String(value),
          style: {
            width: `${column.effectiveWidth}px`,
            backgroundColor: cellStyle.backgroundColor || "",
            color: cellStyle.color || "",
            verticalAlign: this.getCssVerticalAlign(this.data.style.verticalAlign)
          }
        }));
      });
      tbody.appendChild(tr);
    });

    if (safeRows.length === 0) {
      const tr = DomUtil.create("tr");
      const td = DomUtil.create("td", {
        text: "No data",
        attrs: { colspan: Math.max(columns.length, 1) }
      });
      tr.appendChild(td);
      tbody.appendChild(tr);
    }

    table.appendChild(colgroup);
    table.appendChild(thead);
    table.appendChild(tbody);
    wrapper.appendChild(table);
    return wrapper;
  }

  getEffectiveColumns(columns) {
    if (columns.length === 0) return [];

    const tableWidth = Math.max(1, NumberUtil.toNumber(this.data.width, 1));
    const fixedColumns = columns.filter((column) => Boolean(column.fixed));
    const autoColumns = columns.filter((column) => !column.fixed);

    if (fixedColumns.length === 0) {
      const equalWidth = Math.max(1, Math.floor(tableWidth / columns.length));
      return columns.map((column) => ({
        ...column,
        effectiveWidth: equalWidth
      }));
    }

    const fixedTotal = fixedColumns.reduce((sum, column) => sum + Math.max(1, NumberUtil.toNumber(column.width, 80)), 0);
    const remaining = Math.max(1, tableWidth - fixedTotal);
    const autoWidth = autoColumns.length > 0 ? Math.max(1, Math.floor(remaining / autoColumns.length)) : 1;

    return columns.map((column) => ({
      ...column,
      effectiveWidth: column.fixed ? Math.max(1, NumberUtil.toNumber(column.width, 80)) : autoWidth
    }));
  }
}

class ChartComponent extends BaseComponent {
  static createDefault(options = {}) {
    return BaseComponent.baseDefault("chart", {
      width: 420,
      height: 260,
      name: "Chart",
      binding: { expression: options.expression || "${items[]}" },
      props: {
        chartType: "bar",
        labelField: "productName",
        valueField: "amount",
        title: "Chart",
        manualLabels: "A,B,C",
        manualValues: "10,20,30"
      },
      style: { border: "1px solid #cbd5e1", backgroundColor: "#ffffff", padding: 8 },
      ...options
    });
  }

  render(bindingEngine, rowData = null) {
    const wrapper = this.createElement("report-chart-wrapper");
    wrapper.style.display = "block";

    const canvas = DomUtil.create("canvas", {
      className: "report-chart"
    });
    wrapper.appendChild(canvas);

    if (!window.Chart) {
      this.setTextContent(wrapper, "Chart.js CDN 로드 후 차트가 표시됩니다.");
      return wrapper;
    }

    const config = this.createChartConfig(bindingEngine, rowData);
    window.requestAnimationFrame(() => {
      if (!canvas.isConnected) return;
      new window.Chart(canvas, config);
    });
    return wrapper;
  }

  createChartConfig(bindingEngine, rowData) {
    const labels = [];
    const values = [];
    const rows = bindingEngine ? bindingEngine.resolveExpression(this.data.binding.expression, rowData) : [];
    const safeRows = Array.isArray(rows) ? rows : [];

    if (safeRows.length > 0 && bindingEngine) {
      safeRows.forEach((row) => {
        labels.push(String(bindingEngine.resolvePath(bindingEngine.createContext(row), this.data.props.labelField || "")));
        values.push(NumberUtil.toNumber(bindingEngine.resolvePath(bindingEngine.createContext(row), this.data.props.valueField || ""), 0));
      });
    } else {
      labels.push(...this.parseList(this.data.props.manualLabels));
      values.push(...this.parseList(this.data.props.manualValues).map((value) => NumberUtil.toNumber(value, 0)));
    }

    return {
      type: this.data.props.chartType || "bar",
      data: {
        labels,
        datasets: [
          {
            label: this.data.props.title || "Chart",
            data: values,
            backgroundColor: this.getPalette(labels.length, 0.45),
            borderColor: this.getPalette(labels.length, 1),
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true
          },
          title: {
            display: Boolean(this.data.props.title),
            text: this.data.props.title || ""
          }
        }
      }
    };
  }

  parseList(value) {
    return String(value || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  getPalette(count, alpha) {
    const colors = [
      `rgba(37, 99, 235, ${alpha})`,
      `rgba(22, 163, 74, ${alpha})`,
      `rgba(245, 158, 11, ${alpha})`,
      `rgba(220, 38, 38, ${alpha})`,
      `rgba(124, 58, 237, ${alpha})`,
      `rgba(8, 145, 178, ${alpha})`
    ];
    return Array.from({ length: Math.max(count, 1) }, (_, index) => colors[index % colors.length]);
  }
}

class ComponentBootstrap {
  static registerDefaults(registry) {
    registry.register("text", TextComponent);
    registry.register("dataField", DataFieldComponent);
    registry.register("rectangle", RectangleComponent);
    registry.register("table", TableComponent);
    registry.register("chart", ChartComponent);
    registry.register("line", LineComponent);
    registry.register("image", ImageComponent);
    registry.register("dateTime", DateTimeComponent);
    registry.register("pageNumber", PageNumberComponent);
  }
}

window.BaseComponent = BaseComponent;
window.TextComponent = TextComponent;
window.DataFieldComponent = DataFieldComponent;
window.RectangleComponent = RectangleComponent;
window.TableComponent = TableComponent;
window.ChartComponent = ChartComponent;
window.LineComponent = LineComponent;
window.ImageComponent = ImageComponent;
window.DateTimeComponent = DateTimeComponent;
window.PageNumberComponent = PageNumberComponent;
window.ComponentBootstrap = ComponentBootstrap;
