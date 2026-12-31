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
  'inspectorToggleButton', 'widgetsToggleButton',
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
assert.ok(css.includes('.panel-scrim{z-index:10}'), 'catalogue backdrop layer missing');
assert.ok(css.includes('.ui-drawer{z-index:20}'), 'drawer must be above catalogue backdrop');
assert.ok(css.includes('max-height:min(58dvh,560px)'), 'mobile inspector must leave usable scene area visible');
assert.ok(css.includes('.drawer-grip'), 'mobile inspector drawer handle missing');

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
  element('inspectorToggleButton', { uiOpenPanel: 'inspector', uiToggle: 'true' }),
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
const windowHandlers = {};
const window = {
  addEventListener(type, callback) { (windowHandlers[type] ||= []).push(callback); },
  dispatch(type, detail = {}) {
    for (const callback of windowHandlers[type] || []) callback({ type, detail });
  }
};

runInNewContext(shell, { document, window });

triggers[1].dispatch('click');
assert.equal(inspectorPanel.inert, false, 'inspector launcher should open drawer');
assert.equal(triggers[1].getAttribute('aria-expanded'), 'true', 'inspector launcher should expose expanded state');
assert.equal(scrim.classList.contains('is-visible'), false, 'inspector must not activate the scene-blocking scrim');
assert.equal(scrim.getAttribute('aria-hidden'), 'true', 'inspector keeps backdrop hidden from interaction');

tabs[1].dispatch('click');
assert.equal(inspectorPanel.inert, false, 'switching inspector tabs must not close the panel');
assert.equal(views[1].hidden, false, 'dashboard view should become visible');
assert.equal(views[0].hidden, true, 'settings view should become hidden');

// Clicking a scene object while the drawer is open updates the object view without closing the drawer.
window.dispatch('spatial:object-selected', { id: 'GG-OBJECT-01' });
assert.equal(inspectorPanel.inert, false, 'scene object selection must leave inspector open');
assert.equal(views[2].hidden, false, 'scene object selection should show the object passport');
assert.equal(scrim.classList.contains('is-visible'), false, 'scene must remain clickable while inspector is open');

triggers[1].dispatch('click');
assert.equal(inspectorPanel.inert, true, 'inspector launcher should close an already open drawer');
assert.equal(triggers[1].getAttribute('aria-expanded'), 'false', 'inspector launcher should report collapsed state');

triggers[2].dispatch('click');
assert.equal(inspectorPanel.inert, false, 'object details action should open inspector');
assert.equal(views[2].hidden, false, 'object details action should open object tab');
assert.equal(scrim.classList.contains('is-visible'), false, 'object inspector must not block scene interaction');
documentHandlers.keydown[0]({ key: 'Escape' });
assert.equal(inspectorPanel.inert, true, 'Escape should dismiss inspector');
assert.equal(triggers[2].focused, true, 'Escape should restore focus to the invoking object-details action');

triggers[0].dispatch('click');
assert.equal(catalogPanel.inert, false, 'catalog trigger should open catalog');
assert.equal(scrim.classList.contains('is-visible'), false, 'catalogue must not block scene interaction');

// Selecting a model updates the scene but leaves the catalogue available for another selection.
productList.dispatch('click', { target: { closest: selector => selector === '.product-card' ? {} : null } });
assert.equal(catalogPanel.inert, false, 'selecting a product must keep catalogue drawer open');
assert.equal(scrim.classList.contains('is-visible'), false, 'scene remains interactive with catalogue open');

// The launcher is the explicit close action; model selection is not.
triggers[0].dispatch('click');
assert.equal(catalogPanel.inert, true, 'catalogue launcher should close the drawer');
assert.equal(triggers[0].getAttribute('aria-expanded'), 'false', 'catalogue launcher should report collapsed state');

widgetsButton.dispatch('click');
assert.equal(widgetsOverlay.hidden, false, 'widgets launcher should open dialog');
assert.equal(widgetsFrame.getAttribute('src'), './widgets/workbench.html', 'widget iframe should lazy-load on first open');
widgetsCloseButton.dispatch('click');
assert.equal(widgetsOverlay.hidden, true, 'widget close button should dismiss dialog');

widgetsButton.dispatch('click');
documentHandlers.keydown[0]({ key: 'Escape' });
assert.equal(widgetsOverlay.hidden, true, 'Escape should dismiss widget dialog');

triggers[1].dispatch('click');
documentHandlers.keydown[0]({ key: 'Escape' });
assert.equal(inspectorPanel.inert, true, 'Escape should dismiss the active drawer');

assert.ok(main.includes("state.pointer.button===0"), 'only primary click should select a scene object');
assert.ok(main.includes("spatial:object-selected"), 'scene selection event must reach the inspector');
assert.ok(shell.includes("const showScrim = false"), 'catalogue and inspector must both remain non-modal');
assert.ok(!shell.includes("product-card')) closePanel"), 'selecting a model must not auto-close the catalogue');
assert.ok(main.includes("button.addEventListener('click',()=>selectProduct(product.id))"), 'model cards must update the selected scene model');
assert.ok(main.includes("product.id===state.product.id?' selected':''"), 'the selected model must remain visibly marked in the catalogue');
assert.ok(!root.includes('id="settingsToggleButton"') && !root.includes('id="dashboardToggleButton"'), 'duplicate top-level inspector navigation must be removed');
assert.ok(!spanish.includes('id="settingsToggleButton"') && !spanish.includes('id="dashboardToggleButton"'), 'Spanish duplicate top-level inspector navigation must be removed');

console.log('Spatial cockpit: non-modal inspector, canvas object selection, drawer state, catalogue backdrop and widgets passed.');
