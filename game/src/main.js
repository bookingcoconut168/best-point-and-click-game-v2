/* main.js — boots Wren and the Tide-Lamp: the render loop, mouse and
   keyboard input, hotspot hover, and the win/restart flow. The whole
   game runs from these static files; it makes no network request. */
(function () {
  'use strict';

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var Pz = window.TideLampPuzzles;
  var Scene = window.TideLampScene;
  var Inv = window.TideLampInventory;
  var Audio = window.TideLampAudio;
  var Shots = window.TideLampShots;

  var state = Pz.freshState();
  state = Shots.applyShot(state, Shots.shotFromUrl());

  var ui = {
    time: 0,
    mouse: { x: -1, y: -1 },
    hover: null,
    hoverSlot: -1,
    focusIndex: -1
  };
  var panels = { drawerPanel: null, winPanel: null };

  function canvasPos(ev) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (canvas.width / r.width),
      y: (ev.clientY - r.top) * (canvas.height / r.height)
    };
  }

  function inRect(p, r) {
    return r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  }

  function hotspotAtPoint(p) {
    var k = Pz.keyHotspot(state);
    if (k && p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h) return k;
    return Pz.hotspotAt(p.x, p.y);
  }

  function refreshHover(p) {
    ui.mouse = p;
    ui.hover = hotspotAtPoint(p);
    ui.hoverSlot = Inv.slotAt(p.x, p.y);
    canvas.style.cursor = ui.hover || ui.hoverSlot >= 0 ? 'pointer' : 'default';
  }

  function restart() {
    state = Pz.freshState();
    ui.focusIndex = -1;
    Audio.play('click');
  }

  function clickAt(p) {
    Audio.ensureCtx();
    /* win overlay: only the Play again button answers */
    if (state.won && panels.winPanel) {
      if (inRect(p, panels.winPanel.restart)) { restart(); return; }
      return;
    }
    /* drawer panel: take the treasures, or close by clicking elsewhere */
    if (state.drawerPanel && panels.drawerPanel) {
      if (inRect(p, panels.drawerPanel.take)) {
        Pz.takeDrawerItems(state);
        return;
      }
      if (inRect(p, panels.drawerPanel.panel)) return;
      state.drawerPanel = false;
    }
    /* inventory strip first */
    var slot = Inv.slotAt(p.x, p.y);
    if (slot >= 0) {
      var id = state.items[slot];
      if (id) {
        state.selected = state.selected === id ? null : id;
        Audio.play('click');
      }
      return;
    }
    /* then the room */
    var h = hotspotAtPoint(p);
    if (h) {
      Pz.activate(state, h.id);
      return;
    }
    /* clicked empty room: put the item back down */
    state.selected = null;
  }

  canvas.addEventListener('mousemove', function (ev) { refreshHover(canvasPos(ev)); });
  canvas.addEventListener('click', function (ev) { clickAt(canvasPos(ev)); });
  canvas.addEventListener('mouseleave', function () {
    ui.hover = null;
    ui.hoverSlot = -1;
    ui.mouse = { x: -1, y: -1 };
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'r' || ev.key === 'R') { restart(); return; }
    if (ev.key === 'm' || ev.key === 'M') { Audio.toggleMute(); return; }
    if (ev.key === 'Escape') {
      if (state.drawerPanel) { state.drawerPanel = false; return; }
      state.selected = null;
      return;
    }
    if (ev.key >= '1' && ev.key <= '4') {
      var i = parseInt(ev.key, 10) - 1;
      var id = state.items[i];
      if (id) {
        state.selected = state.selected === id ? null : id;
        Audio.play('click');
      }
      return;
    }
    if (ev.key === 'Tab') {
      ev.preventDefault();
      var list = Pz.allHotspots(state);
      ui.focusIndex = (ui.focusIndex + 1) % list.length;
      ui.hover = list[ui.focusIndex];
      return;
    }
    if ((ev.key === 'Enter' || ev.key === ' ') && ui.hover) {
      ev.preventDefault();
      Pz.activate(state, ui.hover.id);
    }
  });

  var start = performance.now();
  function frame(now) {
    ui.time = (now - start) / 1000;
    panels = Scene.drawScene(ctx, state, ui);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* A tiny test hook for the maker's own play-tests: the game state,
     read-only except through the same functions a click would call. */
  window.__tidelamp = {
    state: function () { return state; },
    clickAt: clickAt,
    restart: restart
  };
})();
