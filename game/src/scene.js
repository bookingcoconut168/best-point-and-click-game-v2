/* scene.js — the painted bookshop of Wren and the Tide-Lamp. Everything
   on screen is drawn by hand on one canvas: the rainy window, the
   shelves, the counter, Miso the cat, Wren herself, the lantern, and
   the dialogue box. No images, no network. */
(function () {
  'use strict';

  var W = 1280, H = 800;
  var Inv = window.TideLampInventory;
  var Pz = window.TideLampPuzzles;

  /* Deterministic pseudo-random, so the shelves paint the same every run. */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rng = mulberry32(20261207);
  var BOOK_COLORS = ['#a34a3a', '#3f6b4f', '#4a5d8a', '#8a6d3f', '#6b4a7a', '#b07a3f', '#40606a', '#7a3a4a', '#5d7a3f', '#94603a'];

  /* Book spines for the two shelf units, laid out once. */
  var shelfBooks = [];
  (function () {
    var r = mulberry32(77);
    var units = [
      { x: 48, y: 96, w: 280, rows: 4 },
      { x: 952, y: 96, w: 280, rows: 2 }
    ];
    units.forEach(function (u) {
      for (var row = 0; row < u.rows; row++) {
        var y = u.y + row * 92;
        var x = u.x + 6;
        while (x < u.x + u.w - 20) {
          var bw = 12 + r() * 14;
          var bh = 58 + r() * 14;
          shelfBooks.push({
            x: x, y: y + 78 - bh, w: bw, h: bh,
            color: BOOK_COLORS[Math.floor(r() * BOOK_COLORS.length)],
            tilt: r() < 0.12 ? (r() - 0.5) * 0.3 : 0,
            band: r() < 0.6
          });
          x += bw + 2;
        }
      }
    });
  })();

  /* Rain drops outside the window, seeded so the fall is steady. */
  var rain = [];
  (function () {
    var r = mulberry32(4242);
    for (var i = 0; i < 46; i++) {
      rain.push({ x: 520 + r() * 240, y: 130 + r() * 240, len: 10 + r() * 14, sp: 120 + r() * 120 });
    }
  })();

  /* Dust motes drifting in the lamplight. */
  var motes = [];
  (function () {
    var r = mulberry32(99);
    for (var i = 0; i < 26; i++) {
      motes.push({ x: 480 + r() * 320, y: 180 + r() * 300, r: 1 + r() * 2, ph: r() * Math.PI * 2 });
    }
  })();

  function roundRect(ctx, x, y, w, h, r) { Inv.roundRect(ctx, x, y, w, h, r); }

  function wrapText(ctx, text, maxW) {
    var words = text.split(' ');
    var lines = [];
    var cur = '';
    words.forEach(function (w) {
      var test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
      else cur = test;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  /* ---------------- the room ---------------- */

  function drawWall(ctx) {
    var g = ctx.createLinearGradient(0, 0, 0, 520);
    g.addColorStop(0, '#1c2547');
    g.addColorStop(0.7, '#232c52');
    g.addColorStop(1, '#2c3358');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 520);
    /* wooden wainscot */
    ctx.fillStyle = '#4a3421';
    ctx.fillRect(0, 470, W, 50);
    ctx.fillStyle = '#5d4229';
    ctx.fillRect(0, 470, W, 6);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (var x = 0; x < W; x += 90) {
      ctx.beginPath(); ctx.moveTo(x, 476); ctx.lineTo(x, 520); ctx.stroke();
    }
    /* floor */
    var fg = ctx.createLinearGradient(0, 520, 0, 600);
    fg.addColorStop(0, '#6b4a2c');
    fg.addColorStop(1, '#4a3220');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 520, W, 80);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    for (var i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(0, 532 + i * 14); ctx.lineTo(W, 532 + i * 14); ctx.stroke();
    }
    /* rug */
    ctx.fillStyle = '#6e2f2f';
    ctx.beginPath(); ctx.ellipse(640, 588, 260, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a4040';
    ctx.beginPath(); ctx.ellipse(640, 588, 210, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath(); ctx.ellipse(640, 588, 150, 7, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawWindow(ctx, state, t) {
    var cx = 640, cy = 252, r = 128;
    /* frame */
    ctx.fillStyle = '#3a2c18';
    ctx.beginPath(); ctx.arc(cx, cy, r + 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a2a';
    ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    /* night sea */
    var g = ctx.createLinearGradient(0, cy - r, 0, cy + r);
    g.addColorStop(0, '#0e1838');
    g.addColorStop(0.55, '#16233f');
    g.addColorStop(0.56, '#1d3247');
    g.addColorStop(1, '#0f2233');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    /* moon */
    ctx.fillStyle = '#f2e8c8';
    ctx.beginPath(); ctx.arc(cx + 62, cy - 62, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(242,232,200,0.25)';
    ctx.beginPath(); ctx.arc(cx + 62, cy - 62, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8cba0';
    ctx.beginPath(); ctx.arc(cx + 56, cy - 66, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 68, cy - 56, 3.5, 0, Math.PI * 2); ctx.fill();
    /* moon path on the water */
    ctx.fillStyle = 'rgba(242,232,200,0.28)';
    for (var i = 0; i < 6; i++) {
      var wy = cy + 18 + i * 14;
      var ww = 26 + i * 12;
      ctx.fillRect(cx + 62 - ww / 2 + Math.sin(t * 0.7 + i) * 4, wy, ww, 3);
    }
    /* the ferry: far away while the lamp is dark, close once it burns.
       Its lit windows are the brightest thing on the water, so the
       player can always find it. */
    var ferryScale = state.lanternLit ? 1.15 : 0.85;
    var fx = state.lanternLit ? cx - 90 : cx - 125;
    var fy = cy + 60;
    ctx.fillStyle = 'rgba(255, 215, 106, 0.18)';
    ctx.beginPath(); ctx.arc(fx, fy - 4, 26 * ferryScale, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0a0f1e';
    ctx.beginPath();
    ctx.moveTo(fx - 34 * ferryScale, fy);
    ctx.lineTo(fx + 34 * ferryScale, fy);
    ctx.lineTo(fx + 26 * ferryScale, fy + 10 * ferryScale);
    ctx.lineTo(fx - 26 * ferryScale, fy + 10 * ferryScale);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(fx - 16 * ferryScale, fy - 12 * ferryScale, 32 * ferryScale, 12 * ferryScale);
    ctx.fillStyle = '#ffd76a';
    for (var wnd = 0; wnd < 3; wnd++) {
      ctx.fillRect(fx - 12 * ferryScale + wnd * 10 * ferryScale, fy - 9 * ferryScale, 5 * ferryScale, 6 * ferryScale);
    }
    if (state.lanternLit) {
      /* golden beacon path on the water */
      ctx.fillStyle = 'rgba(255, 200, 90, 0.35)';
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy + r);
      ctx.lineTo(cx + 14, cy + r);
      ctx.lineTo(cx + 60, fy + 8);
      ctx.lineTo(cx - 60, fy + 8);
      ctx.closePath();
      ctx.fill();
    }
    /* rain streaks */
    ctx.strokeStyle = 'rgba(190, 205, 230, 0.5)';
    ctx.lineWidth = 1.5;
    rain.forEach(function (d) {
      var y = cy - r + ((d.y - (cy - r) + t * d.sp) % (r * 2));
      ctx.beginPath();
      ctx.moveTo(d.x, y);
      ctx.lineTo(d.x - 3, y + d.len);
      ctx.stroke();
    });
    /* window crossbars */
    ctx.strokeStyle = '#3a2c18';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
    ctx.restore();
    /* glass sheen */
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.ellipse(cx - 42, cy - 52, 52, 26, -0.5, 0, Math.PI * 2); ctx.fill();
  }

  function drawShelves(ctx) {
    var units = [
      { x: 48, y: 96, w: 280, rows: 4 },
      { x: 952, y: 96, w: 280, rows: 2 }
    ];
    units.forEach(function (u) {
      ctx.fillStyle = '#3a2a18';
      ctx.fillRect(u.x, u.y, u.w, u.rows * 92);
      ctx.fillStyle = '#4a3620';
      ctx.fillRect(u.x - 6, u.y - 6, u.w + 12, 8);
    });
    shelfBooks.forEach(function (b) {
      ctx.save();
      ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
      ctx.rotate(b.tilt);
      ctx.fillStyle = b.color;
      ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      if (b.band) {
        ctx.fillStyle = 'rgba(232, 221, 192, 0.75)';
        ctx.fillRect(-b.w / 2, -b.h / 2 + 10, b.w, 4);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(-b.w / 2, b.h / 2 - 4, b.w, 4);
      ctx.restore();
    });
    units.forEach(function (u) {
      ctx.fillStyle = '#5d4229';
      for (var row = 0; row < u.rows; row++) {
        ctx.fillRect(u.x, u.y + row * 92 + 78, u.w, 8);
      }
    });
    /* a stack of books lying flat on the left shelf */
    ctx.fillStyle = '#7a3a4a';
    ctx.fillRect(60, 388, 90, 12);
    ctx.fillStyle = '#3f6b4f';
    ctx.fillRect(64, 376, 82, 12);
  }

  function drawSideTable(ctx, state) {
    ctx.fillStyle = '#4a3620';
    ctx.fillRect(120, 478, 200, 12);
    ctx.fillRect(136, 490, 12, 30);
    ctx.fillRect(292, 490, 12, 30);
    /* the jar of dried fish */
    if (!state.fishTaken) {
      ctx.fillStyle = 'rgba(200, 215, 235, 0.55)';
      roundRect(ctx, 188, 428, 64, 50, 8);
      ctx.fill();
      ctx.strokeStyle = '#5a4a30';
      ctx.lineWidth = 2;
      roundRect(ctx, 188, 428, 64, 50, 8);
      ctx.stroke();
      ctx.fillStyle = '#d8b25e';
      for (var i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(206 + i * 14, 462, 7, 4, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#8a6a2a';
      ctx.fillRect(196, 420, 48, 10);
    } else {
      ctx.fillStyle = 'rgba(200, 215, 235, 0.3)';
      roundRect(ctx, 188, 428, 64, 50, 8);
      ctx.fill();
      ctx.strokeStyle = '#5a4a30';
      ctx.lineWidth = 2;
      roundRect(ctx, 188, 428, 64, 50, 8);
      ctx.stroke();
    }
  }

  function drawCounter(ctx, state, t) {
    /* counter top and front */
    ctx.fillStyle = '#5d4229';
    ctx.fillRect(330, 492, 620, 14);
    ctx.fillStyle = '#4a3620';
    ctx.fillRect(330, 506, 620, 94);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (var x = 350; x < 950; x += 70) {
      ctx.beginPath(); ctx.moveTo(x, 506); ctx.lineTo(x, 600); ctx.stroke();
    }
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(330, 506, 620, 5);
    /* the map drawer */
    ctx.fillStyle = state.drawerOpen ? '#3a2a18' : '#6b4a2c';
    ctx.fillRect(690, 540, 180, 50);
    ctx.strokeStyle = '#2e2114';
    ctx.lineWidth = 2;
    ctx.strokeRect(690, 540, 180, 50);
    if (state.drawerOpen) {
      ctx.fillStyle = '#2a1e12';
      ctx.fillRect(694, 544, 172, 42);
      if (!state.oilTaken) Inv.drawIcon(ctx, 'oil', 736, 566, 30);
      if (!state.flintTaken) Inv.drawIcon(ctx, 'flint', 812, 566, 30);
    } else {
      ctx.fillStyle = '#e8c96a';
      ctx.beginPath(); ctx.arc(780, 565, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a6a2a';
      ctx.stroke();
    }
    /* candle, flickering */
    var flick = Math.sin(t * 9) * 1.5 + Math.sin(t * 23) * 0.8;
    ctx.fillStyle = '#e8ddc0';
    ctx.fillRect(478, 462, 12, 30);
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(484, 452 + flick, 6, 11 + flick * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.ellipse(484, 455 + flick, 3, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 180, 80, 0.12)';
    ctx.beginPath(); ctx.arc(484, 455, 34 + flick, 0, Math.PI * 2); ctx.fill();
    /* a teacup, because every bookshop needs one */
    ctx.fillStyle = '#7a4a5a';
    ctx.fillRect(540, 474, 26, 18);
    ctx.strokeStyle = '#7a4a5a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(570, 483, 7, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  }

  function drawLantern(ctx, state, t) {
    var sway = Math.sin(t * 0.8) * 6;
    var cx = 640 + sway;
    /* chain */
    ctx.strokeStyle = '#2e2114';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(cx, 62); ctx.stroke();
    /* glow when lit */
    if (state.lanternLit) {
      var g = ctx.createRadialGradient(cx, 130, 10, cx, 130, 340);
      g.addColorStop(0, 'rgba(255, 205, 100, 0.5)');
      g.addColorStop(0.5, 'rgba(255, 180, 80, 0.16)');
      g.addColorStop(1, 'rgba(255, 180, 80, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, 600);
    }
    /* brass body */
    ctx.fillStyle = '#8a6a2a';
    ctx.beginPath();
    ctx.moveTo(cx - 34, 78);
    ctx.lineTo(cx + 34, 78);
    ctx.lineTo(cx + 44, 150);
    ctx.lineTo(cx - 44, 150);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a4414';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = state.lanternLit ? '#ffe9a8' : '#2a3348';
    ctx.beginPath();
    ctx.moveTo(cx - 26, 88);
    ctx.lineTo(cx + 26, 88);
    ctx.lineTo(cx + 34, 140);
    ctx.lineTo(cx - 34, 140);
    ctx.closePath();
    ctx.fill();
    if (state.lanternLit) {
      var fl = Math.sin(t * 11) * 2;
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.ellipse(cx, 118 + fl * 0.3, 8, 16 + fl, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c0';
      ctx.beginPath();
      ctx.ellipse(cx, 122, 4, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    /* cap and ring */
    ctx.fillStyle = '#5a4414';
    ctx.fillRect(cx - 20, 66, 40, 12);
    ctx.beginPath(); ctx.arc(cx, 62, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a2a';
    ctx.fillRect(cx - 44, 150, 88, 8);
    /* unlit: a thin wisp of cold air */
    if (!state.lanternLit) {
      ctx.strokeStyle = 'rgba(180, 195, 220, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 6, 84);
      ctx.quadraticCurveTo(cx - 12, 70, cx - 4, 58);
      ctx.stroke();
    }
  }

  function drawCat(ctx, state, t) {
    var x = 940, y = 492; /* on the counter, right side */
    var tailWave = Math.sin(t * 1.6) * 6;
    var awake = state.fishGiven;
    /* tail */
    ctx.strokeStyle = '#c97e2e';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 58, y - 6);
    ctx.quadraticCurveTo(x - 92, y - 26, x - 78, y - 52 + tailWave);
    ctx.stroke();
    ctx.strokeStyle = '#8a5a1e';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(x - 84, y - 30); ctx.lineTo(x - 80, y - 22); ctx.stroke();
    /* body, curled loaf */
    ctx.fillStyle = '#d88a2e';
    ctx.beginPath();
    ctx.ellipse(x, y - 18, 66, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    /* stripes */
    ctx.strokeStyle = '#a8641e';
    ctx.lineWidth = 4;
    for (var i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 18 - 6, y - 44);
      ctx.quadraticCurveTo(x + i * 18, y - 30, x + i * 18 + 4, y - 16);
      ctx.stroke();
    }
    /* head */
    ctx.fillStyle = '#d88a2e';
    ctx.beginPath(); ctx.arc(x + 52, y - 34, 24, 0, Math.PI * 2); ctx.fill();
    /* ears */
    ctx.beginPath(); ctx.moveTo(x + 34, y - 50); ctx.lineTo(x + 38, y - 68); ctx.lineTo(x + 48, y - 52); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 56, y - 54); ctx.lineTo(x + 64, y - 70); ctx.lineTo(x + 70, y - 50); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8a860';
    ctx.beginPath(); ctx.moveTo(x + 38, y - 52); ctx.lineTo(x + 40, y - 62); ctx.lineTo(x + 46, y - 53); ctx.closePath(); ctx.fill();
    /* eyes */
    if (awake) {
      ctx.fillStyle = '#2e5d3a';
      ctx.beginPath(); ctx.ellipse(x + 44, y - 36, 4, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 60, y - 36, 4, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#101010';
      ctx.beginPath(); ctx.ellipse(x + 44, y - 36, 1.6, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 60, y - 36, 1.6, 4, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = '#5a3410';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + 40, y - 36); ctx.quadraticCurveTo(x + 44, y - 32, x + 48, y - 36); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 56, y - 36); ctx.quadraticCurveTo(x + 60, y - 32, x + 64, y - 36); ctx.stroke();
    }
    /* nose and whiskers */
    ctx.fillStyle = '#b85a6a';
    ctx.beginPath(); ctx.moveTo(x + 68, y - 28); ctx.lineTo(x + 76, y - 28); ctx.lineTo(x + 72, y - 23); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(240, 220, 190, 0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 70, y - 26); ctx.lineTo(x + 92, y - 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 70, y - 24); ctx.lineTo(x + 92, y - 22); ctx.stroke();
    /* paws tucked */
    ctx.fillStyle = '#e8a860';
    ctx.beginPath(); ctx.ellipse(x - 30, y + 4, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 10, y + 6, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawWren(ctx, t) {
    var bob = Math.sin(t * 1.2) * 2;
    var x = 1090, base = 600;
    ctx.save();
    ctx.translate(0, bob);
    /* long teal coat */
    ctx.fillStyle = '#2e6b6b';
    ctx.beginPath();
    ctx.moveTo(x - 52, base);
    ctx.lineTo(x - 40, base - 190);
    ctx.quadraticCurveTo(x, base - 210, x + 40, base - 190);
    ctx.lineTo(x + 52, base);
    ctx.closePath();
    ctx.fill();
    /* apron */
    ctx.fillStyle = '#e8ddc0';
    ctx.beginPath();
    ctx.moveTo(x - 26, base - 150);
    ctx.lineTo(x + 26, base - 150);
    ctx.lineTo(x + 34, base - 6);
    ctx.lineTo(x - 34, base - 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b8a888';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - 26, base - 150); ctx.lineTo(x - 14, base - 196); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 26, base - 150); ctx.lineTo(x + 14, base - 196); ctx.stroke();
    /* arms */
    ctx.strokeStyle = '#2e6b6b';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 34, base - 176); ctx.lineTo(x - 62, base - 108); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 34, base - 176); ctx.lineTo(x + 58, base - 118); ctx.stroke();
    /* hands */
    ctx.fillStyle = '#e8b890';
    ctx.beginPath(); ctx.arc(x - 62, base - 104, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 58, base - 114, 8, 0, Math.PI * 2); ctx.fill();
    /* head */
    ctx.fillStyle = '#e8b890';
    ctx.beginPath(); ctx.arc(x, base - 232, 26, 0, Math.PI * 2); ctx.fill();
    /* hair, brown bun */
    ctx.fillStyle = '#4a2e1a';
    ctx.beginPath(); ctx.arc(x, base - 240, 27, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 2, base - 264, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x - 24, base - 232, 7, 20, 0.3, 0, Math.PI * 2); ctx.fill();
    /* red scarf */
    ctx.fillStyle = '#a83a3a';
    ctx.beginPath();
    ctx.moveTo(x - 28, base - 208);
    ctx.quadraticCurveTo(x, base - 194, x + 28, base - 208);
    ctx.lineTo(x + 22, base - 188);
    ctx.quadraticCurveTo(x, base - 178, x - 22, base - 188);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a2e2e';
    ctx.beginPath();
    ctx.moveTo(x + 8, base - 196);
    ctx.lineTo(x + 26, base - 150 + Math.sin(t * 1.2) * 3);
    ctx.lineTo(x + 14, base - 146);
    ctx.lineTo(x - 2, base - 192);
    ctx.closePath();
    ctx.fill();
    /* face */
    ctx.fillStyle = '#2a1e12';
    ctx.beginPath(); ctx.arc(x - 10, base - 234, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 10, base - 234, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a85a4a';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - 4, base - 222); ctx.quadraticCurveTo(x + 2, base - 219, x + 8, base - 222); ctx.stroke();
    /* blush */
    ctx.fillStyle = 'rgba(200, 90, 80, 0.4)';
    ctx.beginPath(); ctx.arc(x - 16, base - 226, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 16, base - 226, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawKeyOnFloor(ctx, state, t) {
    if (!state.keyOnFloor || state.keyTaken) return;
    var x = 425, y = 580;
    var glow = 0.5 + Math.sin(t * 3) * 0.3;
    ctx.fillStyle = 'rgba(255, 215, 106, ' + glow * 0.35 + ')';
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
    Inv.drawIcon(ctx, 'key', x, y, 44);
  }

  function drawGlints(ctx, state, t) {
    /* little pulsing stars over the things you can use */
    var marks = [];
    marks.push([640, 60]);
    if (!state.fishTaken) marks.push([220, 410]);
    marks.push([940, 420]);
    if (!state.drawerOpen) marks.push([780, 530]);
    if (state.keyOnFloor && !state.keyTaken) marks.push([425, 560]);
    marks.forEach(function (m, i) {
      var p = 0.55 + Math.sin(t * 2.4 + i * 1.7) * 0.35;
      ctx.save();
      ctx.translate(m[0], m[1]);
      ctx.fillStyle = 'rgba(255, 224, 130, ' + p + ')';
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.quadraticCurveTo(2, -2, 9, 0);
      ctx.quadraticCurveTo(2, 2, 0, 9);
      ctx.quadraticCurveTo(-2, 2, -9, 0);
      ctx.quadraticCurveTo(-2, -2, 0, -9);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawMotes(ctx, state, t) {
    if (!state.lanternLit) return;
    motes.forEach(function (m) {
      var a = 0.25 + Math.sin(t * 0.9 + m.ph) * 0.2;
      ctx.fillStyle = 'rgba(255, 220, 140, ' + Math.max(0.05, a) + ')';
      ctx.beginPath();
      ctx.arc(m.x + Math.sin(t * 0.4 + m.ph) * 8, m.y + Math.cos(t * 0.3 + m.ph) * 6, m.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawHover(ctx, state, ui) {
    if (!ui.hover) return;
    var h = ui.hover;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 215, 106, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -ui.time * 12;
    roundRect(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    /* tooltip */
    ctx.font = 'bold 15px Georgia, serif';
    var tw = ctx.measureText(h.label).width + 24;
    var tx = Math.min(Math.max(ui.mouse.x + 16, 8), W - tw - 8);
    var ty = Math.min(Math.max(ui.mouse.y - 34, 8), H - 40);
    ctx.fillStyle = 'rgba(12, 16, 38, 0.92)';
    roundRect(ctx, tx, ty, tw, 30, 8);
    ctx.fill();
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.label, tx + 12, ty + 16);
    ctx.restore();
  }

  /* ---------------- dialogue, panels, overlays ---------------- */

  function drawDialogueBox(ctx, state) {
    var x = 40, y = 592, w = W - 80, h = 86;
    ctx.save();
    ctx.fillStyle = 'rgba(14, 18, 42, 0.94)';
    roundRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = '#4a3f2a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(state.dialogue.speaker, x + 18, y + 10);
    ctx.fillStyle = '#e8ddc0';
    ctx.font = '17px Georgia, serif';
    var lines = wrapText(ctx, state.dialogue.text, w - 36);
    lines.slice(0, 2).forEach(function (ln, i) {
      ctx.fillText(ln, x + 18, y + 34 + i * 22);
    });
    ctx.restore();
  }

  var DRAWER_PANEL = { x: 440, y: 170, w: 400, h: 260 };
  var DRAWER_TAKE = { x: 540, y: 372, w: 200, h: 40 };

  function drawDrawerPanel(ctx, state) {
    if (!state.drawerPanel) return null;
    var p = DRAWER_PANEL;
    ctx.save();
    ctx.fillStyle = 'rgba(8, 10, 24, 0.55)';
    ctx.fillRect(0, 0, W, 600);
    ctx.fillStyle = '#f2e8d0';
    roundRect(ctx, p.x, p.y, p.w, p.h, 14);
    ctx.fill();
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#2a2118';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Inside the map drawer', p.x + p.w / 2, p.y + 26);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#5a4a30';
    ctx.fillText('Oil for the lamp, and a flint to wake it.', p.x + p.w / 2, p.y + 54);
    Inv.drawIcon(ctx, 'oil', p.x + 110, p.y + 118, 64);
    Inv.drawIcon(ctx, 'flint', p.x + 290, p.y + 118, 64);
    ctx.fillStyle = '#2a2118';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('Oil Can', p.x + 110, p.y + 166);
    ctx.fillText('Flint Striker', p.x + 290, p.y + 166);
    var b = DRAWER_TAKE;
    ctx.fillStyle = '#2e6b6b';
    roundRect(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.fill();
    ctx.fillStyle = '#f2e8d0';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('Take them both', b.x + b.w / 2, b.y + 20);
    ctx.restore();
    return { panel: p, take: b };
  }

  var WIN_PANEL = { x: 340, y: 170, w: 600, h: 270 };
  var WIN_RESTART = { x: 540, y: 380, w: 200, h: 42 };

  function drawWinOverlay(ctx, state, t) {
    if (!state.won) return null;
    ctx.save();
    var g = ctx.createRadialGradient(640, 130, 20, 640, 300, 560);
    g.addColorStop(0, 'rgba(255, 205, 100, 0.35)');
    g.addColorStop(1, 'rgba(10, 12, 28, 0.55)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 600);
    var p = WIN_PANEL;
    ctx.fillStyle = '#f2e8d0';
    roundRect(ctx, p.x, p.y, p.w, p.h, 16);
    ctx.fill();
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#2a2118';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The Beacon Burns Gold', p.x + p.w / 2, p.y + 52);
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = '#5a4a30';
    var lines = wrapText(ctx, 'The ferry answers the light and turns for Tide Street pier. Wren did it — no boat will miss the shore tonight.', p.w - 80);
    lines.forEach(function (ln, i) { ctx.fillText(ln, p.x + p.w / 2, p.y + 96 + i * 24); });
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = '#2e6b6b';
    ctx.fillText('Moves: ' + state.moves + '   ·   Miso approves.', p.x + p.w / 2, p.y + 176);
    var b = WIN_RESTART;
    ctx.fillStyle = '#2e6b6b';
    roundRect(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.fill();
    ctx.fillStyle = '#f2e8d0';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('Play again  (R)', b.x + b.w / 2, b.y + 21);
    ctx.restore();
    return { panel: p, restart: b };
  }

  function drawTitleBar(ctx, state) {
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(12, 16, 38, 0.7)';
    roundRect(ctx, 12, 10, 330, 34, 9);
    ctx.fill();
    ctx.fillStyle = '#e8ddc0';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Wren and the Tide-Lamp', 24, 28);
    ctx.fillStyle = 'rgba(12, 16, 38, 0.7)';
    var obj = state.lanternLit ? 'The beacon burns — the ferry is coming!' : 'Goal: light the beacon before the tide turns';
    ctx.font = '14px Georgia, serif';
    var ow = ctx.measureText(obj).width + 24;
    roundRect(ctx, W - ow - 12, 10, ow, 34, 9);
    ctx.fill();
    ctx.fillStyle = state.lanternLit ? '#ffd76a' : '#c9b98a';
    ctx.textAlign = 'right';
    ctx.fillText(obj, W - 24, 28);
    ctx.restore();
  }

  function drawScene(ctx, state, ui) {
    var t = ui.time;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0b1020';
    ctx.fillRect(0, 0, W, H);
    drawWall(ctx);
    drawWindow(ctx, state, t);
    drawShelves(ctx);
    drawSideTable(ctx, state);
    drawCounter(ctx, state, t);
    drawLantern(ctx, state, t);
    drawCat(ctx, state, t);
    drawWren(ctx, t);
    drawKeyOnFloor(ctx, state, t);
    drawGlints(ctx, state, t);
    drawMotes(ctx, state, t);
    drawHover(ctx, state, ui);
    drawDialogueBox(ctx, state);
    Inv.drawStrip(ctx, state.items, state.selected, ui.hoverSlot);
    var panel = drawDrawerPanel(ctx, state);
    var win = drawWinOverlay(ctx, state, t);
    drawTitleBar(ctx, state);
    return { drawerPanel: panel, winPanel: win };
  }

  window.TideLampScene = {
    drawScene: drawScene, W: W, H: H,
    DRAWER_PANEL: DRAWER_PANEL, DRAWER_TAKE: DRAWER_TAKE,
    WIN_PANEL: WIN_PANEL, WIN_RESTART: WIN_RESTART
  };
})();
