/* inventory.js — the satchel strip at the bottom of the screen: four
   slots, canvas-drawn icons, click to pick an item up in your hand. */
(function () {
  'use strict';

  var ITEMS = {
    fish: { name: 'Dried Fish', hint: 'Miso\u2019s favourite' },
    key: { name: 'Brass Key', hint: 'Fits the old map drawer' },
    oil: { name: 'Oil Can', hint: 'Lamp oil, for the beacon' },
    flint: { name: 'Flint Striker', hint: 'A spark, waiting to happen' }
  };

  var STRIP = { x: 340, y: 694, w: 600, h: 88, slots: 4, slot: 128, gap: 16 };

  function slotRect(i) {
    return {
      x: STRIP.x + 16 + i * (STRIP.slot + STRIP.gap),
      y: STRIP.y + 24,
      w: STRIP.slot,
      h: STRIP.h - 32
    };
  }

  function slotAt(px, py) {
    for (var i = 0; i < STRIP.slots; i++) {
      var r = slotRect(i);
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
    }
    return -1;
  }

  /* Each item's icon, drawn with canvas paths so the strip needs no images. */
  function drawIcon(ctx, id, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineWidth = Math.max(2, s * 0.06);
    if (id === 'fish') {
      ctx.fillStyle = '#d8b25e';
      ctx.strokeStyle = '#8a6a2a';
      ctx.beginPath();
      ctx.moveTo(-s * 0.5, 0);
      ctx.quadraticCurveTo(-s * 0.15, -s * 0.34, s * 0.28, -s * 0.1);
      ctx.quadraticCurveTo(s * 0.42, 0, s * 0.28, s * 0.1);
      ctx.quadraticCurveTo(-s * 0.15, s * 0.34, -s * 0.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.28, 0);
      ctx.lineTo(s * 0.52, -s * 0.28);
      ctx.lineTo(s * 0.52, s * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3a2c12';
      ctx.beginPath();
      ctx.arc(-s * 0.28, -s * 0.04, s * 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a6a2a';
      ctx.beginPath();
      ctx.moveTo(-s * 0.05, -s * 0.14);
      ctx.lineTo(-s * 0.05, s * 0.14);
      ctx.moveTo(s * 0.08, -s * 0.12);
      ctx.lineTo(s * 0.08, s * 0.12);
      ctx.stroke();
    } else if (id === 'key') {
      ctx.fillStyle = '#e8c96a';
      ctx.strokeStyle = '#8a6a2a';
      ctx.beginPath();
      ctx.arc(-s * 0.22, 0, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-s * 0.22, 0, s * 0.09, 0, Math.PI * 2);
      ctx.fillStyle = '#2a2118';
      ctx.fill();
      ctx.fillStyle = '#e8c96a';
      ctx.fillRect(-s * 0.06, -s * 0.05, s * 0.52, s * 0.1);
      ctx.fillRect(s * 0.3, s * 0.05, s * 0.07, s * 0.16);
      ctx.fillRect(s * 0.42, s * 0.05, s * 0.07, s * 0.12);
    } else if (id === 'oil') {
      ctx.fillStyle = '#7d9bb5';
      ctx.strokeStyle = '#33506a';
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, -s * 0.1);
      ctx.lineTo(-s * 0.3, s * 0.28);
      ctx.quadraticCurveTo(0, s * 0.42, s * 0.3, s * 0.28);
      ctx.lineTo(s * 0.3, -s * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.14, -s * 0.1);
      ctx.lineTo(-s * 0.14, -s * 0.34);
      ctx.lineTo(s * 0.14, -s * 0.34);
      ctx.lineTo(s * 0.14, -s * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.14, -s * 0.22);
      ctx.quadraticCurveTo(s * 0.44, -s * 0.3, s * 0.5, -s * 0.05);
      ctx.lineTo(s * 0.4, -s * 0.02);
      ctx.quadraticCurveTo(s * 0.36, -s * 0.16, s * 0.14, -s * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e8ddc0';
      ctx.font = 'bold ' + Math.round(s * 0.24) + 'px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('OIL', 0, s * 0.12);
    } else if (id === 'flint') {
      ctx.fillStyle = '#5d5a55';
      ctx.strokeStyle = '#2e2c29';
      ctx.beginPath();
      ctx.moveTo(-s * 0.34, -s * 0.08);
      ctx.lineTo(-s * 0.05, -s * 0.32);
      ctx.lineTo(s * 0.34, -s * 0.18);
      ctx.lineTo(s * 0.22, s * 0.28);
      ctx.lineTo(-s * 0.18, s * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#d8d2c4';
      ctx.beginPath();
      ctx.moveTo(-s * 0.2, -s * 0.02);
      ctx.lineTo(s * 0.16, -s * 0.14);
      ctx.stroke();
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      ctx.moveTo(s * 0.42, -s * 0.34);
      ctx.quadraticCurveTo(s * 0.3, -s * 0.52, s * 0.42, -s * 0.62);
      ctx.quadraticCurveTo(s * 0.56, -s * 0.5, s * 0.5, -s * 0.3);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawStrip(ctx, items, selectedId, hoverSlot) {
    ctx.save();
    ctx.fillStyle = 'rgba(12, 16, 38, 0.92)';
    ctx.strokeStyle = '#4a3f2a';
    ctx.lineWidth = 2;
    roundRect(ctx, STRIP.x - 8, STRIP.y - 6, STRIP.w + 16, STRIP.h + 12, 12);
    ctx.fill();
    ctx.stroke();
    /* labels live INSIDE the strip box now, above the slots */
    ctx.fillStyle = '#c9b98a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('SATCHEL', STRIP.x + 8, STRIP.y + 8);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#8d86a8';
    ctx.textAlign = 'right';
    ctx.fillText('click an item, then click where to use it  ·  1–4 select  ·  R restart', STRIP.x + STRIP.w - 8, STRIP.y + 8);
    for (var i = 0; i < STRIP.slots; i++) {
      var r = slotRect(i);
      var id = items[i] || null;
      var isSel = id && id === selectedId;
      ctx.fillStyle = isSel ? '#3d3420' : 'rgba(255, 244, 214, 0.06)';
      ctx.strokeStyle = isSel ? '#ffd76a' : (hoverSlot === i ? '#c9b98a' : '#3a3350');
      ctx.lineWidth = isSel ? 3 : 1.5;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.stroke();
      if (id) {
        drawIcon(ctx, id, r.x + 30, r.y + r.h / 2, 34);
        ctx.fillStyle = '#e8ddc0';
        ctx.font = 'bold 13px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(ITEMS[id].name, r.x + 52, r.y + r.h / 2 - 9);
        ctx.fillStyle = '#9a94b5';
        ctx.font = '11px Georgia, serif';
        ctx.fillText(ITEMS[id].hint, r.x + 52, r.y + r.h / 2 + 11);
      } else {
        ctx.fillStyle = '#565270';
        ctx.font = 'italic 12px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('empty', r.x + r.w / 2, r.y + r.h / 2);
      }
    }
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  window.TideLampInventory = {
    ITEMS: ITEMS, STRIP: STRIP, slotRect: slotRect, slotAt: slotAt,
    drawStrip: drawStrip, drawIcon: drawIcon, roundRect: roundRect
  };
})();
