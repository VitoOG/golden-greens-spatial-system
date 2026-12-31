import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const root = readFileSync('index.html', 'utf8');
const spanish = readFileSync('es/index.html', 'utf8');
const main = readFileSync('src/main.js', 'utf8');
const shell = readFileSync('src/ui-shell.js', 'utf8');
const css = readFileSync('styles.css', 'utf8');
const widget = readFileSync('widgets/workbench.html', 'utf8');

const required = [
  'catalogPanel', 'inspectorPanel', 'panelScrim', 'catalogToggleButton',
  'settingsToggleButton', 'dashboardToggleButton', 'widgetsToggleButton',
  'widgetsOverlay', 'widgetsFrame', 'closeWidgetsButton', 'objectDetailsButton',
  'lengthInput', 'widthInput', 'heightInput', 'chambersInput', 'unitsInput',
  'levelsInput', 'unitWidthInput', 'ppfdInput', 'ppeInput', 'photoperiodInput',
  'achInput', 'floorAreaMetric', 'grossVolumeMetric', 'growAreaMetric',
  'ledPowerMetric', 'airflowMetric', 'energyMetric', 'knownLoadMetric',
  'objectInspector', 'sceneCanvas'
];

for (const [name, html] of [['root', root], ['es', spanish]]) {
  for (const id of required) {
    assert.ok(html.includes(`id="${id}"`), `${name}: missing ${id}`);
  }
  for (const tab of ['settings', 'dashboard', 'object']) {
    assert.ok(html.includes(`data-inspector-view="${tab}"`), `${name}: missing view ${tab}`);
    assert.ok(html.includes(`data-inspector-tab="${tab}"`), `${name}: missing tab ${tab}`);
  }
  assert.ok(html.includes('data-ui-panel="catalog"'), `${name}: catalog drawer missing`);
  assert.ok(html.includes('data-ui-panel="inspector"'), `${name}: inspector drawer missing`);
  assert.ok(!/id="widgetsToggleButton"[^>]*disabled/.test(html), `${name}: widgets launcher must be enabled`);
  assert.ok(html.includes('data-src="'), `${name}: widget iframe source missing`);
  assert.ok(html.includes('id="hudAreaMetric"') && html.includes('id="hudGrowMetric"'), `${name}: spatial HUD missing`);
}

assert.ok(main.includes("import './ui-shell.js';"), 'main.js UI shell import missing');
assert.ok(shell.includes('function openPanel('), 'idempotent openPanel missing');
assert.ok(shell.includes('function closePanel('), 'explicit closePanel missing');
assert.ok(shell.includes('scrim?.addEventListener'), 'backdrop close handler missing');
assert.ok(!shell.includes('activePanel === next ? null : next'), 'ambiguous panel toggle implementation remains');
assert.ok(css.includes('.workspace.cockpit-workspace{isolation:isolate}'), 'drawer stacking context missing');
assert.ok(css.includes('.panel-scrim{z-index:10}'), 'backdrop layer missing');
assert.ok(css.includes('.ui-drawer{z-index:20}'), 'drawer must be above backdrop');

for (const id of ['module-nutrients', 'module-lighting', 'module-climate']) {
  assert.ok(widget.includes(`id="${id}"`), `missing widget module ${id}`);
}
for (const id of ['nutrients', 'lighting', 'climate']) {
  assert.ok(widget.includes(`data-open-module="${id}"`), `missing widget tab ${id}`);
}
assert.ok(widget.includes('<title>Golden Greens — Interactive Engineering Modules</title>'), 'public widget title missing');

