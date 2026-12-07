/* audio.js — every sound in Wren and the Tide-Lamp is synthesized live
   with the Web Audio API. No sound files, no network, nothing to load. */
(function () {
  'use strict';

  var ctx = null;
  var muted = false;
  var master = null;

  function ensureCtx() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    var c = ensureCtx();
    if (!c) return;
    var t0 = c.currentTime;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.5, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(master);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol, lowpass) {
    if (muted) return;
    var c = ensureCtx();
    if (!c) return;
    var len = Math.floor(c.sampleRate * dur);
    var buf = c.createBuffer(1, len, c.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = c.createBufferSource();
    src.buffer = buf;
    var f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = lowpass || 1200;
    var g = c.createGain();
    g.gain.value = vol || 0.3;
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start();
  }

  var sounds = {
    click: function () { tone(660, 0.07, 'triangle', 0.35, 520); },
    pickup: function () { tone(520, 0.09, 'sine', 0.4, 780); tone(780, 0.12, 'sine', 0.3, 1040); },
    purr: function () {
      tone(82, 0.9, 'sawtooth', 0.16, 74);
      tone(164, 0.9, 'triangle', 0.12, 150);
    },
    keyClink: function () { tone(1560, 0.05, 'square', 0.14); tone(2090, 0.09, 'square', 0.1); },
    drawerCreak: function () { noiseBurst(0.5, 0.25, 500); tone(140, 0.45, 'sawtooth', 0.08, 90); },
    flintStrike: function () { noiseBurst(0.08, 0.5, 6000); tone(2400, 0.06, 'square', 0.08); },
    lampIgnite: function () {
      noiseBurst(0.4, 0.3, 900);
      tone(220, 0.8, 'sine', 0.25, 440);
      tone(330, 0.8, 'sine', 0.18, 660);
    },
    ferryHorn: function () {
      tone(196, 1.4, 'sawtooth', 0.2, 185);
      tone(294, 1.4, 'sawtooth', 0.12, 278);
      tone(98, 1.4, 'sine', 0.25, 92);
    },
    meow: function () { tone(620, 0.22, 'sine', 0.3, 880); tone(880, 0.18, 'sine', 0.2, 540); },
    win: function () {
      var notes = [523, 659, 784, 1046];
      for (var i = 0; i < notes.length; i++) {
        (function (n, d) { setTimeout(function () { tone(n, 0.35, 'triangle', 0.3); }, d); })(notes[i], i * 140);
      }
    }
  };

  function play(name) {
    if (sounds[name]) sounds[name]();
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  window.TideLampAudio = { play: play, toggleMute: toggleMute, ensureCtx: ensureCtx };
})();
