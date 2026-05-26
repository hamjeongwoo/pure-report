class ReportModel {
  constructor(template = null) {
    this.template = ReportModel.normalize(template || ReportModel.createDefault());
  }

  static createDefault() {
    const pageSize = PageUtil.getSize("A4", "portrait");
    return {
      version: "1.0.0",
      name: "Untitled Report",
      page: {
        size: "A4",
        orientation: "portrait",
        unit: "px",
        width: pageSize.width,
        height: pageSize.height,
        margin: { top: 40, right: 40, bottom: 40, left: 40 }
      },
      settings: {
        useBands: true
      },
      bands: [
        { id: "band-title", type: "title", height: 120 },
        { id: "band-page-header", type: "pageHeader", height: 70 },
        { id: "band-detail", type: "detail", height: 120, dataBinding: "${items[]}" },
        { id: "band-page-footer", type: "pageFooter", height: 50 },
        { id: "band-summary", type: "summary", height: 90 }
      ],
      components: [],
      styles: {},
      dataSource: { type: "json" },
      parameters: {},
      variables: {}
    };
  }

  static normalize(template) {
    const base = ReportModel.createDefault();
    const normalized = {
      ...base,
      ...template,
      page: { ...base.page, ...(template.page || {}) },
      settings: { ...base.settings, ...(template.settings || {}) },
      bands: Array.isArray(template.bands) && template.bands.length > 0 ? template.bands : base.bands,
      components: Array.isArray(template.components) ? template.components : [],
      parameters: { ...base.parameters, ...(template.parameters || {}) },
      variables: { ...base.variables, ...(template.variables || {}) }
    };
    const pageSize = PageUtil.getSize(normalized.page.size, normalized.page.orientation);
    normalized.page.width = normalized.page.width || pageSize.width;
    normalized.page.height = normalized.page.height || pageSize.height;
    return normalized;
  }

  addComponent(componentData) {
    this.template.components.push(componentData);
    return componentData;
  }

  updateComponent(id, patch) {
    const current = this.getComponent(id);
    if (!current) return null;
    Object.assign(current, patch);
    return current;
  }

  removeComponent(id) {
    const index = this.template.components.findIndex((component) => component.id === id);
    if (index >= 0) {
      return this.template.components.splice(index, 1)[0];
    }
    return null;
  }

  getComponent(id) {
    return this.template.components.find((component) => component.id === id) || null;
  }

  toJSON() {
    return JSON.parse(JSON.stringify(this.template));
  }

  toJSONString() {
    return JSON.stringify(this.template, null, 2);
  }
}

class BindingEngine {
  constructor(data = {}) {
    this.data = data || {};
    this.parameters = {};
    this.variables = {};
  }

  setData(data) {
    this.data = data || {};
  }

  setParameters(parameters) {
    this.parameters = parameters || {};
  }

  setVariables(variables) {
    this.variables = variables || {};
  }

  calculateVariables(definitions = {}, data = this.data) {
    const result = {};
    Object.entries(definitions || {}).forEach(([name, definition]) => {
      const type = definition.type || definition.calculation || "value";
      const values = this.resolveExpression(definition.expression || "", data);
      const list = Array.isArray(values) ? values : [values].filter((value) => value !== "");

      if (type === "sum") {
        result[name] = list.reduce((sum, value) => sum + NumberUtil.toNumber(value, 0), 0);
      } else if (type === "count") {
        result[name] = list.length;
      } else if (type === "avg") {
        const total = list.reduce((sum, value) => sum + NumberUtil.toNumber(value, 0), 0);
        result[name] = list.length ? total / list.length : 0;
      } else {
        result[name] = list[0] ?? "";
      }
    });
    this.setVariables(result);
    return result;
  }

  resolveExpression(expression, rowData = null) {
    if (!expression) return "";
    const match = String(expression).trim().match(/^\$\{(.+)\}$/);
    const path = match ? match[1] : String(expression);
    return this.resolvePath(this.createContext(rowData), path);
  }

