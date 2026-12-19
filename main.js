'use strict';
window.PVZ = window.PVZ || {};

window.addEventListener('DOMContentLoaded', function() {
  PVZ.State.load();
  PVZ.State.syncUnlocks();
  PVZ.UI.syncSettingsUI();
  PVZ.UI.showMenu();
});

window.addEventListener('resize', function() {
  if (PVZ.State.running) PVZ.Engine.applyLayout();
  if (document.getElementById('worldMap').style.display !== 'none') PVZ.WorldMap.resize();
});
