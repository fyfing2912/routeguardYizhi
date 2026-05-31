/* eslint-disable no-underscore-dangle */

const version = 'twaver-compat-0.1.0';

const instances = {};
const instancesByDom = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

function getGlobalObject() {
  if (typeof globalThis !== 'undefined') {
    return globalThis;
  }
  if (typeof window !== 'undefined') {
    return window;
  }
  if (typeof global !== 'undefined') {
    return global;
  }
  return {};
}

function getTwaver() {
  const globalObject = getGlobalObject();
  if (globalObject.twaver) {
    return globalObject.twaver;
  }
  if (globalObject.window && globalObject.window.twaver) {
    return globalObject.window.twaver;
  }

  // The bundled Twaver file is an IIFE that attaches itself to window/global.
  // Loading it here keeps this compatibility layer usable in CommonJS tests
  // and in applications that did not include twaver.js separately.
  if (typeof require === 'function') {
    try {
      require('../lib/twaver.js');
    } catch (error) {
      // Keep the error message focused on the missing runtime below.
    }
  }

  if (globalObject.twaver) {
    return globalObject.twaver;
  }
  if (globalObject.window && globalObject.window.twaver) {
    return globalObject.window.twaver;
  }
  throw new Error('Twaver runtime is required before using logictopo twaver compatibility layer.');
}

