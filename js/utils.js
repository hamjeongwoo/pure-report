class DomUtil {
  static create(tagName, options = {}) {
    const element = document.createElement(tagName);

    if (options.className) {
      element.className = options.className;
    }

    if (options.text !== undefined) {
      element.textContent = options.text;
    }

    if (options.attrs) {
      Object.entries(options.attrs).forEach(([key, value]) => {
        element.setAttribute(key, String(value));
      });
    }

    if (options.style) {
      Object.assign(element.style, options.style);
    }

    return element;
  }
}

class IdUtil {
  static next(prefix = "cmp") {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }
}

class NumberUtil {
  static toNumber(value, fallback = 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  static snap(value, gridSize = 10) {
    return Math.round(NumberUtil.toNumber(value) / gridSize) * gridSize;
  }
}

class PageUtil {
  static getSize(size = "A4", orientation = "portrait") {
    const sizes = {
      A4: { width: 794, height: 1123 },
      Letter: { width: 816, height: 1056 }
    };
    const base = sizes[size] || sizes.A4;

    if (orientation === "landscape") {
      return { width: base.height, height: base.width };
    }

    return { ...base };
  }
}

window.DomUtil = DomUtil;
window.IdUtil = IdUtil;
window.NumberUtil = NumberUtil;
window.PageUtil = PageUtil;
