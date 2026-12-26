// Headless checks for Surfing Poverty (remaster, 2026-12-18; wave
// enhancement, 2026-12-20; fun-fix, 2026-12-25).
// Verifies: the embedded three.js is the official minified r160 build with a
// complete export surface; the game boots with zero errors; a fresh run
// starts directly in the paddle and reaches the first ride fast; Pete's
// beach intro — every line intact — plays after the first wipeout instead
// (wipeout -> save -> meet -> paddle out -> paddle) and still reaches a
// ride; the paddle-out runs the compressed 3.4s; SPACE during the
// paddle-out fast-forwards it; and the living wave (World
// D): the break point travels with the pocket, the foam field builds and
// the state stays finite over a long run, the wave freezes with the loop,
// and the carve carries momentum — slashes throw spray bursts, speed
// builds under a held carve and coasts out when released.
// Run: node test-headless.js [path-to-index.html]
const fs = require('fs');
const vm = require('vm');
const os = require('os');
const path = require('path');

const file = process.argv[2] || path.join(__dirname, 'index.html');
const html = fs.readFileSync(file, 'utf8');

let passed = 0, failed = 0;
function check(name, cond, extra) {
  if (cond) { passed++; console.log('  ok  ' + name); }
  else { failed++; console.log('  FAIL ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}

/* ---------------- DOM / GL stubs ---------------- */
function makeCtx2d(canvas) {
  const grad = { addColorStop() {} };
  const base = {
    canvas,
    measureText: () => ({ width: 42 }),
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, (w | 0) * (h | 0) * 4)), width: w, height: h }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(4, (w | 0) * (h | 0) * 4)), width: w, height: h }),
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    createPattern: () => ({}),
    getLineDash: () => [],
  };
  return new Proxy(base, {
    get(t, k) {
      if (k in t) return t[k];
      if (typeof k === 'string') { t[k] = function () {}; return t[k]; }
      return undefined;
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}
function makeGL(canvas) {
  const consts = {}; let nextConst = 1;
  const base = {
    canvas, drawingBufferWidth: 1280, drawingBufferHeight: 800,
    getParameter(p) {
      if (p === consts.VERSION) return 'WebGL 2.0 (headless stub)';
      if (p === consts.SHADING_LANGUAGE_VERSION) return 'WebGL GLSL ES 3.00 (headless stub)';
      return 4096;
    },
    getExtension() { return null; },
    getSupportedExtensions() { return []; },
    getContextAttributes() { return { alpha: true, antialias: true, depth: true, stencil: true }; },
    getProgramParameter(program, pname) {
      if (pname === consts.ACTIVE_UNIFORMS || pname === consts.ACTIVE_ATTRIBUTES) return 0;
      return true;
    },
    getShaderParameter() { return true; },
    getShaderInfoLog() { return ''; },
    getProgramInfoLog() { return ''; },
    getUniformLocation() { return {}; },
    getAttribLocation() { return 0; },
    getActiveUniform() { return { name: '', size: 1, type: 5126 }; },
    getActiveAttrib() { return { name: '', size: 1, type: 5126 }; },
    getError() { return 0; },
    checkFramebufferStatus() { return 36053; },
    getShaderPrecisionFormat() { return { rangeMin: 127, rangeMax: 127, precision: 23 }; },
    getVertexAttribOffset() { return 0; },
    isContextLost() { return false; },
  };
  return new Proxy(base, {
    get(t, k) {
      if (k in t) return t[k];
      if (typeof k !== 'string') return undefined;
      if (/^[A-Z][A-Z0-9_]*$/.test(k)) { if (!(k in consts)) consts[k] = nextConst++; return consts[k]; }
      t[k] = function () { return {}; };
      return t[k];
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}
class El {
  constructor(tag, world) {
    this.tagName = (tag || 'div').toUpperCase();
    this.id = ''; this.children = []; this.style = {}; this.dataset = {};
    this.classList = { add() {}, remove() {}, toggle() {}, contains: () => false };
    this._listeners = {}; this._world = world;
    this.width = 300; this.height = 150; this.clientWidth = 300; this.clientHeight = 150;
    this.textContent = ''; this.innerHTML = ''; this.value = '';
    this._ctx = null; this._gl = null;
  }
  getContext(type) {
    if (type && type.indexOf('webgl') >= 0) { if (!this._gl) this._gl = makeGL(this); return this._gl; }
    if (!this._ctx) this._ctx = makeCtx2d(this); return this._ctx;
  }
  addEventListener(t, fn) { (this._listeners[t] = this._listeners[t] || []).push(fn); }
  removeEventListener() {}
  appendChild(c) { this.children.push(c); return c; }
  removeChild(c) { return c; }
  insertBefore(c) { return c; }
  setAttribute() {} getAttribute() { return null; } removeAttribute() {}
  getBoundingClientRect() { return { x: 0, y: 0, top: 0, left: 0, right: this.width, bottom: this.height, width: this.width, height: this.height }; }
  querySelector() { return new El('div', this._world); }
  querySelectorAll() { return []; }
  getElementsByTagName() { return []; }
  focus() {} blur() {}
  dispatch(t, ev) { (this._listeners[t] || []).slice().forEach(fn => { try { fn(ev || { preventDefault() {}, target: this }); } catch (e) { this._world.recordError('listener:' + t, e); } }); }
  setPointerCapture() {} releasePointerCapture() {}
  play() { return Promise.resolve(); } pause() {} load() {}
  requestFullscreen() { return Promise.resolve(); }
}
class FakeAudioContext {
  constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 44100; this.destination = {}; }
  createOscillator() { return { type: '', frequency: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, start() {}, stop() {}, disconnect() {} }; }
  createGain() { return { gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} }, connect() {}, disconnect() {} }; }
  createBuffer(ch, len) { return { getChannelData: () => new Float32Array(len) }; }
  createBufferSource() { return { buffer: null, loop: false, connect() {}, start() {}, stop() {}, playbackRate: { value: 1 } }; }
  createBiquadFilter() { return { type: '', frequency: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, Q: { value: 0 }, connect() {}, disconnect() {} }; }
  createDynamicsCompressor() { return { threshold: { value: 0 }, ratio: { value: 0 }, connect() {}, disconnect() {} }; }
  createStereoPanner() { return { pan: { value: 0, setValueAtTime() {} }, connect() {}, disconnect() {} }; }
  resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } close() { return Promise.resolve(); }
  decodeAudioData() { return Promise.resolve({}); }
}

/* THREE.Clock reads the global performance.now() of the realm THREE was
   imported in (this one) — point it at the active world's virtual clock so
   frame timing in the tests is deterministic. */
let activeWorld = null;
try {
  Object.defineProperty(globalThis, 'performance', {
    value: { now: () => (activeWorld ? activeWorld.nowMs : 0) },
    configurable: true, writable: true,
  });
} catch (e) { /* if the global is locked, real time still lets the flow run */ }

function makeWorld(THREE, gameSrc) {
  const world = { errors: [], nowMs: 0, rafQueue: [], timers: [], timerSeq: 0, byId: {} };
  activeWorld = world;
  world.recordError = (where, e) => world.errors.push(where + ': ' + String(e && e.message || e).slice(0, 200) + (process.env.SP_DEBUG && e && e.stack ? '\n' + e.stack.split('\n').slice(0, 7).map(l => l.slice(0, 130)).join('\n') : ''));
  const docListeners = {}, winListeners = {};
  const documentStub = {
    getElementById(id) { if (!world.byId[id]) { world.byId[id] = new El('div', world); world.byId[id].id = id; } return world.byId[id]; },
    querySelector() { return new El('div', world); },
    querySelectorAll() { return []; },
    createElement(tag) { return new El(tag, world); },
    createElementNS(ns, tag) { return new El(tag, world); },
    addEventListener(t, fn) { (docListeners[t] = docListeners[t] || []).push(fn); },
    removeEventListener() {},
    body: new El('body', world), documentElement: new El('html', world), head: new El('head', world),
    hidden: false, visibilityState: 'visible', readyState: 'complete',
    getElementsByTagName() { return []; }, getElementsByClassName() { return []; },
  };
  const lsStore = {};
  const sandbox = {
    console: { log() {}, warn() {}, error() {}, info() {}, debug() {} },
    document: documentStub,
    localStorage: { getItem: k => (k in lsStore ? lsStore[k] : null), setItem: (k, v) => { lsStore[k] = String(v); }, removeItem: k => { delete lsStore[k]; }, clear() {} },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {}, clear() {} },
    navigator: { userAgent: 'Mozilla/5.0 (headless-test)', maxTouchPoints: 0, language: 'en-US', onLine: true, vibrate() {}, sendBeacon: () => true },
    location: { href: 'https://games.sensicode99.com/surfing-poverty/play.html', reload() {}, assign() {}, search: '', hash: '', pathname: '/surfing-poverty/play.html' },
    performance: { now: () => world.nowMs },
    requestAnimationFrame(fn) { world.rafQueue.push(fn); return world.rafQueue.length; },
    cancelAnimationFrame() {},
    setTimeout(fn, ms) { const id = ++world.timerSeq; world.timers.push({ id, fn, at: world.nowMs + (ms || 0), interval: 0 }); return id; },
    setInterval(fn, ms) { const id = ++world.timerSeq; world.timers.push({ id, fn, at: world.nowMs + (ms || 16), interval: ms || 16 }); return id; },
    clearTimeout(id) { world.timers = world.timers.filter(t => t.id !== id); },
    clearInterval(id) { world.timers = world.timers.filter(t => t.id !== id); },
    AudioContext: FakeAudioContext, webkitAudioContext: FakeAudioContext,
    Image: class { constructor() { this.width = 0; this.height = 0; } },
    Audio: class { play() { return Promise.resolve(); } pause() {} load() {} addEventListener() {} },
    fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({}), text: () => Promise.resolve(''), blob: () => Promise.resolve({}) }),
    XMLHttpRequest: class { open() {} send() {} setRequestHeader() {} addEventListener() {} },
    devicePixelRatio: 1, innerWidth: 1280, innerHeight: 800, outerWidth: 1280, outerHeight: 800,
    addEventListener(t, fn) { (winListeners[t] = winListeners[t] || []).push(fn); },
    removeEventListener() {},
    dispatchEvent() { return true; },
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
    // THREE was imported in this (main) realm; the game runs in a vm realm.
    // Share the typed-array constructors so THREE's instanceof checks on
    // game-created buffer data succeed across the realm boundary.
    Float32Array, Float64Array, Int8Array, Int16Array, Int32Array,
    Uint8Array, Uint16Array, Uint32Array, Uint8ClampedArray, ArrayBuffer, DataView,
    URL: { createObjectURL: () => 'blob:stub', revokeObjectURL() {} },
    Blob: Blob,
    Event: class { constructor(t, o) { this.type = t; Object.assign(this, o || {}); } },
    KeyboardEvent: class { constructor(t, o) { this.type = t; Object.assign(this, o || {}); } },
    alert() {}, confirm: () => true, prompt: () => '',
    __THREE: THREE,
  };
  sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;
  documentStub.defaultView = sandbox;
  const ctx = vm.createContext(sandbox);
  try { vm.runInContext(gameSrc, ctx, { filename: 'gameSrc.js' }); }
  catch (e) { world.recordError('load', e); }
  let api = null;
  try {
    api = vm.runInContext('({ get phase(){return phase;}, get phaseT(){return phaseT;}, get waveZ(){return waveZ;}, get meetStep(){return meetStep;}, startRun, advanceAction, skipIntro, isFirstWave })', ctx);
  } catch (e) { world.recordError('api', e); }
  world.api = api;
  world.ctx = ctx; // lets later sections read extra game bindings (wave-life checks)
  world.pump = (n) => {
    activeWorld = world;
    for (let i = 0; i < n; i++) {
      world.nowMs += 16.667;
      const due = world.timers.filter(t => t.at <= world.nowMs);
      world.timers = world.timers.filter(t => t.at > world.nowMs);
      due.forEach(t => { try { t.fn(); } catch (e) { world.recordError('timer', e); } if (t.interval) { t.at = world.nowMs + t.interval; world.timers.push(t); } });
      const q = world.rafQueue; world.rafQueue = [];
      q.forEach(fn => { try { fn(world.nowMs); } catch (e) { world.recordError('raf', e); } });
    }
  };
  world.click = (id) => { const el = documentStub.getElementById(id); el.dispatch('click', { preventDefault() {}, target: el }); };
  world.key = (code) => { (winListeners['keydown'] || []).slice().forEach(fn => { try { fn({ type: 'keydown', code, key: code, repeat: false, preventDefault() {}, target: documentStub.body }); } catch (e) { world.recordError('keydown', e); } }); };
  return world;
}