function createId() {
  return `twaver-topo-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getInstanceDom(topo) {
  return topo && topo._view ? topo._view._dom : null;
}

function canTrackDom(dom) {
  return dom && (typeof dom === 'object' || typeof dom === 'function');
}

function toArray(value) {
  if (value == null) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

function isFunction(value) {
  return typeof value === 'function';
}

function readSize(dom, key, fallback) {
  if (!dom) {
    return fallback;
  }
  const clientKey = key === 'width' ? 'clientWidth' : 'clientHeight';
  const offsetKey = key === 'width' ? 'offsetWidth' : 'offsetHeight';
  const styleValue = dom.style && dom.style[key];
  const parsedStyleValue = typeof styleValue === 'string' && /px$/.test(styleValue) ? parseFloat(styleValue) : Number(styleValue);
  return dom[clientKey] || dom[offsetKey] || parsedStyleValue || fallback;
}

function setElementVisible(element, visible) {
  if (!element) {
    return;
  }
  if (isFunction(element.setVisible)) {
    element.setVisible(visible);
  } else {
    element.visible = visible;
  }
}

function setElementStyle(element, key, value) {
  if (!element) {
    return;
  }
  if (isFunction(element.setStyle)) {
    element.setStyle(key, value);
  } else {
    element.styles = element.styles || {};
    element.styles[key] = value;
  }
}

function getElementStyle(element, key) {
  if (!element) {
    return undefined;
  }
  if (isFunction(element.getStyle)) {
    return element.getStyle(key);
  }
  return element.styles ? element.styles[key] : undefined;
}

function createTwaverList(items) {
  const twaver = getTwaver();
  const list = new twaver.List();
  toArray(items).forEach((item) => {
    if (isFunction(list.add)) {
      list.add(item);
    }
  });
  return list;
}

function normalizeLabelPosition(position, fallback) {
  const value = position || fallback;
  const aliases = {
    top: 'top.top',
    bottom: 'bottom.bottom',
    left: 'left.left',
    right: 'right.right',
  };
  return aliases[value] || value;
}

function getModelTooltip(model) {
  const style = model && model.style ? model.style : {};
  if (model && model.tooltip !== undefined) {
    return isFunction(model.tooltip) ? model.tooltip(model) : model.tooltip;
  }
  if (model && model.toolTip !== undefined) {
    return isFunction(model.toolTip) ? model.toolTip(model) : model.toolTip;
  }
  if (style.tooltip !== undefined) {
    return isFunction(style.tooltip) ? style.tooltip(model) : style.tooltip;
  }
  if (style.toolTip !== undefined) {
    return isFunction(style.toolTip) ? style.toolTip(model) : style.toolTip;
  }
  if (style.tip !== undefined) {
    return isFunction(style.tip) ? style.tip(model) : style.tip;
  }
  if (style.title !== undefined) {
    return isFunction(style.title) ? style.title(model) : style.title;
  }
  return undefined;
}

function setElementTooltip(element, model) {
  const tooltip = getModelTooltip(model);
  if (tooltip === undefined) {
    return;
  }
  if (isFunction(element.setToolTip)) {
    element.setToolTip(tooltip);
  }
  if (isFunction(element.setClient)) {
    element.setClient('tooltip', tooltip);
  }
}

function isAnimationConfigEnabled(config) {
  if (config === undefined || config === null || config === false) {
    return false;
  }
  if (typeof config === 'object') {
    return config.show !== false && config.enabled !== false;
  }
  return !!config;
}

function normalizeAnimationConfig(config) {
  if (!isAnimationConfigEnabled(config)) {
    return null;
  }
  return typeof config === 'object' ? config : {};
}

function getLinkAnimationConfig(model, overrideConfig) {
  if (overrideConfig !== undefined) {
    return normalizeAnimationConfig(overrideConfig);
  }
  if (model && model._animationSpecified) {
    return normalizeAnimationConfig(model.animation);
  }
  const storage = model && model._storage;
  const globalConfig = storage && storage._config ? storage._config.animation : undefined;
  return normalizeAnimationConfig(globalConfig);
}

function getFirstDefined(source, keys) {
  if (!source) {
    return undefined;
  }
  for (let index = 0; index < keys.length; index += 1) {
    if (source[keys[index]] !== undefined) {
      return source[keys[index]];
    }
  }
  return undefined;
}

function getPositiveNumber(value, fallback) {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : fallback;
}

function getLinkFlowPattern(config, style) {
  const pattern = getFirstDefined(config, ['pattern', 'lineDash', 'flowPattern', 'dashPattern'])
    || getFirstDefined(style, ['flowPattern', 'lineDash', 'pattern']);
  if (Array.isArray(pattern) && pattern.length > 1) {
    return pattern;
  }
  const dash = getPositiveNumber(getFirstDefined(config, ['dash', 'flowDash']), 12);
  const gap = getPositiveNumber(getFirstDefined(config, ['gap', 'flowGap']), dash);
  return [dash, gap];
}

function applyLinkFlowToTwaver(element, model, animationConfig, options = {}) {
  const style = model && model.style ? model.style : {};
  const config = animationConfig || {};
  const baseColor = style.color || style.acolor || '#25c2a9';
  const flowColor = getFirstDefined(config, ['color', 'lcolor', 'clcolor', 'flowColor'])
    || style.flowColor
    || baseColor;
  const stepping = getPositiveNumber(
    getFirstDefined(config, ['stepping', 'speed', 'flowStepping']) || style.flowStepping,
    options.defaultStepping || 3,
  );
  const offset = Number(getFirstDefined(config, ['offset', 'flowOffset']));
  const converse = getFirstDefined(config, ['converse', 'reverse']);

  setElementStyle(element, 'link.flow', true);
  setElementStyle(element, 'link.flow.color', flowColor);
  setElementStyle(element, 'link.flow.stepping', stepping);
  setElementStyle(element, 'link.flow.offset', Number.isFinite(offset) ? offset : 0);
  if (converse !== undefined) {
    setElementStyle(element, 'link.flow.converse', !!converse);
  }
  setElementStyle(element, 'link.pattern', getLinkFlowPattern(config, style));
}

function clearLinkFlowFromTwaver(element, model) {
  const style = model && model.style ? model.style : {};
  setElementStyle(element, 'link.flow', false);
  setElementStyle(element, 'link.flow.color', undefined);
  setElementStyle(element, 'link.flow.stepping', undefined);
  setElementStyle(element, 'link.flow.converse', false);
  setElementStyle(element, 'link.flow.offset', 0);
  setElementStyle(element, 'link.pattern', style.lineDash);
}

const LINK_FLOW_STYLE_KEYS = [
  'link.flow',
  'link.flow.color',
  'link.flow.stepping',
  'link.flow.converse',
  'link.flow.offset',
  'link.pattern',
  'link.width',
];

function snapshotElementStyles(element, keys) {
  const styles = {};
  keys.forEach((key) => {
    styles[key] = getElementStyle(element, key);
  });
  return styles;
}

function restoreElementStyles(element, styles) {
  Object.keys(styles || {}).forEach((key) => {
    setElementStyle(element, key, styles[key]);
  });
}

function setElementImage(element, image) {
  if (!element) {
    return;
  }
  if (image && isFunction(element.setImageUrl)) {
    element.setImageUrl(image);
    return;
  }
  if (isFunction(element.setImage)) {
    element.setImage(image || null);
  }
}

function getElementBoxSelectionModel(view) {
  const network = view && view._network;
  if (network && isFunction(network.getSelectionModel)) {
    return network.getSelectionModel();
  }
  const box = view && view._box;
  return box && isFunction(box.getSelectionModel) ? box.getSelectionModel() : null;
}

function syncElementSelection(model) {
  const selectionModel = model && model._storage && getElementBoxSelectionModel(model._storage._view);
  const element = model && model.twaverElement;
  setSelectionModelContains(selectionModel, element, !!(model && model.selected));
}

function setSelectionModelContains(selectionModel, element, selected) {
  if (!selectionModel || !element) {
    return;
  }
  if (selected) {
    if (!isFunction(selectionModel.contains) || !selectionModel.contains(element)) {
      if (isFunction(selectionModel.appendSelection)) {
        selectionModel.appendSelection(element);
      } else if (isFunction(selectionModel.setSelection)) {
        selectionModel.setSelection(element);
      }
    }
  } else if (isFunction(selectionModel.removeSelection)) {
    selectionModel.removeSelection(element);
  }
}

function syncRelatedLinkSelection(model) {
  if (!model || !model._storage || model instanceof Link) {
    return;
  }
  const view = model._storage._view;
  const selectionModel = getElementBoxSelectionModel(view);
  const previousSyncing = view && view._syncingSelection;
  if (view) {
    view._syncingSelection = true;
  }
  model._storage.getLinksOfPointById(model.id).forEach((link) => {
    link.select(model.selected);
    setSelectionModelContains(selectionModel, link.twaverElement, model.selected);
  });
  if (view) {
    view._syncingSelection = previousSyncing;
  }
}

function getModelFromElement(element) {
  if (!element) {
    return null;
  }
  if (element.model) {
    return element.model;
  }
  if (isFunction(element.getClient)) {
    return element.getClient('model') || null;
  }
  return element.client && element.client.model ? element.client.model : null;
}

function getElementLocation(element) {
  if (!element) {
    return { x: 0, y: 0 };
  }
  if (isFunction(element.getLocation)) {
    return element.getLocation() || { x: 0, y: 0 };
  }
  return element.location || { x: element.x || 0, y: element.y || 0 };
}

function getElementSize(element) {
  if (!element) {
    return { width: 0, height: 0 };
  }
  const width = isFunction(element.getWidth) ? element.getWidth() : element.width || (element.size && element.size.width);
  const height = isFunction(element.getHeight) ? element.getHeight() : element.height || (element.size && element.size.height);
  return {
    width: width || 0,
    height: height || 0,
  };
}

class CompatElement {
  constructor(model, role, twaverElement) {
    this.model = model;
    this.role = role;
    this.twaverElement = twaverElement;
    this.type = role === 'label' ? 'text' : role;
    this.style = {};
    this.shape = {};
    this.invisible = false;
    this.silent = false;
    this.zlevel = model ? model.zlevel : 0;
    this.z = model ? model.z : 0;
  }

  attr(key, value) {
    if (typeof key === 'string') {
      this.applyAttr(key, value);
      return this;
    }
    if (key && typeof key === 'object') {
      Object.keys(key).forEach((attrKey) => this.applyAttr(attrKey, key[attrKey]));
    }
    return this;
  }

  setStyle(style) {
    this.style = Object.assign({}, this.style, style || {});
    this.applyStyleToTwaver(style || {});
    return this;
  }

  applyAttr(key, value) {
    if (key === 'style') {
      this.setStyle(value);
      return;
    }
    if (key === 'shape') {
      this.shape = Object.assign({}, this.shape, value || {});
      return;
    }
    this[key] = value;

    if (key === 'invisible' && this.role === 'main') {
      setElementVisible(this.twaverElement, !value);
    }
    if (key === 'silent' && this.model) {
      this.model.silent = !!value;
    }
    if (key === 'zlevel') {
      setElementStyle(this.twaverElement, 'z.level', value);
      setElementStyle(this.twaverElement, 'zlevel', value);
    }
  }

  applyStyleToTwaver(style) {
    if (!this.twaverElement) {
      return;
    }
    if (style.text !== undefined) {
      if (this.role === 'label' || this.role === 'main') {
        if (isFunction(this.twaverElement.setName)) {
          this.twaverElement.setName(style.text);
        }
        if (this.model) {
          this.model.name = style.text;
        }
      }
      setElementStyle(this.twaverElement, 'label', style.text);
    }
    if (style.opacity !== undefined) {
      setElementStyle(this.twaverElement, 'whole.alpha', style.opacity);
      setElementStyle(this.twaverElement, 'alpha', style.opacity);
    }
    if (style.stroke !== undefined) {
      setElementStyle(this.twaverElement, 'link.color', style.stroke);
      setElementStyle(this.twaverElement, 'vector.outline.color', style.stroke);
    }
    if (style.lineWidth !== undefined) {
      setElementStyle(this.twaverElement, 'link.width', style.lineWidth);
      setElementStyle(this.twaverElement, 'vector.outline.width', style.lineWidth);
    }
    if (style.fill !== undefined) {
      setElementStyle(this.twaverElement, 'vector.fill.color', style.fill);
    }
    if (style.textFill !== undefined) {
      setElementStyle(this.twaverElement, 'label.color', style.textFill);
    }
    if (style.fontSize !== undefined) {
      setElementStyle(this.twaverElement, 'label.font', `${style.fontSize}px ${style.fontFamily || 'sans-serif'}`);
    }
    if (style.image !== undefined && this.role === 'main') {
      setElementImage(this.twaverElement, style.image);
      if (this.model) {
        this.model.style.image = style.image;
        this.model.mtype = style.image ? 'img' : this.model.mtype;
      }
    }
  }
}

class CompatGroup {
  constructor(model) {
    this.model = model;
    this._children = [];
  }

  add(child) {
    if (child) {
      this._children.push(child);
    }
  }

  remove(child) {
    this._children = this._children.filter((item) => item !== child);
  }

  children() {
    return this._children.slice();
  }
}

class UTopoModel {
  constructor(model = {}) {
    this._storage = null;
    this.id = model.id;
    this.mtype = model.mtype;
    this.name = model.name || '';
    this.pid = model.parentid || model.pid || null;
    this.parentid = this.pid;
    this.topoinfo = model.topoinfo || model;
    this.z = model.z == null ? 1 : model.z;
    this.zlevel = model.zlevel || 0;
    this.silent = model.silent;
    this.draggable = model.hasOwnProperty('draggable') && model.draggable === false ? false : true;
    this.style = model.viewConf || model.style || {};
    this.viewConf = this.style;
    this.hstyle = model.hstyle || {};
    this._animationSpecified = Object.prototype.hasOwnProperty.call(model, 'animation');
    this.animation = this._animationSpecified ? model.animation : {};
    this.flicker = model.flicker || {};
    this.sign = model.sign || null;
    this.symbol = model.symbol || [];
    this.symbolView = new Map();
    this.onclick = model.onclick;
    this.ondblclick = model.ondblclick;
    this.view = null;
    this.viewgroup = new CompatGroup(this);
    this.selected = false;
    this.highlightFlag = false;
    Object.keys(model).forEach((key) => {
      if (this[key] === undefined) {
        this[key] = model[key];
      }
    });
  }

  focus(flag) {
    if (!this.viewgroup) {
      return;
    }
    this.viewgroup._children.forEach((child) => {
      child.setStyle({ opacity: flag === false ? 0.2 : 1 });
    });
  }

  highlight(flag) {
    this.highlightFlag = !!flag;
    if (this.highLightView) {
      this.highLightView.attr('invisible', !flag);
    }
    if (this.twaverElement) {
      setElementStyle(this.twaverElement, 'select.style', 'border');
      setElementStyle(this.twaverElement, 'select.color', this.hstyle.stroke || this.hstyle.color || '#ff6b35');
      setElementStyle(this.twaverElement, 'select.width', this.highlightFlag ? (this.hstyle.lineWidth || 3) : 0);
      setElementStyle(this.twaverElement, 'outer.style', this.highlightFlag ? 'border' : 'none');
      setElementStyle(this.twaverElement, 'outer.color', this.hstyle.stroke || this.hstyle.color || '#ff6b35');
      setElementStyle(this.twaverElement, 'outer.width', this.highlightFlag ? (this.hstyle.lineWidth || 2) : 0);
    }
  }

  select(flag) {
    this.selected = flag === undefined ? true : !!flag;
    this.highlight(this.selected);
    if (this._storage) {
      if (this.selected) {
        this._storage._selectPoint.add(this.id);
      } else {
        this._storage._selectPoint.delete(this.id);
      }
    }
    syncElementSelection(this);
    syncRelatedLinkSelection(this);
  }

  attrstyle(style) {
    toArray(this.view).forEach((view) => view && view.attr('style', style));
  }

  toggleName(flag) {
    if (this.view && !Array.isArray(this.view)) {
      this.view.attr('style', { text: flag ? this.name : '' });
    }
  }

  toggleView(flag) {
    if (!this.viewgroup) {
      return;
    }
    this.viewgroup._children.forEach((child) => {
      child.attr('invisible', !flag);
      child.attr('silent', !flag);
    });
  }

  getCenterPoint() {
    const location = getElementLocation(this.twaverElement);
    const size = getElementSize(this.twaverElement);
    return {
      x: location.x + size.width / 2,
      y: location.y + size.height / 2,
    };
  }

  getInRect() {
    const location = getElementLocation(this.twaverElement);
    const size = getElementSize(this.twaverElement);
    return {
      x: location.x,
      y: location.y,
      width: size.width,
      height: size.height,
    };
  }

  getR() {
    const rect = this.getInRect();
    return rect.width / 2;
  }
}

class Point extends UTopoModel {
  constructor(pointConfig = {}) {
    super(pointConfig);
    this.zlevel = pointConfig.zlevel || 1000;
    if (!this.mtype) {
      this.mtype = this.style.image ? 'img' : (this.style.r != null ? 'cir' : 'rect');
    }
  }

  createTwaverElement(twaver) {
    const node = new twaver.Node(String(this.id));
    bindTwaverElement(node, this);
    applyPointToTwaver(node, this);
    return node;
  }

  initView(storage) {
    const twaver = getTwaver();
    this._storage = storage;
    this.twaverElement = this.createTwaverElement(twaver);
    this.viewgroup = new CompatGroup(this);
    this.view = new CompatElement(this, 'main', this.twaverElement);
    this.view.style = Object.assign({}, this.style, { text: this.name });
    this.view.shape = {
      x: this.style.x || 0,
      y: this.style.y || 0,
      width: this.style.width || 30,
      height: this.style.height || 30,
    };
    this.viewgroup.add(this.view);
    this.highLightView = new CompatElement(this, 'highlight', this.twaverElement);
    this.highLightView.shape = { r: this.hstyle.r || 23 };
    this.highLightView.attr('invisible', true);
    this.viewgroup.add(this.highLightView);
    createSymbolViews(this);
    return this.twaverElement;
  }

  moveTo(x, y) {
    this.style.x = x;
    this.style.y = y;
    if (this.twaverElement && isFunction(this.twaverElement.setLocation)) {
      this.twaverElement.setLocation(x, y);
    }
    this.updateRelatedLinksView();
  }

  updateView(dx = 0, dy = 0) {
    const location = getElementLocation(this.twaverElement);
    this.moveTo(location.x + dx, location.y + dy);
  }

  updateRelatedLinksView() {
    if (!this._storage) {
      return;
    }
    this._storage.getLinksOfPointById(this.id).forEach((link) => link.updateView());
  }

  addPointSymbolView(symbol) {
    this.symbol = this.symbol || [];
    this.symbol.push(symbol);
    const symbolView = createSingleSymbolView(this, symbol, this.symbol.length - 1);
    this.viewgroup.add(symbolView);
    this.symbolView.set(symbolView.id, symbolView);
    return symbolView.id;
  }

  clearPointSymbolView(id) {
    if (id !== undefined) {
      const view = this.symbolView.get(id);
      if (view) {
        this.viewgroup.remove(view);
        this.symbolView.delete(id);
      }
      return;
    }
    this.symbolView.forEach((view) => this.viewgroup.remove(view));
    this.symbolView.clear();
    this.symbol = [];
  }
}

class Group extends Point {
  constructor(groupConfig = {}) {
    super(groupConfig);
    this.zlevel = groupConfig.zlevel || 500;
    this.mtype = groupConfig.mtype || 'img';
  }

  createTwaverElement(twaver) {
    const group = new twaver.Group(String(this.id));
    bindTwaverElement(group, this);
    applyGroupToTwaver(group, this);
    if (isFunction(group.setExpanded)) {
      group.setExpanded(true);
    }
    return group;
  }
}

class Link extends UTopoModel {
  constructor(linkConfig = {}) {
    super(linkConfig);
    this.zlevel = linkConfig.zlevel || 100;
    this.fromid = linkConfig.fromid;
    this.toid = linkConfig.toid;
    this.onclick = linkConfig.onclick || linkConfig.click || this.onclick;
    this.ondblclick = linkConfig.ondblclick || linkConfig.dblclick || this.ondblclick;
    this.stateImgs = [];
    this.pathAnimationMap = new Map();
    if (!this.mtype) {
      this.mtype = this.style.acolor && this.style.bcolor ? 'two_color_link' : 'one_color_link';
    }
  }

  initView(storage) {
    const twaver = getTwaver();
    this._storage = storage;
    const fromPoint = storage.getPoint(this.fromid);
    const toPoint = storage.getPoint(this.toid);
    this.twaverElement = new twaver.Link(String(this.id), fromPoint && fromPoint.twaverElement, toPoint && toPoint.twaverElement);
    bindTwaverElement(this.twaverElement, this);
    applyLinkToTwaver(this.twaverElement, this);
    this.viewgroup = new CompatGroup(this);
    const mainView = new CompatElement(this, 'main', this.twaverElement);
    mainView.style = Object.assign({}, this.style, {
      stroke: this.style.color || this.style.acolor || '#25c2a9',
      lineWidth: this.style.lineWidth || 2,
      text: this.name || this.style.text || '',
    });
    this.view = [mainView];
    this.viewgroup.add(mainView);
    createLinkSignViews(this);
    createSymbolViews(this);
    return this.twaverElement;
  }

  updateView() {
    if (!this.twaverElement || !this._storage) {
      return;
    }
    const fromPoint = this._storage.getPoint(this.fromid);
    const toPoint = this._storage.getPoint(this.toid);
    if (fromPoint && isFunction(this.twaverElement.setFromNode)) {
      this.twaverElement.setFromNode(fromPoint.twaverElement);
    }
    if (toPoint && isFunction(this.twaverElement.setToNode)) {
      this.twaverElement.setToNode(toPoint.twaverElement);
    }
  }

  highlight(flag) {
    this.highlightFlag = !!flag;
    const baseWidth = this.style.lineWidth || 2;
    setElementStyle(this.twaverElement, 'link.width', baseWidth);
    setElementStyle(this.twaverElement, 'link.color', this.style.color || this.style.acolor || '#25c2a9');
    setElementStyle(this.twaverElement, 'select.style', 'shadow');
    setElementStyle(this.twaverElement, 'select.width', this.highlightFlag ? 2 : 0);
    setElementStyle(this.twaverElement, 'select.color', this.hstyle.stroke || this.hstyle.color || 'rgba(0, 0, 0, 0.7)');
  }

  restoreStyle() {
    applyLinkToTwaver(this.twaverElement, this);
  }

  select(flag) {
    this.highlight(flag === undefined ? true : flag);
  }
}

function bindTwaverElement(element, model) {
  if (!element) {
    return;
  }
  element.model = model;
  model.twaverElement = element;
  if (isFunction(element.setClient)) {
    element.setClient('model', model);
    element.setClient('id', model.id);
    element.setClient('topoinfo', model.topoinfo);
  } else {
    element.client = element.client || {};
    element.client.model = model;
  }
}

function applyPointToTwaver(element, model) {
  const style = model.style || {};
  if (isFunction(element.setName)) {
    element.setName(model.name || style.text || '');
  }
  if (isFunction(element.setLocation)) {
    element.setLocation(Number(style.x) || 0, Number(style.y) || 0);
  }
  if (isFunction(element.setSize)) {
    element.setSize(Number(style.width) || Number(style.r) * 2 || 30, Number(style.height) || Number(style.r) * 2 || 30);
  }
  if (style.image) {
    setElementImage(element, style.image);
  }
  if (isFunction(element.setMovable)) {
    element.setMovable(model.draggable !== false);
  }
  if (!style.image) {
    setElementStyle(element, 'body.type', 'vector');
    setElementStyle(element, 'vector.shape', model.mtype === 'cir' ? 'circle' : 'rectangle');
    setElementStyle(element, 'vector.fill', true);
    setElementStyle(element, 'vector.outline.width', style.lineWidth == null ? 1 : style.lineWidth);
    setElementStyle(element, 'vector.outline.color', style.stroke || style.borderColor || style.color || '#25c2a9');
  }
  setElementStyle(element, 'label.color', style.textFill || '#333');
  setElementStyle(element, 'label.position', normalizeLabelPosition(style.textPosition, 'bottom.bottom'));
  setElementStyle(element, 'label.yoffset', style.textYOffset == null ? 2 : style.textYOffset);
  setElementStyle(element, 'label.font', `${style.fontSize || 12}px ${style.fontFamily || 'sans-serif'}`);
  setElementStyle(element, 'vector.fill.color', style.color || style.fill || '#25c2a9');
  setElementStyle(element, 'z.level', model.zlevel);
  setElementTooltip(element, model);
}

function normalizeGroupPadding(value) {
  if (value === undefined || value === null) {
    return undefined;
  }
  if (Array.isArray(value)) {
    const values = value.map((item) => {
      const numeric = Number(item);
      return Number.isFinite(numeric) ? numeric : 0;
    });
    if (!values.length) {
      return undefined;
    }
    const top = values[0];
    const right = values.length > 1 ? values[1] : top;
    const bottom = values.length > 2 ? values[2] : top;
    const left = values.length > 3 ? values[3] : right;
    return { base: 0, top, right, bottom, left };
  }
  const numeric = Number(value);
  return Number.isFinite(numeric) ? { base: numeric, top: 0, right: 0, bottom: 0, left: 0 } : undefined;
}

function applyGroupToTwaver(element, model) {
  applyPointToTwaver(element, model);
  const style = model.style || {};
  setElementStyle(element, 'group.shape', style.groupShape || style.shape || 'rectangle');
  setElementStyle(element, 'group.fill', style.fill === undefined ? true : style.fill !== null);
  setElementStyle(element, 'group.fill.color', style.fill || style.color || 'rgba(255,255,255,0)');
  setElementStyle(element, 'group.outline.width', style.lineWidth == null ? 0 : style.lineWidth);
  setElementStyle(element, 'group.outline.color', style.stroke || style.borderColor || style.color || '#5B5B5B');
  const padding = normalizeGroupPadding(style.padding);
  if (padding) {
    setElementStyle(element, 'group.padding', padding.base);
    setElementStyle(element, 'group.padding.top', padding.top);
    setElementStyle(element, 'group.padding.right', padding.right);
    setElementStyle(element, 'group.padding.bottom', padding.bottom);
    setElementStyle(element, 'group.padding.left', padding.left);
  }
  if (style.image) {
    setElementStyle(element, 'group.expend.image', style.image);
    setElementStyle(element, 'group.expend.image.vector', false);
  }
}

function applyLinkToTwaver(element, model) {
  const style = model.style || {};
  const color = style.color || style.acolor || '#25c2a9';
  const lineWidth = style.lineWidth || 2;
  if (isFunction(element.setName)) {
    element.setName(model.name || style.text || '');
  }
  setElementStyle(element, 'link.color', color);
  setElementStyle(element, 'link.width', lineWidth);
  setElementStyle(element, 'link.type', style.linkType || (style.curveness ? 'arc' : 'parallel'));
  setElementStyle(element, 'link.bundle.enable', true);
  if (style.bundleId !== undefined) {
    setElementStyle(element, 'link.bundle.id', style.bundleId);
  }
  if (style.bundleGap !== undefined) {
    setElementStyle(element, 'link.bundle.gap', style.bundleGap);
  }
  if (style.bundleOffset !== undefined) {
    setElementStyle(element, 'link.bundle.offset', style.bundleOffset);
  }
  setElementStyle(element, 'label.color', style.textFill || '#333');
  setElementStyle(element, 'label.position', normalizeLabelPosition(style.textPosition, 'center'));
  setElementStyle(element, 'label.font', `${style.fontSize || 12}px ${style.fontFamily || 'sans-serif'}`);
  if (style.lineDash) {
    setElementStyle(element, 'link.pattern', style.lineDash);
  }
  const animationConfig = getLinkAnimationConfig(model);
  if (animationConfig) {
    applyLinkFlowToTwaver(element, model, animationConfig);
  } else {
    clearLinkFlowFromTwaver(element, model);
  }
  setElementTooltip(element, model);
}

function getPointUnionBounds(points) {
  let bounds = null;
  points.forEach((point) => {
    const rect = point && point.getInRect ? point.getInRect() : null;
    if (!rect) {
      return;
    }
    if (!bounds) {
      bounds = Object.assign({}, rect);
      return;
    }
    const minX = Math.min(bounds.x, rect.x);
    const minY = Math.min(bounds.y, rect.y);
    const maxX = Math.max(bounds.x + bounds.width, rect.x + rect.width);
    const maxY = Math.max(bounds.y + bounds.height, rect.y + rect.height);
    bounds = {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
    };
  });
  return bounds || { x: 0, y: 0, width: 0, height: 0 };
}

function createSingleSymbolView(model, symbol, index) {
  const view = new CompatElement(model, 'symbol', model.twaverElement);
  view.id = `${model.id}_symbol_${index}`;
  view.gtype = 'symbol';
  view.gdata = symbol;
  view.style = Object.assign({}, symbol);
  view.onclick = symbol && symbol.onclick;
  return view;
}

function createSymbolViews(model) {
  if (!Array.isArray(model.symbol)) {
    return;
  }
  model.symbol.forEach((symbol, index) => {
    const symbolView = createSingleSymbolView(model, symbol, index);
    model.viewgroup.add(symbolView);
    model.symbolView.set(symbolView.id, symbolView);
  });
}

function createLinkSignViews(link) {
  const signs = toArray(link.sign);
  signs.forEach((sign, index) => {
    const view = new CompatElement(link, 'label', link.twaverElement);
    view.id = `${link.id}_sign_${index}`;
    view.sign = sign;
    view.style = Object.assign({}, sign, { text: sign && sign.text });
    view.onclick = sign && sign.onclick;
    view.ondblclick = sign && sign.ondblclick;
    link.viewgroup.add(view);
  });
}

class UTopoStorage {
  constructor(topo) {
    this._topo = topo;
    this._view = topo._view;
    this._config = topo._config;
    this._allPoints = new Map();
    this._allPointIds = new Set();
    this._allLinks = new Map();
    this._pointLinkRelation = new Map();
    this._parentChildRelation = new Map();
    this._selectPoint = new Set();
    this._allNotModelElements = new Map();
  }

  addPoint(points) {
    toArray(points).forEach((point) => {
      if (!point || this._allPoints.has(point.id)) {
        return;
      }
      this._allPoints.set(point.id, point);
      this._allPointIds.add(point.id);
      if (point.pid) {
        toArray(point.pid).forEach((pid) => {
          if (!this._parentChildRelation.has(pid)) {
            this._parentChildRelation.set(pid, new Set());
          }
          this._parentChildRelation.get(pid).add(point.id);
        });
      }
      const element = point.initView(this);
      this._view.addTwaverElement(element);
      this.applyParentRelation(point);
      this.applyPendingChildRelations(point.id);
    });
    this._view.refresh();
  }

  applyParentRelation(point) {
    if (!point || !point.pid || !point.twaverElement) {
      return;
    }
    const parentIds = toArray(point.pid);
    const parentId = parentIds[parentIds.length - 1];
    const parent = this.getPoint(parentId);
    if (!parent || !parent.twaverElement) {
      return;
    }
    if (isFunction(point.twaverElement.setParent)) {
      point.twaverElement.setParent(parent.twaverElement);
    } else if (isFunction(parent.twaverElement.addChild)) {
      parent.twaverElement.addChild(point.twaverElement);
    } else {
      point.twaverElement.parent = parent.twaverElement;
    }
  }

  applyPendingChildRelations(parentId) {
    const childIds = this._parentChildRelation.get(parentId);
    if (!childIds) {
      return;
    }
    childIds.forEach((childId) => {
      const child = this.getPoint(childId);
      if (child) {
        this.applyParentRelation(child);
      }
    });
  }

  addLink(links) {
    toArray(links).forEach((link) => {
      if (!link || this._allLinks.has(link.id)) {
        return;
      }
      const fromPoint = this.getPoint(link.fromid);
      const toPoint = this.getPoint(link.toid);
      if (!fromPoint || !toPoint) {
        if (typeof console !== 'undefined' && console.warn) {
          console.warn(`Link ${link.id} skipped because endpoints were not found: ${link.fromid} -> ${link.toid}`);
        }
        return;
      }
      this._allLinks.set(link.id, link);
      this.addPointLinkRelation(link.fromid, link.id);
      this.addPointLinkRelation(link.toid, link.id);
      const element = link.initView(this);
      this._view.addTwaverElement(element);
    });
    this.refreshParallelLinkStyles();
    this._view.syncLinkFlowEnabled();
    this._view.refresh();
  }

  getLinkBundleKey(link) {
    const ids = [String(link.fromid), String(link.toid)].sort();
    return `${ids[0]}:${ids[1]}`;
  }

  getLinkBundleDirection(link) {
    const ids = [String(link.fromid), String(link.toid)].sort();
    return {
      key: `${ids[0]}:${ids[1]}`,
      from: ids[0],
      to: ids[1],
    };
  }

  getLinkBundleGap() {
    const config = this._config || {};
    const value = config.curvenessInterval == null ? config.curvenessInteval : config.curvenessInterval;
    const numeric = Number(value);
    return Number.isFinite(numeric) && numeric > 0 ? numeric : 18;
  }

  getParallelCurveOffset(index, count, gap) {
    const negativeCount = Math.ceil(count / 2);
    if (index < negativeCount) {
      return -(negativeCount - index) * gap;
    }
    return (index - negativeCount + 1) * gap;
  }

  refreshParallelLinkStyles() {
    const groupedLinks = new Map();
    this.getAllLinks().forEach((link) => {
      const key = this.getLinkBundleKey(link);
      if (!groupedLinks.has(key)) {
        groupedLinks.set(key, []);
      }
      groupedLinks.get(key).push(link);
    });
    groupedLinks.forEach((links, key) => {
      const gap = this.getLinkBundleGap();
      links.forEach((link, index) => {
        if (!link.twaverElement) {
          return;
        }
        const explicitType = link.style.linkType;
        const shouldCurve = links.length > 1 || link.style.curveness || explicitType === 'arc';
        setElementStyle(link.twaverElement, 'link.type', shouldCurve ? (explicitType || 'arc') : (explicitType || 'parallel'));
        setElementStyle(link.twaverElement, 'link.bundle.enable', false);
        setElementStyle(link.twaverElement, 'link.bundle.expanded', true);
        setElementStyle(link.twaverElement, 'link.bundle.independent', false);
        setElementStyle(link.twaverElement, 'link.bundle.id', link.style.bundleId || key);
        setElementStyle(link.twaverElement, 'link.bundle.gap', 0);
        setElementStyle(link.twaverElement, 'link.bundle.offset', 0);
        const direction = this.getLinkBundleDirection(link);
        const visualOffset = Number(link.style.curveness) || Number(link.style.curveOffset) || this.getParallelCurveOffset(index, links.length, gap);
        const sameDirection = String(link.fromid) === direction.from && String(link.toid) === direction.to;
        link._parallelCurve = {
          key,
          index,
          count: links.length,
          gap,
          visualOffset,
          offset: sameDirection ? visualOffset : -visualOffset,
        };
      });
    });
    this.bindParallelLinkPathFunction();
  }

  bindParallelLinkPathFunction() {
    const network = this._view && this._view._network;
    if (!network || !isFunction(network.setLinkPathFunction)) {
      return;
    }
    if (!this._parallelLinkPathFunction) {
      this._parallelLinkPathFunction = (linkUI, points) => this.createParallelLinkPath(linkUI, points);
    }
    network.setLinkPathFunction(this._parallelLinkPathFunction);
  }

  createParallelLinkPath(linkUI, points) {
    const element = linkUI && (linkUI._element || linkUI.element);
    const link = getModelFromElement(element);
    const curve = link && link._parallelCurve;
    if (!curve || curve.count <= 1 || !points || !isFunction(points.size) || points.size() < 2) {
      return points;
    }
    const start = points.get(0);
    const end = points.get(points.size() - 1);
    if (!start || !end) {
      return points;
    }
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.sqrt(dx * dx + dy * dy) || 1;
    const normalX = -dy / length;
    const normalY = dx / length;
    const control = {
      x: (start.x + end.x) / 2 + normalX * curve.offset,
      y: (start.y + end.y) / 2 + normalY * curve.offset,
    };
    return createTwaverList([start, createTwaverList([control, end])]);
  }

  addPointLinkRelation(pointId, linkId) {
    if (!this._pointLinkRelation.has(pointId)) {
      this._pointLinkRelation.set(pointId, new Set());
    }
    this._pointLinkRelation.get(pointId).add(linkId);
  }

  delPoint(ids) {
    toArray(ids).forEach((id) => {
      const point = this._allPoints.get(id);
      if (!point) {
        return;
      }
      this.getLinksOfPointById(id).forEach((link) => this.delLink(link.id));
      this._allPoints.delete(id);
      this._allPointIds.delete(id);
      this._view.removeTwaverElement(point.twaverElement);
    });
    this._view.refresh();
  }

  delLink(ids) {
    toArray(ids).forEach((id) => {
      const link = this._allLinks.get(id);
      if (!link) {
        return;
      }
      this._allLinks.delete(id);
      [link.fromid, link.toid].forEach((pointId) => {
        const relation = this._pointLinkRelation.get(pointId);
        if (relation) {
          relation.delete(id);
          if (relation.size === 0) {
            this._pointLinkRelation.delete(pointId);
          }
        }
      });
      this._view.removeTwaverElement(link.twaverElement);
    });
    this.refreshParallelLinkStyles();
    this._view.syncLinkFlowEnabled();
    this._view.refresh();
  }

  getPoint(pointId) {
    return this._allPoints.get(pointId) || null;
  }

  getPoints(pointIds) {
    return toArray(pointIds).map((id) => this.getPoint(id)).filter(Boolean);
  }

  getLink(linkId) {
    return this._allLinks.get(linkId) || null;
  }

  getAllPoints() {
    return Array.from(this._allPoints.values()).filter((point) => !(point instanceof Group));
  }

  getAllPointObjs() {
    return Array.from(this._allPoints.values());
  }

  getAllPointGroups() {
    return Array.from(this._allPoints.values()).filter((point) => point instanceof Group);
  }

  getAllLinks() {
    return Array.from(this._allLinks.values());
  }

  getAllObjects() {
    return this.getAllPointObjs().concat(this.getAllLinks());
  }

  getLinksOfPointById(id) {
    const relation = this._pointLinkRelation.get(id);
    if (!relation) {
      return [];
    }
    return Array.from(relation).map((linkId) => this.getLink(linkId)).filter(Boolean);
  }

  getLinksBetweenTwoPoint(fromid, toid) {
    const fromLinks = this._pointLinkRelation.get(fromid) || new Set();
    const toLinks = this._pointLinkRelation.get(toid) || new Set();
    return new Set(Array.from(fromLinks).filter((linkId) => toLinks.has(linkId)));
  }

  getSelectedPoints() {
    return Array.from(this._selectPoint).map((id) => this.getPoint(id)).filter(Boolean);
  }

  selectPoint(pointIds) {
    toArray(pointIds).forEach((id) => {
      const point = this.getPoint(id);
      if (point) {
        point.select(true);
      }
    });
  }

  clearSelectPoint(pointIds) {
    const ids = pointIds ? toArray(pointIds) : Array.from(this._selectPoint);
    ids.forEach((id) => {
      const point = this.getPoint(id);
      if (point) {
        point.select(false);
      }
    });
  }

  getIndependentDataByModel(model) {
    const relatedIds = new Set([model && model.id]);
    return this.getAllObjects().filter((item) => !relatedIds.has(item.id));
  }

  getIndependentDataByModelIds(ids) {
    const relatedIds = new Set(toArray(ids));
    return this.getAllObjects().filter((item) => !relatedIds.has(item.id));
  }

  getDependentDataByModelIds(ids) {
    const relatedIds = new Set(toArray(ids));
    return this.getAllObjects().filter((item) => relatedIds.has(item.id));
  }
}

class ContextMenuAdapter {
  constructor(menuConfig, view) {
    this.config = menuConfig;
    this._view = view;
    this.popupMenu = null;
    this.target = null;
    this.eventPosition = null;
    this.menuData = null;
    this._contextView = null;
    this._contextMenuListener = null;
    this._menuRequest = 0;
    this.init();
  }

  init() {
    const twaver = getTwaver();
    if (!twaver.controls || !twaver.controls.PopupMenu) {
      return;
    }
    this._contextView = this._view._network.getView();
    this.popupMenu = new twaver.controls.PopupMenu(this._contextView);
    this.popupMenu.onMenuShowing = () => false;
    this.popupMenu.onAction = (menuItem) => {
      const source = menuItem && menuItem.sourceMenu;
      if (!source) {
        return;
      }
      if (isFunction(source.handler)) {
        source.handler(this.target, this.eventPosition);
      } else if (this.menuData && isFunction(this.menuData.handler)) {
        this.menuData.handler(this.target, source.id, this.eventPosition);
      }
    };
    this._contextMenuListener = (e) => this.showByEvent(e);
    if (this._contextView && isFunction(this._contextView.addEventListener)) {
      this._contextView.addEventListener('contextmenu', this._contextMenuListener, false);
    }
  }

  async showByEvent(e) {
    if (e && isFunction(e.preventDefault)) {
      e.preventDefault();
    }
    const request = ++this._menuRequest;
    const canShow = await this.prepareMenu(e);
    if (request !== this._menuRequest) {
      return false;
    }
    if (!canShow) {
      this.hide();
      return false;
    }
    if (this.popupMenu && isFunction(this.popupMenu.show)) {
      this.popupMenu.show(e);
    }
    return true;
  }

  async prepareMenu(e) {
    const element = this._view._network.getElementAt ? this._view._network.getElementAt(e) : null;
    const target = element && element.model ? element.model : null;
    this.target = target;
    this.eventPosition = normalizeEventPosition(e);
    const menuData = await resolveMenuData(this.config, target);
    if (!menuData || !menuData.menu || menuData.menu.length === 0) {
      this.menuData = null;
      if (this.popupMenu) {
        this.popupMenu.setMenuItems([]);
      }
      return false;
    }
    this.menuData = menuData;
    this.popupMenu.setMenuItems(toPopupMenuItems(menuData.menu));
    return true;
  }

  hide() {
    if (this.popupMenu && isFunction(this.popupMenu.hide)) {
      this.popupMenu.hide();
    }
  }

  dispose() {
    if (this._contextView && this._contextMenuListener && isFunction(this._contextView.removeEventListener)) {
      this._contextView.removeEventListener('contextmenu', this._contextMenuListener, false);
    }
    this._contextView = null;
    this._contextMenuListener = null;
    if (this.popupMenu && isFunction(this.popupMenu.dispose)) {
      this.popupMenu.dispose();
    }
  }
}

function normalizeEventPosition(e = {}) {
  return {
    zrX: e.zrX || e.offsetX || e.x || 0,
    zrY: e.zrY || e.offsetY || e.y || 0,
    pageX: e.pageX || e.clientX || e.x || 0,
    pageY: e.pageY || e.clientY || e.y || 0,
  };
}

async function resolveMenuData(config, target) {
  if (!config) {
    return null;
  }
  if (isFunction(config)) {
    return config(target);
  }
  return config;
}

function toPopupMenuItems(menus) {
  return toArray(menus).map((menu) => {
    const item = {
      id: menu.id,
      label: menu.label,
      icon: menu.icon,
      visible: menu.visible,
      enabled: menu.enabled,
      selected: menu.selected,
      groupName: menu.groupName,
      separator: menu.separator,
      type: menu.type,
      sourceMenu: menu,
    };
    if (menu.childs || menu.items) {
      item.items = toPopupMenuItems(menu.childs || menu.items);
    }
    return item;
  });
}

class UTopoView {
  constructor(topo) {
    const twaver = getTwaver();
    this._topo = topo;
    this._config = topo._config;
    this._dom = this._config.dom;
    this._box = new twaver.ElementBox();
    this._network = new twaver.vector.Network(this._box);
    this._zrender = createZrenderFacade(this);
    this.globalScale = 1;
    this.minglobalScale = 0;
    this.focusFlag = this._config.focus !== false;
    this.roamFlag = this._config.roam !== false;
    this.draggableFlag = this._config.draggable !== false;
    this.allTimeFocus = this._config.allTimeFocus === true;
    this._width = 0;
    this._height = 0;
    this._focus = false;
    this._contextMenu = null;
    this._tooltip = null;
    this._syncingSelection = false;
    this.init();
  }

  init() {
    const networkView = this._network.getView && this._network.getView();
    if (networkView) {
      this._width = readSize(this._dom, 'width', readSize(networkView, 'width', 0));
      this._height = readSize(this._dom, 'height', readSize(networkView, 'height', 0));
      if (this._network.adjustBounds) {
        this._network.adjustBounds({ x: 0, y: 0, width: this._width, height: this._height });
      }
      if (networkView.style) {
        networkView.style.position = networkView.style.position || 'relative';
        networkView.style.width = `${this._width}px`;
        networkView.style.height = `${this._height}px`;
        networkView.style.outline = networkView.style.outline || 'none';
      }
      this.prepareInteractionView(networkView);
    }
    if (this._dom && networkView && isFunction(this._dom.appendChild)) {
      this._dom.appendChild(networkView);
      this.prepareInteractionView(networkView);
    }
    if (this._network.invalidateCanvasSize) {
      this._network.invalidateCanvasSize(0);
    }
    if (this._network.setDefaultInteractions) {
      this._network.setDefaultInteractions();
    }
    this.bindSelectionModel();
    if (this._network.setZoomDivVisible) {
      this._network.setZoomDivVisible(false);
    }
    if (this._network.setScrollBarVisible) {
      this._network.setScrollBarVisible(false);
    }
    if (this._network.setMovableFunction) {
      this._network.setMovableFunction((element) => {
        const model = element && element.model;
        return this.draggableFlag && (!model || model.draggable !== false);
      });
    }
    this.syncLinkFlowEnabled();
    if (this._config.tooltip && this._network.setToolTipEnabled) {
      this._network.setToolTipEnabled(true);
    }
    this.bindInteractionEvents();
    this.addContextMenu(this._config.contextMenu);
  }

  syncLinkFlowEnabled() {
    if (!this._network || !isFunction(this._network.setLinkFlowEnabled)) {
      return;
    }
    const links = this._topo && this._topo._storage ? this._topo._storage.getAllLinks() : [];
    const hasFlowLink = links.some((link) => link && link.twaverElement && getElementStyle(link.twaverElement, 'link.flow') === true);
    this._network.setLinkFlowEnabled(hasFlowLink);
  }

  bindSelectionModel() {
    const selectionModel = getElementBoxSelectionModel(this);
    if (!selectionModel || !isFunction(selectionModel.addSelectionChangeListener)) {
      return;
    }
    this._selectionChangeHandler = this.handleSelectionChange.bind(this);
    selectionModel.addSelectionChangeListener(this._selectionChangeHandler, this);
  }

  bindInteractionEvents() {
    if (!this._network || !isFunction(this._network.addInteractionListener)) {
      return;
    }
    this._interactionHandler = this.handleInteractionEvent.bind(this);
    this._network.addInteractionListener(this._interactionHandler, this);
  }

  handleInteractionEvent(event = {}) {
    if (event.kind !== 'clickElement' && event.kind !== 'doubleClickElement') {
      return;
    }
    const model = getModelFromElement(event.element || event.data);
    if (!model || model.silent) {
      return;
    }
    const domEvent = event.event || event;
    const isDoubleClick = event.kind === 'doubleClickElement';
    const modelHandler = isDoubleClick ? model.ondblclick : model.onclick;
    if (isFunction(modelHandler)) {
      modelHandler.call(model, domEvent, model);
    }
    if (isDoubleClick) {
      if (isFunction(this._config.dblclick)) {
        this._config.dblclick.call(this._topo, model, domEvent);
      } else if (isFunction(this._config.ondblclick)) {
        this._config.ondblclick.call(this._topo, domEvent, model);
      }
    } else if (isFunction(this._config.click)) {
      this._config.click.call(this._topo, model, domEvent);
    } else if (isFunction(this._config.onclick)) {
      this._config.onclick.call(this._topo, domEvent, model);
    }
  }

  handleSelectionChange() {
    if (this._syncingSelection) {
      return;
    }
    const selectionModel = getElementBoxSelectionModel(this);
    if (!selectionModel) {
      return;
    }
    const isSelected = (element) => {
      if (!element) {
        return false;
      }
      return isFunction(selectionModel.contains) ? selectionModel.contains(element) : false;
    };
    this._syncingSelection = true;
    try {
      this._topo._storage.getAllPoints().forEach((point) => {
        const selected = isSelected(point.twaverElement);
        if (point.selected !== selected) {
          point.select(selected);
        } else {
          point.highlight(selected);
          syncRelatedLinkSelection(point);
        }
      });
    } finally {
      this._syncingSelection = false;
    }
  }

  prepareInteractionView(networkView) {
    if (!networkView) {
      return;
    }
    if (networkView.tabIndex == null || networkView.tabIndex < 0) {
      networkView.tabIndex = 0;
    }
    if (isFunction(networkView.setAttribute)) {
      networkView.setAttribute('tabindex', '0');
    }
    if (isFunction(networkView.focus)) {
      try {
        networkView.focus();
      } catch (error) {
        // Some embedded hosts disallow programmatic focus during construction.
      }
    }
  }

  addTwaverElement(element) {
    if (element && this._box && this._box.add) {
      this._box.add(element);
    }
  }

  removeTwaverElement(element) {
    if (element && this._box && this._box.remove) {
      this._box.remove(element);
    }
  }

  addContextMenu(menuConfig) {
    if (menuConfig) {
      this._config.contextMenu = menuConfig;
    }
    if (!this._config.contextMenu) {
      return;
    }
    if (this._contextMenu) {
      this._contextMenu.dispose();
    }
    this._contextMenu = new ContextMenuAdapter(this._config.contextMenu, this);
  }

  addTooltip(tooltipConfig) {
    this._config.tooltip = tooltipConfig;
    if (this._network.setToolTipEnabled) {
      this._network.setToolTipEnabled(!!tooltipConfig);
    }
  }

  addLegend() {}
  removeLegend() {}
  addOverview() {}
  removeOverview() {}
  showOverview() {}
  hideOverview() {}
  setOverviewConfig() {}
  notifyOverviewDataChange() {}

  refresh() {
    if (this._network.invalidateElementUIs) {
      this._network.invalidateElementUIs();
    }
    if (this._network.validate) {
      this._network.validate();
    }
    if (this._network.validateCanvasSize) {
      this._network.validateCanvasSize();
    }
    if (this._network.validate) {
      this._network.validate();
    }
  }

  resize() {
    if (this._network.validateCanvasSize) {
      this._network.validateCanvasSize();
    }
  }

  dispose() {
    if (this._contextMenu) {
      this._contextMenu.dispose();
      this._contextMenu = null;
    }
    const selectionModel = getElementBoxSelectionModel(this);
    if (selectionModel && this._selectionChangeHandler && isFunction(selectionModel.removeSelectionChangeListener)) {
      selectionModel.removeSelectionChangeListener(this._selectionChangeHandler, this);
    }
    if (this._network && this._interactionHandler && isFunction(this._network.removeInteractionListener)) {
      this._network.removeInteractionListener(this._interactionHandler, this);
    }
    if (this._box && this._box.clear) {
      this._box.clear();
    }
    const networkView = this._network && this._network.getView && this._network.getView();
    if (networkView && networkView.parentNode && isFunction(networkView.parentNode.removeChild)) {
      networkView.parentNode.removeChild(networkView);
    }
  }

  getWidth() {
    return this._width || readSize(this._dom, 'width', this._network.getWidth ? this._network.getWidth() : 0);
  }

  getHeight() {
    return this._height || readSize(this._dom, 'height', this._network.getHeight ? this._network.getHeight() : 0);
  }

  focus(ids) {
    const dependent = this._topo._storage.getDependentDataByModelIds(ids);
    const independent = this._topo._storage.getIndependentDataByModelIds(ids);
    dependent.forEach((model) => model.focus(true));
    independent.forEach((model) => model.focus(false));
    this._focus = true;
  }

  refocus() {
    this._focus = false;
    this._topo._storage.getAllObjects().forEach((model) => {
      model.focus(true);
      model.select(false);
    });
  }

  highlightLink(id, style) {
    if (this.allHighLightLink) {
      this.allHighLightLink.forEach((model) => model.restoreStyle());
    }
    if (!style) {
      return;
    }
    const links = this._topo._storage.getLinksOfPointById(id);
    links.forEach((link) => link.attrstyle(style));
    this.allHighLightLink = links;
  }

  toggleName(flag) {
    this._topo._storage.getAllPointObjs().forEach((point) => point.toggleName(flag));
  }

  toggleGroupView(flag) {
    this._topo._storage.getAllPointGroups().forEach((group) => group.toggleView(flag));
  }

  getScale() {
    const scale = this._network && isFunction(this._network.getZoom)
      ? this._network.getZoom()
      : this.globalScale;
    this.globalScale = Number(scale) || 1;
    return Math.abs(1 - this.globalScale) <= 0.05 ? 1 : this.globalScale;
  }

  scaleTo(scale) {
    const nextScale = Number(scale) || 1;
    this.globalScale = nextScale < this.minglobalScale ? this.minglobalScale : nextScale;
    if (this._network.setZoom) {
      this._network.setZoom(this.globalScale, false);
    } else {
      this._network.zoom = this.globalScale;
    }
  }

  scaleAdd(num) {
    this.scaleTo(this.globalScale + num);
  }

  autoScale() {
    const bounds = getPointUnionBounds(this._topo._storage.getAllPointObjs());
    if (bounds.width <= 0 || bounds.height <= 0) {
      return;
    }
    const width = this.getWidth();
    const height = this.getHeight();
    const padding = Number(this._config.autoAdaptPadding == null ? 40 : this._config.autoAdaptPadding);
    const usableWidth = Math.max(width - padding * 2, 1);
    const usableHeight = Math.max(height - padding * 2, 1);
    const scale = Math.min(1, usableWidth / bounds.width, usableHeight / bounds.height);
    this.scaleTo(Number.isFinite(scale) && scale > 0 ? scale : 1);
    if (this._network.setViewRect) {
      const viewX = bounds.x * this.globalScale - (width - bounds.width * this.globalScale) / 2;
      const viewY = bounds.y * this.globalScale - (height - bounds.height * this.globalScale) / 2;
      this._network.setViewRect(viewX, viewY, width, height);
    } else if (this._network.centerByLogicalPoint) {
      this._network.centerByLogicalPoint(
        (bounds.x + bounds.width / 2) * this.globalScale,
        (bounds.y + bounds.height / 2) * this.globalScale,
        false,
      );
    }
  }

  autoAdapt() {
    this.autoScale();
  }

  getAllPosition() {
    const width = this.getWidth() || 1;
    const height = this.getHeight() || 1;
    const scale = this.getScale();
    const viewRect = this._network && this._network.getViewRect
      ? this._network.getViewRect()
      : { x: 0, y: 0 };
    return this._topo._storage.getAllPoints().map((point) => {
      const location = getElementLocation(point.twaverElement);
      return {
        id: point.id,
        x: ((location.x * scale - (viewRect.x || 0)) / width).toFixed(4),
        y: ((location.y * scale - (viewRect.y || 0)) / height).toFixed(4),
      };
    });
  }

  applyPos(posArr) {
    toArray(posArr).forEach((pos) => {
      const point = this._topo._storage.getPoint(pos.id);
      if (point) {
        point.moveTo(pos.x, pos.y);
      }
    });
  }
}

function createZrenderFacade(view) {
  return {
    painter: {
      getRenderedCanvas() {
        if (view._network.toCanvas) {
          return view._network.toCanvas(view.getWidth(), view.getHeight());
        }
        return null;
      },
    },
    refresh() {
      view.refresh();
    },
    dispose() {
      view.dispose();
    },
    getWidth() {
      return view.getWidth();
    },
    getHeight() {
      return view.getHeight();
    },
  };
}

class UTopoAnimation {
  constructor(topo) {
    this._topo = topo;
    this.animators = new Map();
  }

  addPath(config) {
    const id = `path-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const links = this.resolvePathLinks(config || {});
    const stepping = getPositiveNumber(config && config.stepping, 6);
    const snapshots = links.map((link) => ({
      link,
      styles: snapshotElementStyles(link.twaverElement, LINK_FLOW_STYLE_KEYS),
    }));
    links.forEach((link) => {
      applyLinkFlowToTwaver(link.twaverElement, link, config || {}, { defaultStepping: stepping });
    });
    const view = this._topo && this._topo._view;
    if (view && isFunction(view.syncLinkFlowEnabled)) {
      view.syncLinkFlowEnabled();
    }
    if (view) {
      view.refresh();
    }
    const animator = {
      id,
      config,
      links,
      snapshots,
      stepping,
      frameId: null,
      timerId: null,
      stopped: false,
      stop: () => {
        animator.stopped = true;
        this.stopLoop(animator);
        snapshots.forEach((snapshot) => {
          restoreElementStyles(snapshot.link.twaverElement, snapshot.styles);
        });
        const currentView = this._topo && this._topo._view;
        if (currentView && isFunction(currentView.syncLinkFlowEnabled)) {
          currentView.syncLinkFlowEnabled();
        }
        if (currentView) {
          currentView.refresh();
        }
      },
    };
    this.animators.set(id, animator);
    return id;
  }

  startLoop(animator) {
    const step = () => {
      if (!this.animators.has(animator.id) || animator.stopped) {
        return;
      }
      this.tick(animator.id);
      if (typeof requestAnimationFrame === 'function') {
        animator.frameId = requestAnimationFrame(step);
      } else if (typeof setTimeout === 'function') {
        animator.timerId = setTimeout(step, 120);
      }
    };
    if (typeof requestAnimationFrame === 'function') {
      animator.frameId = requestAnimationFrame(step);
    } else if (typeof setTimeout === 'function') {
      animator.timerId = setTimeout(step, 120);
    }
  }

  stopLoop(animator) {
    if (animator.frameId != null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(animator.frameId);
    }
    if (animator.timerId != null && typeof clearTimeout === 'function') {
      clearTimeout(animator.timerId);
    }
    animator.frameId = null;
    animator.timerId = null;
  }

  tick(id) {
    const animator = this.animators.get(id);
    if (!animator || animator.stopped) {
      return;
    }
    const view = this._topo && this._topo._view;
    const network = view && view._network;
    animator.links.forEach((link) => {
      const offset = network && isFunction(network.getLinkFlowOffset)
        ? network.getLinkFlowOffset(link.twaverElement)
        : (Number(getElementStyle(link.twaverElement, 'link.flow.offset')) || 0) + animator.stepping;
      setElementStyle(link.twaverElement, 'link.flow.offset', offset);
    });
    if (view) {
      view.refresh();
    }
  }

  resolvePathLinks(config) {
    if (Array.isArray(config.links) && config.links.length > 0) {
      return config.links.map((id) => this._topo._storage.getLink(id)).filter(Boolean);
    }
    const points = Array.isArray(config.points) ? config.points : [];
    const links = [];
    for (let index = 0; index < points.length - 1; index += 1) {
      const linkIds = this._topo._storage.getLinksBetweenTwoPoint(points[index], points[index + 1]);
      const linkId = linkIds && linkIds.values ? linkIds.values().next().value : null;
      const link = linkId && this._topo._storage.getLink(linkId);
      if (link) {
        links.push(link);
      }
    }
    return links;
  }

  addEPath(config) {
    return this.addPath(config);
  }

  addPathChange(config) {
    return this.addPath(config);
  }

  delAnimator(id) {
    const animator = this.animators.get(id);
    if (animator && animator.stop) {
      animator.stop();
    }
    this.animators.delete(id);
    return id;
  }

  clear() {
    Array.from(this.animators.keys()).forEach((id) => {
      this.delAnimator(id);
    });
  }
}

