import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const root=readFileSync('index.html','utf8');
const spanish=readFileSync('es/index.html','utf8');
const main=readFileSync('src/main.js','utf8');
const shell=readFileSync('src/ui-shell.js','utf8');
const required=['catalogPanel','inspectorPanel','panelScrim','catalogToggleButton','settingsToggleButton','dashboardToggleButton','widgetsToggleButton','objectDetailsButton','lengthInput','widthInput','heightInput','chambersInput','unitsInput','levelsInput','unitWidthInput','ppfdInput','ppeInput','photoperiodInput','achInput','floorAreaMetric','grossVolumeMetric','growAreaMetric','ledPowerMetric','airflowMetric','energyMetric','knownLoadMetric','objectInspector','sceneCanvas'];
for(const [name,html] of [['root',root],['es',spanish]]){
 for(const id of required)assert.ok(html.includes(`id="${id}"`),`${name}: missing ${id}`);
 for(const tab of ['settings','dashboard','object']){
  assert.ok(html.includes(`data-inspector-view="${tab}"`),`${name}: missing view ${tab}`);
  assert.ok(html.includes(`data-inspector-tab="${tab}"`),`${name}: missing tab ${tab}`);
 }
 assert.ok(html.includes('data-ui-panel="catalog"'),`${name}: catalog drawer missing`);
 assert.ok(html.includes('data-ui-panel="inspector"'),`${name}: inspector drawer missing`);
 assert.ok(/id="widgetsToggleButton"[^>]*disabled/.test(html),`${name}: widgets must remain disabled before sanitization`);
 assert.ok(html.includes('id="hudAreaMetric"')&&html.includes('id="hudGrowMetric"'),`${name}: spatial HUD missing`);
}
assert.ok(main.includes("import './ui-shell.js';"),'main.js UI shell import missing');
assert.ok(shell.includes("event.key==='Escape'"),'Escape close behavior missing');
assert.ok(shell.includes('data-ui-open-panel'),'panel trigger behavior missing');
console.log('Spatial cockpit shell: static checks passed (RU + ES).');