assert.ok(widget.includes('id="bbch-stage"'), 'manual BBCH observation selector missing');
assert.ok(widget.includes('id="bbch-stage-help"'), 'BBCH phenology guidance missing');
assert.ok(widget.includes('Неделя цикла не назначает BBCH автоматически'), 'week-to-BBCH inference warning missing');
assert.ok(widget.includes('Период программы'), 'nutrient table must distinguish program periods from phenological stages');
for (const period of ['A · 1–4 нед.', 'B · 5–8 нед.', 'C · 9–10 нед.', 'D · 11–12 нед.']) {
  assert.ok(widget.includes(period), `missing program period ${period}`);
}
for (const obsolete of ['Вегетация (1–4 нед)', 'Цветение (5–8 нед)', 'PK-окно (9–10 нед)', 'Промывка (11–12 нед)', 'Аквамикс', 'aquamix_ml', 'aquaMl']) {
  assert.ok(!widget.includes(obsolete), `obsolete public label or identifier remains: ${obsolete}`);
}
assert.ok(widget.includes('Комплекс микроэлементов'), 'micronutrient complex label missing');
assert.ok(widget.includes('micronutrient_complex_ml'), 'neutral micronutrient data key missing');
assert.ok(widget.includes('значение не является универсальной нормой'), 'micronutrient dose caveat missing');
assert.ok(widget.includes('function updateWeekNote(n)'), 'separate BBCH status display missing');
assert.ok(widget.includes('Фактический BBCH не указан.'), 'BBCH must not be inferred from calendar week');
const nutritionStart = widget.indexOf('<script data-module-script="module-nutrients">');
const nutritionEnd = widget.indexOf('</script>', nutritionStart);
const nutritionScript = nutritionStart >= 0 && nutritionEnd > nutritionStart
  ? widget.slice(nutritionStart, nutritionEnd)
  : '';
assert.ok(nutritionScript.includes("programPeriod: 'Период A'"), 'nutrition schedule period A label missing');
assert.ok(nutritionScript.includes("programPeriod: 'Период B'"), 'nutrition schedule period B label missing');
assert.ok(nutritionScript.includes("programPeriod: 'Период C'"), 'nutrition schedule period C label missing');
assert.ok(nutritionScript.includes("programPeriod: 'Период D'"), 'nutrition schedule period D label missing');

const lightingStart = widget.indexOf('<script data-module-script="module-lighting">');
const lightingEnd = widget.indexOf('</script>', lightingStart);
const lightingScript = lightingStart >= 0 && lightingEnd > lightingStart
  ? widget.slice(lightingStart, lightingEnd)
  : '';
assert.ok(lightingScript.includes('lightingProfile'), 'lighting calendar profile field missing');
assert.ok(!lightingScript.includes('phaseName'), 'legacy lighting phenology field remains');
for (const obsolete of ["'Вегетация'", "'Предцвет'", "'Цветение'", "'Финал'"]) {
  assert.ok(!lightingScript.includes(obsolete), `legacy lighting phase remains: ${obsolete}`);
}
assert.ok(widget.includes('id="week-profile-badge"'), 'lighting profile badge missing');
assert.ok(widget.includes('id="metric-profile"'), 'lighting profile metric missing');
assert.ok(nutritionScript.includes("programKey: 'flush'"), 'final nutrient program key missing');
assert.ok(!nutritionScript.includes('stageKey'), 'legacy phenotype-like schedule key remains');
assert.ok(!nutritionScript.includes('data.stage'), 'legacy phenotype-like schedule property remains');


class FakeClassList {
  constructor() { this.values = new Set(); }
  toggle(name, force) {
    const next = force === undefined ? !this.values.has(name) : Boolean(force);
    if (next) this.values.add(name);
    else this.values.delete(name);
    return next;
  }
  add(name) { this.values.add(name); }
  remove(name) { this.values.delete(name); }
  contains(name) { return this.values.has(name); }
}

class FakeElement {
  constructor(id, dataset = {}) {
    this.id = id;
    this.dataset = dataset;
    this.attrs = {};
    this.handlers = {};
    this.classList = new FakeClassList();
    this.hidden = false;
    this.inert = false;
    this.textContent = '';
  }
  addEventListener(type, callback) {
    (this.handlers[type] ||= []).push(callback);
  }
  setAttribute(name, value) { this.attrs[name] = String(value); }
  getAttribute(name) { return this.attrs[name] ?? null; }
  focus() { this.focused = true; }
  dispatch(type, extra = {}) {
    const event = { target: this, ...extra };
    for (const callback of this.handlers[type] || []) callback(event);
  }
}

const element = (id, dataset) => new FakeElement(id, dataset);
const catalogPanel = element('catalogPanel');
const inspectorPanel = element('inspectorPanel');
const scrim = element('panelScrim');
const productList = element('productList');
const widgetsButton = element('widgetsToggleButton');
const widgetsOverlay = element('widgetsOverlay');
const widgetsFrame = element('widgetsFrame');
const widgetsCloseButton = element('closeWidgetsButton');
widgetsOverlay.hidden = true;
widgetsFrame.dataset.src = './widgets/workbench.html';

