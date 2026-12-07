/* puzzles.js — the puzzle chain of Wren and the Tide-Lamp, as a small
   state machine. One story, four beats:
     dried fish  ->  feed Miso  ->  brass key  ->  map drawer
     ->  oil + flint  ->  light the beacon  ->  the ferry comes home.
   Every hotspot answers at once; nothing ever makes the player wait. */
(function () {
  'use strict';

  var D = window.TideLampDialogue;
  var Audio = window.TideLampAudio;

  /* Order matters: hotspotAt walks this list backwards, so a hotspot
     listed later wins where two overlap — the lantern hangs in front
     of the window, and the cat sits in front of the shelf. */
  var HOTSPOTS = [
    { id: 'window', label: 'The Rainy Window', x: 470, y: 118, w: 340, h: 250 },
    { id: 'shelf', label: 'The Tide-Chart Shelf', x: 52, y: 108, w: 330, h: 330 },
    { id: 'jar', label: 'Jar of Dried Fish', x: 170, y: 410, w: 110, h: 80 },
    { id: 'drawer', label: 'The Map Drawer', x: 690, y: 536, w: 180, h: 60 },
    { id: 'wren', label: 'Wren, Bookseller', x: 1020, y: 330, w: 150, h: 270 },
    { id: 'cat', label: 'Miso the Cat', x: 860, y: 420, w: 180, h: 90 },
    { id: 'lantern', label: 'The Beacon Lantern', x: 560, y: 46, w: 160, h: 170 }
  ];

  function freshState() {
    return {
      fishTaken: false,
      fishGiven: false,
      keyTaken: false,
      keyOnFloor: false,
      drawerOpen: false,
      drawerPanel: false,
      oilTaken: false,
      flintTaken: false,
      lanternOiled: false,
      lanternLit: false,
      won: false,
      items: [],
      selected: null,
      dialogue: D.line('intro'),
      moves: 0,
      startedAt: Date.now()
    };
  }

  function has(state, id) { return state.items.indexOf(id) !== -1; }

  function take(state, id) {
    if (!has(state, id)) state.items.push(id);
  }

  function remove(state, id) {
    var i = state.items.indexOf(id);
    if (i !== -1) state.items.splice(i, 1);
    if (state.selected === id) state.selected = null;
  }

  function say(state, id) { state.dialogue = D.line(id); }

  /* The one entry point for a hotspot click. `selected` is the item in
     hand, or null. Returns nothing; it mutates state and plays sounds. */
  function activate(state, hotspotId) {
    if (state.won) return;
    state.moves++;
    var sel = state.selected;

    if (hotspotId === 'jar') {
      if (!state.fishTaken) {
        state.fishTaken = true;
        take(state, 'fish');
        Audio.play('pickup');
        say(state, 'jarFirst');
      } else {
        say(state, 'jarEmpty');
        Audio.play('click');
      }
      return;
    }

    if (hotspotId === 'cat') {
      if (!state.fishGiven) {
        if (sel === 'fish') {
          state.fishGiven = true;
          state.keyOnFloor = true;
          remove(state, 'fish');
          Audio.play('purr');
          Audio.play('meow');
          say(state, 'catFed');
        } else {
          Audio.play('meow');
          say(state, 'catHungry');
        }
      } else {
        Audio.play('purr');
        say(state, 'catHappy');
      }
      return;
    }

    if (hotspotId === 'key') {
      if (state.keyOnFloor && !state.keyTaken) {
        state.keyTaken = true;
        take(state, 'key');
        Audio.play('keyClink');
        say(state, 'keyTaken');
      }
      return;
    }

    if (hotspotId === 'drawer') {
      if (!state.drawerOpen) {
        if (sel === 'key' || state.keyTaken) {
          state.drawerOpen = true;
          state.drawerPanel = true;
          if (sel === 'key') state.selected = null;
          Audio.play('drawerCreak');
          say(state, 'drawerOpen');
        } else {
          Audio.play('click');
          say(state, 'drawerLocked');
        }
      } else {
        state.drawerPanel = true;
        say(state, 'drawerOpen');
      }
      return;
    }

    if (hotspotId === 'lantern') {
      if (state.lanternLit) { say(state, 'lanternLit'); return; }
      var oil = has(state, 'oil');
      var flint = has(state, 'flint');
      if (oil && flint) {
        state.lanternOiled = true;
        state.lanternLit = true;
        state.won = true;
        state.selected = null;
        Audio.play('flintStrike');
        Audio.play('lampIgnite');
        setTimeout(function () { Audio.play('ferryHorn'); }, 500);
        setTimeout(function () { Audio.play('win'); }, 1600);
        say(state, 'win');
      } else if (oil && !flint) {
        Audio.play('click');
        say(state, 'lanternOilOnly');
      } else if (!oil && flint) {
        Audio.play('click');
        say(state, 'lanternFlintOnly');
      } else {
        Audio.play('click');
        say(state, 'lanternDry');
      }
      return;
    }

    if (hotspotId === 'shelf') { Audio.play('click'); say(state, 'shelf'); return; }
    if (hotspotId === 'window') { Audio.play('click'); say(state, 'window'); return; }
    if (hotspotId === 'wren') { Audio.play('click'); say(state, 'wrenSelf'); return; }
  }

  /* The drawer's open panel: take both treasures at once. */
  function takeDrawerItems(state) {
    if (!state.drawerOpen) return;
    state.drawerPanel = false;
    if (!state.oilTaken) { state.oilTaken = true; take(state, 'oil'); }
    if (!state.flintTaken) { state.flintTaken = true; take(state, 'flint'); }
    Audio.play('pickup');
    say(state, 'drawerOpen');
  }

  function hotspotAt(px, py) {
    for (var i = HOTSPOTS.length - 1; i >= 0; i--) {
      var h = HOTSPOTS[i];
      if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h;
    }
    return null;
  }

  /* The key lies on the floor once Miso bats it down; it is its own
     little hotspot, visible only while it waits there. */
  function keyHotspot(state) {
    if (!state.keyOnFloor || state.keyTaken) return null;
    return { id: 'key', label: 'Brass Key', x: 385, y: 560, w: 80, h: 36 };
  }

  function allHotspots(state) {
    var list = HOTSPOTS.slice();
    var k = keyHotspot(state);
    if (k) list.push(k);
    return list;
  }

  window.TideLampPuzzles = {
    HOTSPOTS: HOTSPOTS, freshState: freshState, activate: activate,
    takeDrawerItems: takeDrawerItems, hotspotAt: hotspotAt,
    keyHotspot: keyHotspot, allHotspots: allHotspots, has: has
  };
})();