  resolveText(text, rowData = null) {
    return String(text || "").replace(/\$\{([^}]+)\}/g, (_, path) => {
      const value = this.resolvePath(this.createContext(rowData), path);
      return value === undefined || value === null ? "" : String(value);
    });
  }

  resolvePath(source, path) {
    if (!path) return "";
    const hasArrayToken = String(path).includes("[]");
    const normalized = String(path).replace(/\[\]/g, "");
    const segments = normalized.split(".").filter(Boolean);
    let current = source;

    for (let index = 0; index < segments.length; index += 1) {
      const segment = segments[index];
      if (current === undefined || current === null) return "";
      if (Array.isArray(current)) {
        const rest = segments.slice(index).join(".");
        return current.map((item) => this.resolvePath(item, rest));
      }
      current = current[segment];
    }

    if (hasArrayToken && !Array.isArray(current)) {
      return current === "" ? [] : [current];
    }

    return current === undefined || current === null ? "" : current;
  }

  createContext(rowData = null) {
    return {
      ...(this.data || {}),
      ...(rowData && typeof rowData === "object" ? rowData : {}),
      parameters: this.parameters || {},
      variables: this.variables || {}
    };
  }

  isVisible(component, rowData = null) {
    const condition = component?.binding?.visibleWhen;
    if (!condition) return true;
    return this.evaluateCondition(condition, rowData);
  }

  evaluateCondition(condition, rowData = null) {
    const text = String(condition).trim();
    const operators = ["==", "!=", ">=", "<=", ">", "<"];
    const operator = operators.find((item) => text.includes(item));

    if (!operator) {
      return Boolean(this.resolveExpression(text, rowData));
    }

    const [leftText, rightText] = text.split(operator).map((part) => part.trim());
    const left = this.resolveExpression(leftText, rowData);
    const right = this.parseLiteral(rightText, rowData);

    if (operator === "==") return String(left) === String(right);
    if (operator === "!=") return String(left) !== String(right);
    if (operator === ">") return Number(left) > Number(right);
    if (operator === "<") return Number(left) < Number(right);
    if (operator === ">=") return Number(left) >= Number(right);
    if (operator === "<=") return Number(left) <= Number(right);
    return true;
  }

  parseLiteral(value, rowData = null) {
    const cleaned = String(value).replace(/^['"]|['"]$/g, "");
    if (/^\$\{.+\}$/.test(cleaned)) return this.resolveExpression(cleaned, rowData);
    if (cleaned === "true") return true;
    if (cleaned === "false") return false;
    if (!Number.isNaN(Number(cleaned)) && cleaned !== "") return Number(cleaned);
    return cleaned;
  }

  formatValue(value, pattern = "") {
    if (!pattern || value === "" || value === null || value === undefined) return value;

    if (pattern === "number") {
      return Number(value).toLocaleString();
    }
    if (pattern === "currency") {
      return Number(value).toLocaleString(undefined, { style: "currency", currency: "USD" });
    }
    if (pattern === "date") {
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? value : date.toISOString().slice(0, 10);
    }
    return value;
  }

  listFields(data = this.data, prefix = "") {
    const fields = [];

    if (!data || typeof data !== "object") {
      return fields;
    }

    Object.entries(data).forEach(([key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key;

      if (Array.isArray(value)) {
        fields.push(`${path}[]`);
        if (value[0] && typeof value[0] === "object") {
          fields.push(...this.listFields(value[0], `${path}[]`));
        }
        return;
      }

      if (value && typeof value === "object") {
        fields.push(...this.listFields(value, path));
        return;
      }

      fields.push(path);
    });

    return fields;
  }
}

class ComponentRegistry {
  constructor() {
    this.types = new Map();
  }

  register(type, ComponentClass) {
    this.types.set(type, ComponentClass);
  }

  create(componentData) {
    const ComponentClass = this.types.get(componentData.type);
    if (!ComponentClass) {
      throw new Error(`Unknown component type: ${componentData.type}`);
    }
    return new ComponentClass(componentData);
  }

  createDefault(type, x = 40, y = 40, options = {}) {
    const ComponentClass = this.types.get(type);
    if (!ComponentClass) {
      throw new Error(`Unknown component type: ${type}`);
    }
    return ComponentClass.createDefault({ id: IdUtil.next(type), x, y, ...options });
  }
}

class CommandManager {
  constructor() {
    this.undoStack = [];
    this.redoStack = [];
  }

  execute(command) {
    command.do();
    this.undoStack.push(command);
    this.redoStack = [];
  }

  undo() {
    const command = this.undoStack.pop();
    if (!command) return;
    command.undo();
    this.redoStack.push(command);
  }

  redo() {
    const command = this.redoStack.pop();
    if (!command) return;
    command.do();
    this.undoStack.push(command);
  }
}

class PureReportSample {
  static createData() {
    return {
      customer: {
        name: "Pure Security",
        manager: "Hong Gil-dong",
        email: "security@example.com"
      },
      order: {
        reportNo: "EV-2026-0001",
        createdAt: "2026-05-22",
        totalAmount: 1320000
      },
      items: [
        { productName: "Endpoint Evidence", quantity: 2, amount: 420000 },
        { productName: "Network Evidence", quantity: 1, amount: 360000 },
        { productName: "Cloud Audit Log", quantity: 3, amount: 180000 }
      ]
    };
  }

  static createTemplate() {
    const template = ReportModel.createDefault();
    template.name = "Security Evidence Report";
    template.components = [
      {
        ...TextComponent.createDefault({
          id: "cmp-title",
          name: "Report Title",
          x: 50,
          y: 40,
          width: 520,
          height: 50,
          style: { fontSize: 28, fontWeight: "700" },
          props: { text: "Security Evidence Report" }
        })
      },
      {
        ...RectangleComponent.createDefault({
          id: "cmp-box",
          name: "Info Box",
          x: 50,
          y: 110,
          width: 690,
          height: 120
        })
      },
      {
        ...TextComponent.createDefault({
          id: "cmp-customer-label",
          name: "Customer Label",
          x: 70,
          y: 130,
          width: 120,
          height: 28,
          style: { fontWeight: "700" },
          props: { text: "Customer" }
        })
      },
      {
        ...DataFieldComponent.createDefault({
          id: "cmp-customer-name",
          name: "Customer Name",
          x: 200,
          y: 130,
          width: 260,
          height: 28,
          expression: "${customer.name}",
          style: { border: "none", backgroundColor: "transparent" }
        })
      },
      {
        ...DataFieldComponent.createDefault({
          id: "cmp-report-no",
          name: "Report No",
          x: 200,
          y: 166,
          width: 260,
          height: 28,
          expression: "${order.reportNo}",
          style: { border: "none", backgroundColor: "transparent" }
        })
      },
      {
        ...TableComponent.createDefault({
          id: "cmp-table",
          name: "Evidence Table",
          x: 50,
          y: 270,
          width: 690,
          height: 230
        })
      }
    ];
    return template;
  }
}

window.ReportModel = ReportModel;
window.BindingEngine = BindingEngine;
window.ComponentRegistry = ComponentRegistry;
window.CommandManager = CommandManager;
window.PureReportSample = PureReportSample;