const triggers = [
  element('catalogToggleButton', { uiOpenPanel: 'catalog' }),
  element('settingsToggleButton', { uiOpenPanel: 'inspector', uiTab: 'settings' }),
  element('dashboardToggleButton', { uiOpenPanel: 'inspector', uiTab: 'dashboard' }),
  element('objectDetailsButton', { uiOpenPanel: 'inspector', uiTab: 'object' })
];
const tabs = [
  element('settingsTab', { inspectorTab: 'settings' }),
  element('dashboardTab', { inspectorTab: 'dashboard' }),
  element('objectTab', { inspectorTab: 'object' })
];
const views = [
  element('settingsView', { inspectorView: 'settings' }),
  element('dashboardView', { inspectorView: 'dashboard' }),
  element('objectView', { inspectorView: 'object' })
];
const closeButtons = [element('catalogClose'), element('inspectorClose')];
const ids = new Map([
  ['catalogPanel', catalogPanel], ['inspectorPanel', inspectorPanel],
  ['panelScrim', scrim], ['productList', productList],
  ['widgetsToggleButton', widgetsButton], ['widgetsOverlay', widgetsOverlay],
  ['widgetsFrame', widgetsFrame], ['closeWidgetsButton', widgetsCloseButton]
]);
const documentHandlers = {};
const body = element('body');
const document = {
  body,
  getElementById: id => ids.get(id) || null,
  querySelectorAll(selector) {
    if (selector === '[data-ui-open-panel]') return triggers;
    if (selector === '[data-inspector-tab]') return tabs;
    if (selector === '[data-inspector-view]') return views;
    if (selector === '.panel-close') return closeButtons;
    return [];
  },
  querySelector(selector) {
    return selector === '[data-ui-open-panel]' ? triggers[0] : null;
  },
  addEventListener(type, callback) {
    (documentHandlers[type] ||= []).push(callback);
  }
};
const window = { addEventListener() {} };

runInNewContext(shell, { document, window });

triggers[1].dispatch('click');
assert.equal(inspectorPanel.inert, false, 'settings trigger should open inspector');
assert.equal(scrim.classList.contains('is-visible'), true, 'scrim should show with inspector');

tabs[1].dispatch('click');
assert.equal(inspectorPanel.inert, false, 'switching inspector tabs must not close the panel');
assert.equal(views[1].hidden, false, 'dashboard view should become visible');
assert.equal(views[0].hidden, true, 'settings view should become hidden');

triggers[1].dispatch('click');
assert.equal(inspectorPanel.inert, false, 'top-level tab trigger must keep an open inspector open');
assert.equal(views[0].hidden, false, 'settings view should become visible');

scrim.dispatch('click');
assert.equal(inspectorPanel.inert, true, 'backdrop should close inspector');
assert.equal(scrim.classList.contains('is-visible'), false, 'scrim should hide after close');

triggers[0].dispatch('click');
assert.equal(catalogPanel.inert, false, 'catalog trigger should open catalog');
productList.dispatch('click', { target: { closest: selector => selector === '.product-card' ? {} : null } });
assert.equal(catalogPanel.inert, true, 'selecting a product should close catalog');

widgetsButton.dispatch('click');
assert.equal(widgetsOverlay.hidden, false, 'widgets launcher should open dialog');
assert.equal(widgetsFrame.getAttribute('src'), './widgets/workbench.html', 'widget iframe should lazy-load on first open');
widgetsCloseButton.dispatch('click');
assert.equal(widgetsOverlay.hidden, true, 'widget close button should dismiss dialog');

widgetsButton.dispatch('click');
documentHandlers.keydown[0]({ key: 'Escape' });
assert.equal(widgetsOverlay.hidden, true, 'Escape should dismiss widget dialog');

triggers[3].dispatch('click');
documentHandlers.keydown[0]({ key: 'Escape' });
assert.equal(inspectorPanel.inert, true, 'Escape should dismiss the active drawer');

console.log('Spatial cockpit: RU/ES structure, layer ordering, drawer interactions and widgets passed.');
