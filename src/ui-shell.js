const $ = (id) => document.getElementById(id);
const panels = {catalog: $('catalogPanel'), inspector: $('inspectorPanel')};
const scrim = $('panelScrim');
const triggers = [...document.querySelectorAll('[data-ui-open-panel]')];
const inspectorTabs = [...document.querySelectorAll('[data-inspector-tab]')];
const inspectorViews = [...document.querySelectorAll('[data-inspector-view]')];
const widgetsButton = $('widgetsToggleButton');
const widgetsOverlay = $('widgetsOverlay');
const widgetsFrame = $('widgetsFrame');
const widgetsCloseButton = $('closeWidgetsButton');

let activePanel = null;
let activeInspectorTab = 'settings';
let widgetsOpen = false;
let lastPanelTrigger = null;

function setInspectorTab(tab) {
  const selected = ['settings', 'dashboard', 'object'].includes(tab) ? tab : 'settings';
  activeInspectorTab = selected;

  for (const button of inspectorTabs) {
    const active = button.dataset.inspectorTab === selected;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
  }

  for (const view of inspectorViews) {
    view.hidden = view.dataset.inspectorView !== selected;
  }

  syncPanels();
}

function syncPanels() {
  for (const [name, panel] of Object.entries(panels)) {
    if (!panel) continue;
    const open = name === activePanel;
    panel.classList.toggle('is-open', open);
    panel.inert = !open;
    panel.setAttribute('aria-hidden', String(!open));
  }

  const hasPanel = activePanel !== null;
  const showScrim = activePanel === 'catalog';
  if (scrim) {
    scrim.classList.toggle('is-visible', showScrim);
    scrim.setAttribute('aria-hidden', String(!showScrim));
  }

  document.body.classList.toggle('has-open-panel', hasPanel);
  document.body.classList.toggle('has-open-inspector', activePanel === 'inspector');

  for (const trigger of triggers) {
    const active = trigger.dataset.uiOpenPanel === activePanel &&
      (!trigger.dataset.uiTab || trigger.dataset.uiTab === activeInspectorTab);
    trigger.setAttribute('aria-expanded', String(active));
  }
}

function closePanel(restoreFocus = true) {
  if (activePanel === null) return;
  activePanel = null;
  syncPanels();

  const trigger = lastPanelTrigger;
  lastPanelTrigger = null;
  if (restoreFocus) trigger?.focus();
}

function closeWidgets(restoreFocus = true) {
  if (!widgetsOpen) return;
  widgetsOpen = false;

  if (widgetsOverlay) {
    widgetsOverlay.hidden = true;
    widgetsOverlay.setAttribute('aria-hidden', 'true');
  }

  widgetsButton?.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('has-open-widgets');

  if (restoreFocus) widgetsButton?.focus();
}

function openWidgets() {
  if (!widgetsOverlay || !widgetsButton) return;

  closePanel(false);
  widgetsOpen = true;
  widgetsOverlay.hidden = false;
  widgetsOverlay.setAttribute('aria-hidden', 'false');
  widgetsButton.setAttribute('aria-expanded', 'true');
  document.body.classList.add('has-open-widgets');

  if (widgetsFrame && !widgetsFrame.getAttribute('src')) {
    widgetsFrame.setAttribute('src', widgetsFrame.dataset.src || './widgets/workbench.html');
  }

  widgetsCloseButton?.focus();
}

function openPanel(name, opener = null) {
  if (!panels[name]) return;
  closeWidgets(false);
  if (opener) lastPanelTrigger = opener;
  activePanel = name;
  syncPanels();
}

function togglePanel(name, opener = null) {
  if (activePanel === name) closePanel();
  else openPanel(name, opener);
}

function openInspector(tab = 'settings', opener = null) {
  setInspectorTab(tab);
  openPanel('inspector', opener);
}

for (const trigger of triggers) {
  trigger.addEventListener('click', () => {
    const name = trigger.dataset.uiOpenPanel;

    if (name === 'inspector') {
      const tab = trigger.dataset.uiTab || activeInspectorTab;
      if (activePanel === 'inspector' && trigger.dataset.uiToggle === 'true') {
        closePanel(false);
        trigger.focus();
      } else {
        openInspector(tab, trigger);
      }
      return;
    }

    togglePanel(name, trigger);
  });
}

scrim?.addEventListener('click', closePanel);

for (const button of document.querySelectorAll('.panel-close')) {
  button.addEventListener('click', closePanel);
}

for (const tab of inspectorTabs) {
  tab.addEventListener('click', () => setInspectorTab(tab.dataset.inspectorTab));
}

$('productList')?.addEventListener('click', event => {
  if (event.target.closest('.product-card')) closePanel();
});

widgetsButton?.addEventListener('click', () => {
  if (widgetsOpen) closeWidgets();
  else openWidgets();
});

widgetsCloseButton?.addEventListener('click', () => closeWidgets());

widgetsOverlay?.addEventListener('click', event => {
  if (event.target === widgetsOverlay) closeWidgets();
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;

  if (widgetsOpen) {
    closeWidgets();
    return;
  }

  if (activePanel) {
    closePanel();
  }
});

window.addEventListener('spatial:object-selected', () => {
  if (activePanel === 'inspector') setInspectorTab('object');
});

const hudBindings = [
  ['hudAreaMetric', 'floorAreaMetric'],
  ['hudGrowMetric', 'growAreaMetric'],
  ['hudLedMetric', 'ledPowerMetric'],
  ['hudAirMetric', 'airflowMetric']
];

function refreshSpatialHud() {
  for (const [targetId, sourceId] of hudBindings) {
    const target = $(targetId);
    const source = $(sourceId);
    if (target && source) target.textContent = source.textContent;
  }
}

window.addEventListener('spatial:metrics-updated', refreshSpatialHud);
refreshSpatialHud();
setInspectorTab('settings');
syncPanels();