class UTopo {
  constructor(id, opt = {}) {
    this.id = id;
    this.name = opt.name || null;
    this._config = Object.assign({
      roam: false,
      focus: true,
      draggable: true,
      animation: false,
    }, opt);
    this._view = new UTopoView(this);
    this._storage = new UTopoStorage(this);
    this._animation = new UTopoAnimation(this);
  }

  getId() {
    return this.id;
  }

  allEl() {}

  addPoint(points) {
    this._storage.addPoint(points);
  }

  addLink(links) {
    this._storage.addLink(links);
  }

  delPoint(ids) {
    this._storage.delPoint(ids);
  }

  delLink(ids) {
    this._storage.delLink(ids);
  }

  getAllPoints() {
    return this._storage.getAllPoints();
  }

  getAllLinks() {
    return this._storage.getAllLinks();
  }

  clear() {
    const selectionModel = getElementBoxSelectionModel(this._view);
    if (selectionModel && isFunction(selectionModel.clearSelection)) {
      selectionModel.clearSelection();
    }
    if (this._animation && isFunction(this._animation.clear)) {
      this._animation.clear();
    }
    if (this._view._box && this._view._box.clear) {
      this._view._box.clear();
    }
    this._storage = new UTopoStorage(this);
    this._view._focus = false;
    this._view.allHighLightLink = null;
    if (this._view._network && isFunction(this._view._network.setLinkFlowEnabled)) {
      this._view._network.setLinkFlowEnabled(false);
    }
    this._view.refresh();
  }

