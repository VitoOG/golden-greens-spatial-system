const $ = (id) => document.getElementById(id);
const panels = {catalog:$('catalogPanel'),inspector:$('inspectorPanel')};
const scrim = $('panelScrim');
const triggers = [...document.querySelectorAll('[data-ui-open-panel]')];
const inspectorTabs = [...document.querySelectorAll('[data-inspector-tab]')];
const inspectorViews = [...document.querySelectorAll('[data-inspector-view]')];
let activePanel = null;
let activeInspectorTab = 'settings';

function setInspectorTab(tab) {
  const selected = ['settings','dashboard','object'].includes(tab) ? tab : 'settings';
  activeInspectorTab = selected;
  for (const button of inspectorTabs) {
    const active = button.dataset.inspectorTab === selected;
    button.classList.toggle('active',active);
    button.setAttribute('aria-selected',String(active));
  }
  for (const view of inspectorViews) view.hidden = view.dataset.inspectorView !== selected;
}
function setPanel(panelName) {
  const next = panelName && panels[panelName] ? panelName : null;
  activePanel = activePanel === next ? null : next;
  for (const [name,panel] of Object.entries(panels)) {
    const open = name === activePanel;
    panel.classList.toggle('is-open',open);
    panel.inert = !open;
    panel.setAttribute('aria-hidden',String(!open));
  }
  const hasPanel = activePanel !== null;
  scrim.classList.toggle('is-visible',hasPanel);
  scrim.setAttribute('aria-hidden',String(!hasPanel));
  document.body.classList.toggle('has-open-panel',hasPanel);
  for (const trigger of triggers) {
    const active = trigger.dataset.uiOpenPanel === activePanel &&
      (!trigger.dataset.uiTab || trigger.dataset.uiTab === activeInspectorTab);
    trigger.setAttribute('aria-expanded',String(active));
  }
}
function openInspector(tab='settings') {
  setInspectorTab(tab);
  if (activePanel === 'inspector') activePanel = null;
  setPanel('inspector');
}
for (const trigger of triggers) {
  trigger.addEventListener('click',() => {
    const name=trigger.dataset.uiOpenPanel;
    if(name==='inspector'){
      const tab=trigger.dataset.uiTab||'settings';
      if(activePanel==='inspector')setInspectorTab(tab);
      else openInspector(tab);
      return;
    }
    setPanel(name);
  });
}
for(const button of document.querySelectorAll('[data-ui-close-panel]'))button.addEventListener('click',()=>setPanel(null));
for(const tab of inspectorTabs)tab.addEventListener('click',()=>setInspectorTab(tab.dataset.inspectorTab));
$('productList')?.addEventListener('click',event=>{if(event.target.closest('.product-card'))setPanel(null);});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&activePanel){setPanel(null);document.querySelector('[data-ui-open-panel]')?.focus();}
});
const hudBindings=[['hudAreaMetric','floorAreaMetric'],['hudGrowMetric','growAreaMetric'],['hudLedMetric','ledPowerMetric'],['hudAirMetric','airflowMetric']];
function refreshSpatialHud(){
  for(const [targetId,sourceId] of hudBindings){const target=$(targetId),source=$(sourceId);if(target&&source)target.textContent=source.textContent;}
}
window.addEventListener('spatial:metrics-updated',refreshSpatialHud);
refreshSpatialHud();
setInspectorTab('settings');
setPanel(null);
