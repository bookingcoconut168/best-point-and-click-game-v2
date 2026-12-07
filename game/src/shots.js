/* shots.js — screenshot staging for Wren and the Tide-Lamp. A ?shot=
   query puts the game into a real state of its own state machine, so a
   screenshot is always a render of the game's own code:
     ?shot=cover   mid-game: oil + flint in the satchel, cat fed, drawer open
     ?shot=fish    the fish in hand, Miso eyeing the jar
     ?shot=drawer  the map drawer open, its treasures on show
     ?shot=finale  the beacon lit, the ferry turning home
   No shot parameter means a fresh game at the opening line. */
(function () {
  'use strict';

  var Pz = window.TideLampPuzzles;
  var D = window.TideLampDialogue;

  function applyShot(state, shot) {
    if (!shot) return state;
    if (shot === 'fish') {
      state.fishTaken = true;
      state.items = ['fish'];
      state.selected = 'fish';
      state.dialogue = D.line('catHungry');
    } else if (shot === 'drawer') {
      state.fishTaken = true;
      state.fishGiven = true;
      state.keyOnFloor = true;
      state.keyTaken = true;
      state.items = ['key'];
      state.drawerOpen = true;
      state.drawerPanel = true;
      state.dialogue = D.line('drawerOpen');
    } else if (shot === 'cover') {
      state.fishTaken = true;
      state.fishGiven = true;
      state.keyOnFloor = true;
      state.keyTaken = true;
      state.drawerOpen = true;
      state.oilTaken = true;
      state.flintTaken = true;
      state.items = ['oil', 'flint'];
      state.dialogue = D.line('drawerOpen');
    } else if (shot === 'finale') {
      state.fishTaken = true;
      state.fishGiven = true;
      state.keyOnFloor = true;
      state.keyTaken = true;
      state.drawerOpen = true;
      state.oilTaken = true;
      state.flintTaken = true;
      state.lanternOiled = true;
      state.lanternLit = true;
      state.won = true;
      state.moves = 9;
      state.items = ['oil', 'flint'];
      state.dialogue = D.line('win');
    }
    return state;
  }

  function shotFromUrl() {
    try {
      var q = new URLSearchParams(window.location.search);
      return q.get('shot');
    } catch (e) {
      return null;
    }
  }

  window.TideLampShots = { applyShot: applyShot, shotFromUrl: shotFromUrl };
})();
