'use strict';
window.OG = window.OG || {};

window.addEventListener('DOMContentLoaded', function() {
  OG.State.load();
  OG.UI.syncSettings();
  OG.UI.openMenu();
});

window.addEventListener('resize', function() {
  if (OG.State.running) OG.Engine.layout();
  if (document.getElementById('screen-worldmap').classList.contains('active')) OG.WorldMap.resize();
});