  dispose() {
    this.clear();
    this._view.dispose();
    delInstance(this.id);
  }

  addContextMenu(menuConfig) {
    this._view.addContextMenu(menuConfig);
  }

  addTooltip(tooltipConfig) {
    this._view.addTooltip(tooltipConfig);
  }

  addLegend(legendConfig) {
    this._view.addLegend(legendConfig);
  }

  removeLegend(name) {
    this._view.removeLegend(name);
  }

  addOverview(overviewConfig) {
    this._view.addOverview(overviewConfig);
  }

  removeOverview() {
    this._view.removeOverview();
  }

  showOverview() {
    this._view.showOverview();
  }

  hideOverview() {
    this._view.hideOverview();
  }

  setOverviewConfig(config) {
    this._view.setOverviewConfig(config);
  }

  resize() {
    this._view.resize();
  }

  getWidth() {
    return this._view.getWidth();
  }

  getHeight() {
    return this._view.getHeight();
  }

  refresh() {
    this._view.refresh();
  }

  selectPoint(id) {
    this._storage.selectPoint(id);
  }

  clearSelectPoint(id) {
    this._storage.clearSelectPoint(id);
  }

  focus(ids) {
    this._view.focus(ids);
  }

  toggleName(flag) {
    this._view.toggleName(flag);
  }

