/* dialogue.js — every spoken line in Wren and the Tide-Lamp, and what
   Miso the cat remembers about you. The cat's lines change once she has
   been fed: an NPC who remembers what you did. */
(function () {
  'use strict';

  var LINES = {
    intro: {
      speaker: 'Wren',
      text: 'The tide turns at dawn, and the ferry needs our beacon. The lamp is dry and dark — oil, and a spark, and Miso knows where the key is.'
    },
    jarFirst: {
      speaker: 'Wren',
      text: 'Dried fish, Miso\u2019s favourite. She would trade her ninth life for one.'
    },
    jarEmpty: {
      speaker: 'Wren',
      text: 'The jar is empty now. Miso licked it clean, then pretended she hadn\u2019t.'
    },
    catHungry: {
      speaker: 'Miso',
      text: 'Miso stares at you. Then at the jar. Then back at you. She remembers an empty bowl.'
    },
    catFed: {
      speaker: 'Miso',
      text: 'Miso eats, purrs, and — for you, only for you — bats the brass key off the shelf. She remembers who feeds her.'
    },
    catHappy: {
      speaker: 'Miso',
      text: 'Miso kneads the counter and purrs like a small engine. The key is yours now; she will not take it back.'
    },
    keyTaken: {
      speaker: 'Wren',
      text: 'The brass key, warm from Miso\u2019s paw. It fits the old map drawer, I\u2019d bet my best book on it.'
    },
    drawerLocked: {
      speaker: 'Wren',
      text: 'The map drawer is locked tight. The brass key would open it — if I had the brass key.'
    },
    drawerOpen: {
      speaker: 'Wren',
      text: 'The old drawer sighs open. Oil for the lamp, and a flint striker to wake it. Take them both.'
    },
    lanternDry: {
      speaker: 'Wren',
      text: 'The beacon lamp is dry and dark. It needs oil first — and then a spark.'
    },
    lanternOilOnly: {
      speaker: 'Wren',
      text: 'The wick drinks the oil. Now it only wants a spark.'
    },
    lanternFlintOnly: {
      speaker: 'Wren',
      text: 'A spark alone will not catch on a dry wick. The lamp needs oil first.'
    },
    lanternLit: {
      speaker: 'Wren',
      text: 'Light! The beacon burns gold over the water. Listen — the ferry is turning toward the pier.'
    },
    shelf: {
      speaker: 'Wren',
      text: 'Tide charts, sailor\u2019s almanacs, a novel about a lighthouse that fell in love with a storm. The key used to hang here — Miso knocked it down again.'
    },
    window: {
      speaker: 'Wren',
      text: 'Rain on the glass, black water beyond. Somewhere out there the ferry is waiting for a light to steer by.'
    },
    wrenSelf: {
      speaker: 'Wren',
      text: 'Me? I keep the books, the lamp, and one very opinionated cat. Tonight, in that order: lamp first.'
    },
    win: {
      speaker: 'The ferry',
      text: 'HORN! The ferry answers the beacon and turns for Tide Street pier. Wren did it — the light is lit, and no boat will miss the shore tonight.'
    },
    useWrong: {
      speaker: 'Wren',
      text: 'That won\u2019t work there. The story wants something else.'
    },
    fishEaten: {
      speaker: 'Miso',
      text: 'Mrrp! Gone in one bite. Miso considers you, briefly, a tolerable human.'
    }
  };

  function line(id) {
    return LINES[id] || LINES.useWrong;
  }

  window.TideLampDialogue = { line: line, LINES: LINES };
})();
