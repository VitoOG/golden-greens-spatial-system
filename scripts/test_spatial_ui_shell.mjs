import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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

assert.ok(widget.includes('id="module-nutrients"'), 'nutrition module missing');
assert.ok(widget.includes('id="module-lighting"'), 'lighting module missing');
assert.ok(widget.includes('id="module-climate"'), 'climate module missing');
assert.ok(widget.includes('data-open-module="nutrients"'), 'nutrition tab missing');
assert.ok(widget.includes('data-open-module="lighting"'), 'lighting tab missing');
assert.ok(widget.includes('data-open-module="climate"'), 'climate tab missing');
assert.ok(widget.includes('<title>Golden Greens — Interactive Engineering Modules</title>'), 'public widget title missing');

console.log('Spatial cockpit: RU/ES launchers, drawer layers and embedded engineering modules passed.');