  toggleGroupView(flag) {
    this._view.toggleGroupView(flag);
  }

  getScale() {
    return this._view.getScale();
  }

  scaleAdd(num) {
    this._view.scaleAdd(num);
  }

  scaleTo(scale) {
    this._view.scaleTo(scale);
  }

  autoScale() {
    this._view.autoScale();
  }

  getAllPosition() {
    return this._view.getAllPosition();
  }

  applyPos(posArr) {
    this._view.applyPos(posArr);
  }

  forceDirect() {}
  forceDirectFixed() {}
  autoCircleRank() {}
  autoEllipticRank() {}
  autoVpnRank() {}

  autoAdapt() {
    this._view.autoAdapt();
  }

  addPathAnimation(config) {
    return this._animation.addPath(config);
  }

  addEPathAnimation(config) {
    return this._animation.addEPath(config);
  }

  addEPathChangeAnimation(config) {
    return this._animation.addPathChange(config);
  }

  delAnimator(id) {
    return this._animation.delAnimator(id);
  }

  toImage(filename) {
    const canvas = this._view._zrender.painter.getRenderedCanvas();
    if (canvas && canvas.toDataURL) {
      return canvas.toDataURL('image/png');
    }
    return filename || canvas;
  }

  toImage1(backgroundImg, settimeout) {
    return this.toImage(backgroundImg, settimeout);
  }