/* ---------------- run ---------------- */
(async () => {
  console.log('Surfing Poverty — headless remaster checks');
  const threeM = html.match(/<script type="text\/plain" id="threeSrc">([\s\S]*?)<\/script>/);
  const gameM = html.match(/<script type="text\/plain" id="gameSrc">([\s\S]*?)<\/script>/);
  check('threeSrc + gameSrc blocks present', !!(threeM && gameM));
  check('page is under 900 KB (was 1,430,166 bytes)', Buffer.byteLength(html, 'utf8') < 900000, Buffer.byteLength(html, 'utf8'));
  const tmp = path.join(os.tmpdir(), 'sp-three-under-test.mjs');
  fs.writeFileSync(tmp, threeM[1]);
  const THREE = await import(tmp);
  check('embedded three.js REVISION is 160', THREE.REVISION === '160', THREE.REVISION);
  check('embedded three.js export surface complete (416)', Object.keys(THREE).length === 416, Object.keys(THREE).length);
  const gameSrc = gameM[1];

  /* --- World A: fresh run starts in the water --- */
  console.log('World A — fresh run starts in the paddle');
  const A = makeWorld(THREE, gameSrc);
  check('boots with zero errors', A.errors.length === 0, A.errors[0]);
  check('__spReady set', A.api !== null);
  A.pump(30);
  check('idle phase before start', A.api.phase === 'idle', A.api.phase);
  A.click('startBtn');
  check('start drops straight into the paddle (no beach intro first)', A.api.phase === 'paddle', A.api.phase);
  check('first wave flagged as first wave', A.api.isFirstWave() === true);
  A.pump(3);
  // (the stub has no stylesheet: CSS hides #btnSkip by default, so "never
  // raised to flex" is the observable half of "hidden in the lineup")
  check('skip button never raised in the lineup', A.byId['btnSkip'].style.display !== 'flex', A.byId['btnSkip'].style.display);
  let framesToRide = -1;
  for (let f = 0; f < 1800 && framesToRide < 0; f++) {
    if (f % 6 === 0) A.api.advanceAction(); // paddle hard, ~10 taps/sec is unreal; this is ~10/sec at 60fps-> every 6 frames
    A.pump(1);
    if (A.api.phase === 'ride') framesToRide = f + 1;
  }
  check('first ride reached from the direct start', framesToRide > 0);
  check('first ride within 30s of starting', framesToRide > 0 && framesToRide / 60 < 30, framesToRide > 0 ? (framesToRide / 60).toFixed(1) + 's' : 'never');
  console.log('       (start -> first ride: ' + (framesToRide > 0 ? (framesToRide / 60).toFixed(1) + 's of paddling' : 'n/a') + ')');
  // ride for a while with carve input; total frames this world well past 600
  for (let f = 0; f < 400; f++) { if (f % 30 === 0) A.key('ArrowLeft'); if (f % 30 === 15) A.key('ArrowRight'); A.pump(1); }
  check('600+ frames incl. ride: zero errors', A.errors.length === 0, A.errors[0]);

  /* --- World B: the relocated story path ---
     start in the water -> first ride -> wipeout -> Pete's save -> the beach
     intro (all of it) -> paddle out -> paddle -> ride again */
  console.log('World B — story path (paddle -> wipeout -> meet -> paddleout -> paddle -> ride)');
  // drive a started world through its first wipeout and Pete's save into the meet
  const driveToMeet = (W) => {
    for (let f = 0; f < 1800 && W.api.phase !== 'ride'; f++) { if (f % 6 === 0) W.api.advanceAction(); W.pump(1); }
    if (W.api.phase !== 'ride') return false;
    for (let f = 0; f < 3600 && W.api.phase !== 'wipeout'; f++) W.pump(1); // no steering: the pocket leaves you
    if (W.api.phase !== 'wipeout') return false;
    for (let f = 0; f < 900 && W.api.phase !== 'meet'; f++) W.pump(1); // under, then the save, then the sand
    return W.api.phase === 'meet';
  };
  const B = makeWorld(THREE, gameSrc);
  B.pump(10);
  B.click('startBtn');
  B.pump(2);
  check('run starts in the water, not the meet', B.api.phase === 'paddle', B.api.phase);
  check('first wipeout leads Pete to introduce himself (meet reached)', driveToMeet(B));
  check('meet opens at step 0', B.api.meetStep === 0, B.api.meetStep);
  const bMeetAt = B.nowMs;
  B.pump(3);
  check('skip button visible during the relocated meet', B.byId['btnSkip'].style.display === 'flex', B.byId['btnSkip'].style.display);
  B.api.advanceAction(); B.pump(2);
  check('meet dialogue advances (step 1)', B.api.meetStep === 1, B.api.meetStep);
  B.api.advanceAction(); B.pump(2);
  check('meet dialogue advances (step 2)', B.api.meetStep === 2, B.api.meetStep);
  B.api.advanceAction();
  check('third advance starts the paddle-out', B.api.phase === 'paddleout', B.api.phase);
  B.pump(3);
  check('skip button visible during paddle-out', B.byId['btnSkip'].style.display === 'flex', B.byId['btnSkip'].style.display);
  let paddleOutFrames = -1;
  for (let f = 0; f < 600 && paddleOutFrames < 0; f++) { B.pump(1); if (B.api.phase === 'paddle') paddleOutFrames = f + 1; }
  if (paddleOutFrames < 0) console.log('       DEBUG after 600 frames: phase=' + B.api.phase + ' phaseT=' + B.api.phaseT.toFixed(2) + ' errors=' + JSON.stringify(B.errors.slice(0, 3)));
  check('paddle-out completes into paddle phase', paddleOutFrames > 0);
  check('paddle-out is the compressed ~3.4s (not 4.6s)', paddleOutFrames > 0 && paddleOutFrames / 60 > 3.0 && paddleOutFrames / 60 < 3.9, paddleOutFrames > 0 ? (paddleOutFrames / 60).toFixed(2) + 's' : 'never');
  let bRide = -1;
  for (let f = 0; f < 1800 && bRide < 0; f++) { if (f % 6 === 0) B.api.advanceAction(); B.pump(1); if (B.api.phase === 'ride') bRide = f + 1; }
  const bMeetSec = (B.nowMs - bMeetAt) / 1000;
  check('story path reaches a ride again after the intro', bRide > 0);
  check('meet -> paddle-out -> ride runs under 30s', bRide > 0 && bMeetSec < 30, bMeetSec.toFixed(1) + 's (with instant dialogue taps)');
  console.log('       (meet -> ride: ' + bMeetSec.toFixed(1) + 's with zero reading time — reading Pete\u2019s lines adds only the time the player chooses)');
  check('story path: zero errors', B.errors.length === 0, B.errors[0]);

  /* --- World C: SPACE fast-forwards the paddle-out --- */
  console.log('World C — advance during paddle-out');
  const C = makeWorld(THREE, gameSrc);
  C.pump(10);
  C.click('startBtn'); C.pump(2);
  check('world C reaches the relocated meet', driveToMeet(C));
  C.api.advanceAction(); C.api.advanceAction(); C.api.advanceAction();
  check('in paddle-out', C.api.phase === 'paddleout', C.api.phase);
  C.pump(30); // half a second in
  C.api.advanceAction();
  C.pump(3);
  check('advance during paddle-out lands in the lineup', C.api.phase === 'paddle', C.api.phase);
  check('world C: zero errors', C.errors.length === 0, C.errors[0]);

  /* --- World C2: SKIP TO THE SURF still works from the relocated meet --- */
  console.log('World C2 — skip from the relocated meet');
  const C2 = makeWorld(THREE, gameSrc);
  C2.pump(10);
  C2.click('startBtn'); C2.pump(2);
  check('world C2 reaches the relocated meet', driveToMeet(C2));
  C2.api.skipIntro();
  check('skipIntro from the meet lands in paddle phase', C2.api.phase === 'paddle', C2.api.phase);
  check('world C2: zero errors', C2.errors.length === 0, C2.errors[0]);

  /* --- World D: the living wave + the momentum carve (wave enhancement) --- */
  console.log('World D — living wave + carve momentum');
  const D = makeWorld(THREE, gameSrc);
  let DX = null;
  try {
    DX = vm.runInContext('({ L: WAVE_LIFE, pocketX: () => pocketX, playerX: () => playerX, peelDir: () => peelDir, carveVel: () => carveVel })', D.ctx);
  } catch (e) { DX = null; }
  check('living wave state exposed (WAVE_LIFE)', !!DX && !!DX.L);
  if (DX) {
    const setKeys = (l, r) => { try { vm.runInContext('keys.ArrowLeft = ' + !!l + '; keys.ArrowRight = ' + !!r + ';', D.ctx); } catch (e) {} };
    const chaseStep = () => { // steer toward the pocket for one frame, then pump it
      const want = Math.sign(DX.pocketX() - DX.playerX()) * DX.peelDir();
      if (Math.abs(DX.pocketX() - DX.playerX()) < 1.2) setKeys(false, false);
      else if (want > 0) setKeys(false, true); else setKeys(true, false);
      D.pump(1);
    };
    const ensureRide = (budget) => {
      for (let f = 0; f < budget && D.api.phase !== 'ride'; f++) { if (f % 6 === 0) D.api.advanceAction(); D.pump(1); }
      return D.api.phase === 'ride';
    };
    D.pump(30);
    D.click('startBtn');
    D.pump(3);
    D.api.skipIntro();
    check('world D reaches a ride', ensureRide(1800));
    // ride in the pocket for ~1.5s: the break should stand up around the pocket
    for (let f = 0; f < 90; f++) chaseStep();
    check('break engages while riding (breakK > 0.5)', DX.L.breakK > 0.5, DX.L.breakK.toFixed(2));
    const bx0 = DX.L.breakX, pd0 = DX.peelDir();
    for (let f = 0; f < 150; f++) chaseStep();
    check('break point travels down the line with the pocket', (DX.L.breakX - bx0) * pd0 > 3, 'moved ' + ((DX.L.breakX - bx0) * pd0).toFixed(1));
    check('whitewater foam field builds behind the break (foamMax > 0.35)', DX.L.foamMax > 0.35, DX.L.foamMax.toFixed(2));
    // slashes: dig against your own momentum, then chase again — 4 times
    ensureRide(1800);
    const bursts0 = DX.L.carveBursts;
    for (let s = 0; s < 4; s++) {
      const v = DX.carveVel();
      if (v > 0.5) setKeys(true, false); else if (v < -0.5) setKeys(false, true); else setKeys(false, true);
      for (let f = 0; f < 14; f++) D.pump(1);
      for (let f = 0; f < 46; f++) chaseStep();
      if (D.api.phase !== 'ride') ensureRide(1800);
    }
    check('hard slashes throw rooster-tail spray bursts', DX.L.carveBursts > bursts0, 'bursts ' + bursts0 + ' -> ' + DX.L.carveBursts);
    // momentum: build speed holding a carve, then let go — it must carry, then coast out
    ensureRide(1800);
    for (let f = 0; f < 30; f++) chaseStep();
    { const want = Math.sign(DX.pocketX() - DX.playerX()) * DX.peelDir() || 1;
      if (want > 0) setKeys(false, true); else setKeys(true, false); }
    for (let f = 0; f < 45; f++) D.pump(1);
    const vHold = Math.abs(DX.carveVel());
    check('carve builds real speed (momentum, |v| > 4)', vHold > 4, vHold.toFixed(2));
    setKeys(false, false);
    D.pump(1);
    const vCarry = Math.abs(DX.carveVel());
    check('speed carries through the first released frame (not an instant stop)', vCarry > vHold * 0.5, vCarry.toFixed(2) + ' vs held ' + vHold.toFixed(2));
    for (let f = 0; f < 45; f++) D.pump(1);
    const vCoast = Math.abs(DX.carveVel());
    check('released carve coasts out on drag', vCoast < vHold * 0.45, vCoast.toFixed(2) + ' vs held ' + vHold.toFixed(2));
    // freeze: wave life is dt-driven — wall-clock time without frames moves nothing
    const snapK = DX.L.breakK, snapF = DX.L.foamMax;
    await new Promise(r => setTimeout(r, 300));
    D.pump(1);
    check('wave life freezes with the loop (no wall-clock drift)',
      Math.abs(DX.L.breakK - snapK) < 0.05 && Math.abs(DX.L.foamMax - snapF) < 0.1,
      'dK ' + Math.abs(DX.L.breakK - snapK).toFixed(3) + ', dFoam ' + Math.abs(DX.L.foamMax - snapF).toFixed(3));
    // long run: keep surfing (chase rides, paddle back out after wipeouts)
    for (let f = 0; f < 2400; f++) {
      if (D.api.phase === 'ride') chaseStep();
      else { if (f % 6 === 0) D.api.advanceAction(); D.pump(1); }
    }
    check('long run: wave state stays finite (no NaN in foam field / geometry / carve)', DX.L.finite() === true);
    check('world D: zero errors', D.errors.length === 0, D.errors[0]);
  }

  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