  toImage2(backgroundImg, settimeout) {
    return this.toImage(backgroundImg, settimeout);
  }

  toImage3() {
    return this.toImage();
  }

  highlightLink(pointId, style) {
    this._view.highlightLink(pointId, style);
  }

  debugInfo() {
    const networkView = this._view && this._view._network && this._view._network.getView && this._view._network.getView();
    const network = this._view && this._view._network;
    const canvases = networkView && networkView.getElementsByTagName ? networkView.getElementsByTagName('canvas') : [];
    const boxDatas = this._view && this._view._box && this._view._box.getDatas && this._view._box.getDatas();
    const pointRects = this.getAllPoints().map((point) => ({
      id: point.id,
      rect: point.twaverElement && point.twaverElement.getRect ? point.twaverElement.getRect() : undefined,
      visible: point.twaverElement && point.twaverElement.isVisible ? point.twaverElement.isVisible() : undefined,
      image: point.twaverElement && point.twaverElement.getImage ? point.twaverElement.getImage() : undefined,
      bodyType: point.twaverElement && point.twaverElement.getStyle ? point.twaverElement.getStyle('body.type') : undefined,
      fill: point.twaverElement && point.twaverElement.getStyle ? point.twaverElement.getStyle('vector.fill.color') : undefined,
      ui: network && network.getElementUI ? !!network.getElementUI(point.twaverElement) : undefined,
    }));
    const groupStyles = this._storage.getAllPointGroups().map((group) => ({
      id: group.id,
      image: group.twaverElement && group.twaverElement.getImage ? group.twaverElement.getImage() : undefined,
      backgroundImage: group.twaverElement && group.twaverElement.getStyle ? group.twaverElement.getStyle('group.expend.image') : undefined,
      backgroundImageVector: group.twaverElement && group.twaverElement.getStyle ? group.twaverElement.getStyle('group.expend.image.vector') : undefined,
      shape: group.twaverElement && group.twaverElement.getStyle ? group.twaverElement.getStyle('group.shape') : undefined,
      padding: group.twaverElement && group.twaverElement.getStyle ? group.twaverElement.getStyle('group.padding') : undefined,
    }));
    const linkStyles = this.getAllLinks().map((link) => ({
      id: link.id,
      fromid: link.fromid,
      toid: link.toid,
      type: link.twaverElement && link.twaverElement.getStyle ? link.twaverElement.getStyle('link.type') : undefined,
      bundleEnable: link.twaverElement && link.twaverElement.getStyle ? link.twaverElement.getStyle('link.bundle.enable') : undefined,
      bundleId: link.twaverElement && link.twaverElement.getStyle ? link.twaverElement.getStyle('link.bundle.id') : undefined,
      bundleGap: link.twaverElement && link.twaverElement.getStyle ? link.twaverElement.getStyle('link.bundle.gap') : undefined,
      bundleOffset: link.twaverElement && link.twaverElement.getStyle ? link.twaverElement.getStyle('link.bundle.offset') : undefined,
      curveOffset: link._parallelCurve && link._parallelCurve.visualOffset,
    }));
    return {
      id: this.id,
      points: this.getAllPoints().length,
      links: this.getAllLinks().length,
      width: this.getWidth(),
      height: this.getHeight(),
      boxSize: boxDatas && boxDatas.size ? boxDatas.size() : undefined,
      viewRect: network && network.getViewRect ? network.getViewRect() : undefined,
      unionBounds: network && network.getUnionBounds ? network.getUnionBounds() : undefined,
      pointRects,
      groupStyles,
      linkStyles,
      networkTag: networkView && networkView.tagName,
      networkOffsetWidth: networkView && networkView.offsetWidth,
      networkOffsetHeight: networkView && networkView.offsetHeight,
      networkStyleWidth: networkView && networkView.style && networkView.style.width,
      networkStyleHeight: networkView && networkView.style && networkView.style.height,
      canvasCount: canvases.length,
      canvas0Width: canvases[0] && canvases[0].width,
      canvas0Height: canvases[0] && canvases[0].height,
    };
  }
}

function init(opt) {
  const normalizedOpt = opt || {};
  const dom = normalizedOpt.dom || null;
  if (canTrackDom(dom) && instancesByDom) {
    const previousTopo = instancesByDom.get(dom);
    if (previousTopo && isFunction(previousTopo.dispose)) {
      previousTopo.dispose();
    }
  }
  const topo = new UTopo(createId(), normalizedOpt);
  instances[topo.id] = topo;
  if (canTrackDom(dom) && instancesByDom) {
    instancesByDom.set(dom, topo);
  }
  return topo;
}

function setOption(option = {}) {
  const opt = Object.assign({}, option.opt || {});
  if (typeof opt.dom === 'string' && typeof document !== 'undefined') {
    opt.dom = document.getElementById(opt.dom);
  }
  const topo = init(opt);
  const points = (((option.data || {}).points) || []).map((item) => new Point(item));
  const links = (((option.data || {}).links) || []).map((item) => new Link(item));
  topo.addPoint(points);
  topo.addLink(links);
  if (opt.autoAdapt !== false) {
    topo.autoAdapt();
  }
  return topo;
}

function dispose(topo) {
  if (topo) {
    topo.dispose();
    return;
  }
  Object.keys(instances).forEach((id) => {
    instances[id].dispose();
  });
}

function getInstance(id) {
  return instances[id];
}

function delInstance(id) {
  const topo = instances[id];
  const dom = getInstanceDom(topo);
  if (canTrackDom(dom) && instancesByDom && instancesByDom.get(dom) === topo) {
    instancesByDom.delete(dom);
  }
  delete instances[id];
}

const api = {
  version,
  init,
  setOption,
  dispose,
  getInstance,
  delInstance,
  Point,
  Link,
  Group,
};

const globalObject = getGlobalObject();
if (globalObject) {
  globalObject.logictopo = api;
  if (globalObject.window) {
    globalObject.window.logictopo = api;
  }
}

if (typeof module === 'object' && module.exports) {
  module.exports = api;
  module.exports.version = version;
  module.exports.init = init;
  module.exports.setOption = setOption;
  module.exports.dispose = dispose;
  module.exports.getInstance = getInstance;
  module.exports.delInstance = delInstance;
  module.exports.Point = Point;
  module.exports.Link = Link;
  module.exports.Group = Group;
}
