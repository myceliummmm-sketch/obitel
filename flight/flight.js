/* Обитель · полёт карты
   Один непрерывный кадр. Скролл ведёт камеру:
   луна и карта → карта падает сквозь облака, камера летит рядом → ночной пруд сверху.
   На загрузке: карта покачивается перед луной. На скролле: падение и нырок камеры.
   На курсор: круги на воде, карты на воде отплывают, лёгкий сдвиг камеры.
   Без движения или без WebGL: обычная страница с тем же текстом на фоне неба. */
import * as THREE from 'three';

const root = document.documentElement;
const canvas = document.getElementById('world');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function goStatic(state) {
  root.classList.add('static', 'ready');
  root.dataset.motion = state;
}

let renderer;
try {
  if (reduce) throw new Error('reduced');
  if (!document.createElement('canvas').getContext('webgl2')) throw new Error('no webgl');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !matchMedia('(pointer: coarse)').matches, powerPreference: 'high-performance' });
} catch (e) {
  goStatic(reduce ? 'reduced' : 'static');
}

if (renderer) start().catch((e) => { console.warn(e); goStatic('static'); });

async function start() {
  const NIGHT = new THREE.Color('#090b1c');
  const POND_Y = -60;
  const FOV = 40, TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  // телефон: меньше пикселей и без сглаживания краёв — карты всё равно гладкие, их край задан маской
  const touch = matchMedia('(pointer: coarse)').matches;
  let ratio = Math.min(devicePixelRatio, touch ? 1.25 : 2);
  renderer.setPixelRatio(ratio);
  renderer.setClearColor(NIGHT);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400);

  // ---------- загрузка ----------
  const loader = new THREE.TextureLoader();
  const load = (src, srgb = true) => loader.loadAsync(src).then((t) => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
  const fonts = [
    new FontFace('CormorantGL', 'url(assets/fonts/CormorantGaramond-Medium.woff2)', { weight: '500' }),
    new FontFace('CormorantGL', 'url(assets/fonts/CormorantGaramond-MediumItalic.woff2)', { weight: '500', style: 'italic' }),
  ];
  const CV = ['trap', 'wise', 'ash', 'chakra', 'dil', 'emergo', 'eyes', 'kino', 'phil', 'prio', 'prod', 'practice'];
  const [skyT, pondT, cloudT, backT, heroesT, letterT, ...rest] = await Promise.all([
    load('assets/img/fl-sky.webp', false), load('assets/img/fl-pond.webp', false), load('assets/img/clouds.webp', false),
    load('assets/img/cv-back.webp'), load(innerWidth < 700 ? 'assets/img/fl-heroes-m.webp' : 'assets/img/fl-heroes.webp'), load('assets/img/fl-letter.webp'), ...CV.map((k) => load(`assets/img/cv-${k}.webp`)),
    ...fonts.map((f) => f.load().then((x) => document.fonts.add(x))),
  ]);
  const fronts = rest.slice(0, CV.length), c1 = fronts[0];

  // ---------- текст как часть сцены ----------
  function textTexture(lines, { italic = [], px = 220, color = '#f6ead6', strong = false } = {}) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    const lh = px * 1.02, pad = px * 0.45;
    const font = (it) => `${it ? 'italic ' : ''}500 ${px}px CormorantGL, Georgia, serif`;
    const rows = lines.map((l, i) => (Array.isArray(l) ? l : [[l, italic.includes(i)]]).map(([s, it]) => { g.font = font(it); return { s, it, w: g.measureText(s).width }; }));
    const widths = rows.map((r) => r.reduce((a, x) => a + x.w, 0)); const w = Math.max(...widths);
    c.width = Math.ceil(w + pad * 2); c.height = Math.ceil(lh * lines.length + pad * 2);
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = color;
    const draw = () => rows.forEach((r, i) => { let x = (c.width - widths[i]) / 2; r.forEach((seg) => { g.font = font(seg.it); g.fillText(seg.s, x, pad + lh * (i + 0.5)); x += seg.w; }); });
    // тёмный ореол в три слоя: надпись читается и на луне, и на облаках, и на светлом рисунке
    g.shadowColor = strong ? 'rgba(6, 4, 20, 1)' : 'rgba(6, 5, 24, .85)'; (strong ? [[.5, 0], [.5, 0], [.28, .02], [.28, .02], [.1, .03], [.1, .03]] : [[.3, 0], [.1, .02]]).forEach(([b, o]) => { g.shadowBlur = px * b; g.shadowOffsetY = px * o; draw(); });
    g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; draw();
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
    return { tex: t, aspect: c.width / c.height };
  }
  function textPlane(lines, width, opts) {
    const { tex, aspect } = textTexture(lines, opts);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
      uniforms: { uTex: { value: tex }, uOp: { value: 0 }, uRev: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D uTex; uniform float uOp; uniform float uRev; varying vec2 vUv; void main(){ vec4 t = texture2D(uTex, vUv); float e = uRev * 1.8 - (vUv.x + (1. - vUv.y) * .14); float m = smoothstep(0., .4, e); float front = m * (1. - smoothstep(.15, .62, e)); gl_FragColor = vec4(mix(t.rgb, vec3(1., .84, .56), front * .75), t.a * m * uOp);\n#include <colorspace_fragment>\n}',
    }));
    m.userData.aspect = aspect; m.scale.set(width, width / aspect, 1);
    return m;
  }

  // ---------- небо, луна, звёзды ----------
  const sky = new THREE.Group(); scene.add(sky);
  const skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTex: { value: skyT }, uA: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D uTex; uniform float uA; varying vec2 vUv; void main(){ float a = uA * smoothstep(0., .2, vUv.x) * smoothstep(1., .8, vUv.x) * smoothstep(0., .12, vUv.y) * smoothstep(1., .9, vUv.y); gl_FragColor = vec4(texture2D(uTex, vUv).rgb, a); }',
  }));
  skyMesh.position.z = -30; skyMesh.renderOrder = -10; sky.add(skyMesh);
  const grad = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'); const l = g.createLinearGradient(0, 0, 0, 256); l.addColorStop(0, '#0d0a33'); l.addColorStop(.5, '#251e5c'); l.addColorStop(1, '#110c39'); g.fillStyle = l; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const back = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: grad, depthWrite: false }));
  back.position.z = -31; back.renderOrder = -11; sky.add(back);

  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

  // ---------- облака: альфа из яркости ----------
  const cloudMat = () => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTex: { value: cloudT }, uOp: { value: 1 }, uTint: { value: new THREE.Color('#aab4e6') } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D uTex; uniform float uOp; uniform vec3 uTint; varying vec2 vUv; void main(){ vec3 c = texture2D(uTex, vUv).rgb; float a = smoothstep(.04, .55, dot(c, vec3(.333))); float e = smoothstep(0., .12, vUv.x) * smoothstep(1., .88, vUv.x) * smoothstep(0., .1, vUv.y) * smoothstep(1., .9, vUv.y); gl_FragColor = vec4(mix(uTint * .55, vec3(1., .96, .9), a * .7), a * e * uOp); }',
  });
  const clouds = [];
  [[-6, -9, -14, 30, .8], [8, -15, -6, 26, .75], [-9, -21, 2.5, 22, .18], [5, -27, -10, 34, .8], [10, -33, 3.2, 20, .18], [-5, -38, -4, 30, .7], [0, -45, -12, 40, .8], [-8, -48, 1, 24, .18]].forEach(([x, y, z, w, op], i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .56), cloudMat());
    m.position.set(x, y, z); m.material.uniforms.uOp.value = op; m.userData = { x, op, v: (i % 2 ? 1 : -1) * (.12 + i * .02) };
    if (i % 3 === 1) m.scale.x = -1;
    m.renderOrder = z > 0 ? 6 : 1; scene.add(m); clouds.push(m);
  });

  // ---------- карты ----------
  const CW = 2.3, CH = 3.22, coarse = matchMedia('(pointer: coarse)').matches;
  const round = (() => { const c = document.createElement('canvas'); c.width = 600; c.height = 840; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 600, 840); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(4, 4, 592, 832, 40); g.fill(); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; })();
  const cardGeo = new THREE.PlaneGeometry(CW, CH);
  function makeCard(front) {
    const g = new THREE.Group();
    const f = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ map: front, alphaMap: round, transparent: true, alphaTest: .02 }));
    const b = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ map: backT, alphaMap: round, transparent: true, alphaTest: .02 }));
    b.rotation.y = Math.PI; f.position.z = .004; b.position.z = -.004;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: '#ffd89c', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    s.scale.set(6.5, 6.5, 1); s.renderOrder = -2; s.material.depthTest = false;
    if (coarse) s.visible = false;
    g.add(f, b, s); g.userData.mats = [f.material, b.material]; g.userData.glow = s.material;
    return g;
  }
  const hero = makeCard(c1); scene.add(hero);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: '#ffcf8a', transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.set(11, 11, 1); glow.renderOrder = -3; glow.material.depthTest = false; scene.add(glow);

  // заголовок за картой и надпись на карте
  const title = textPlane(['Что ты помнишь', [['из вчерашней ленты?', true]]], 9, { strong: true }); title.position.set(0, 0, -1);
  const titleP = textPlane(['Что ты помнишь', [['из вчерашней', true]], [['ленты?', true]]], 3.7, { strong: true }); titleP.position.set(0, 0, -1); titleP.renderOrder = 2; scene.add(titleP); title.renderOrder = 2; scene.add(title);
  const onCard = textPlane(['Вытяни карту.', 'Что тебе выпадет?'], 4.5, { italic: [1], px: 200, strong: true, color: '#fff6e6' });
  scene.add(camera); [onCard].forEach((m) => { m.renderOrder = 20; m.material.depthTest = false; camera.add(m); });
  const onCard2 = textPlane(['Какая у тебя', 'суперсила?'], 3.9, { italic: [1], px: 220, strong: true, color: '#fff6e6' }); onCard2.renderOrder = 20; onCard2.material.depthTest = false; camera.add(onCard2);

  // семь героев (фигуры из игры) и письмо с печатью на воде
  const heroesM = textPlane(['.'], 1); heroesM.material.uniforms.uTex.value = heroesT; heroesM.userData.aspect = 1635 / 1001; heroesM.renderOrder = 19; heroesM.material.depthTest = false; camera.add(heroesM);
  const letter = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: letterT, transparent: true, depthWrite: false, opacity: 0 }));
  letter.rotation.x = -Math.PI / 2; letter.renderOrder = 4; letter.visible = false; scene.add(letter);
  // стая карт в ветре
  const flock = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < (coarse ? 14 : 38); i++) {
    const c = makeCard(fronts[1 + i % 11]); const s = rnd(.28, .7); c.scale.setScalar(s);
    c.userData.f = { x: rnd(-13, 13), z: rnd(-14, 2.5), y0: rnd(0, 1), sp: rnd(.5, 1.3), ph: rnd(0, 6.28), rx: rnd(.3, 1.2), ry: rnd(.3, 1.4), sw: rnd(.6, 1.8) };
    if (Math.abs(c.userData.f.x) < 3.4 && c.userData.f.z > -4) c.userData.f.x += c.userData.f.x < 0 ? -4 : 4;
    scene.add(c); flock.push(c);
  }

  // ---------- пруд: вода отвечает ----------
  const RIP = matchMedia('(pointer: coarse)').matches ? 6 : 10;
  const rips = Array.from({ length: RIP }, () => new THREE.Vector4(0, 0, -99, 0));
  const waterCommon = 'uniform float uTime; uniform vec4 uRip[' + RIP + ']; varying vec3 vW;' +
    'vec3 wave(vec2 p){ vec2 off = vec2(0.); float h = 0.;' +
    ' for(int i = 0; i < ' + RIP + '; i++){ vec4 r = uRip[i]; float age = uTime - r.z; if(age < 0. || age > 5.) continue; vec2 d = p - r.xy; float l = length(d) + 1e-4; float fr = age * 2.4; float w = sin((l - fr) * 4.6) * exp(-abs(l - fr) * 1.1) * exp(-age * .85) * r.w; off += d / l * w; h += w; }' +
    ' off += .09 * vec2(sin(p.y * 1.2 + uTime * .7) + sin(p.x * .7 - uTime * .4), cos(p.x * 1.1 + uTime * .6)); return vec3(off, h); }';
  const waterVert = 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
  const uTime = { value: 0 }, uRip = { value: rips };
  const POND = 27;
  const pond = new THREE.Mesh(new THREE.PlaneGeometry(POND, POND), new THREE.ShaderMaterial({
    transparent: true, uniforms: { uTime, uRip, uTex: { value: pondT }, uNight: { value: NIGHT }, uA: { value: 1 } },
    vertexShader: waterVert,
    fragmentShader: 'uniform sampler2D uTex; uniform vec3 uNight; uniform float uA; varying vec2 vUv;' + waterCommon +
      'void main(){ vec3 w = wave(vW.xz); float inner = smoothstep(.47, .3, length(vUv - .5)); vec2 uv = vUv + w.xy * .011 * inner * vec2(1., -1.); vec3 c = texture2D(uTex, uv).rgb; c += vec3(.55, .75, .8) * max(w.z, 0.) * .2 * inner; c *= 1. - .18 * max(-w.z, 0.) * inner; float v = smoothstep(.72, .5, length(vUv - .5)); gl_FragColor = vec4(mix(uNight, c, v), uA * smoothstep(.5, .4, length(vUv - .5))); }',
  }));
  pond.renderOrder = -5; pond.rotation.x = -Math.PI / 2; pond.position.y = POND_Y; scene.add(pond);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshBasicMaterial({ color: NIGHT, transparent: true }));
  floor.renderOrder = -6; floor.rotation.x = -Math.PI / 2; floor.position.y = POND_Y - .05; scene.add(floor);

  function waterWords(lines) {
  const wt = textTexture(lines, { italic: [1], px: 230, color: '#e9fff3' });
  const waterText = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime, uRip, uTex: { value: wt.tex }, uOp: { value: 0 }, uRev: { value: 0 }, uK: { value: new THREE.Vector2(1, 1) } },
    vertexShader: waterVert,
    fragmentShader: 'uniform sampler2D uTex; uniform float uOp; uniform float uRev; uniform vec2 uK; varying vec2 vUv;' + waterCommon +
      'void main(){ vec3 w = wave(vW.xz); vec2 uv = vUv + w.xy * .3 * uK * vec2(1., -1.); vec4 t = texture2D(uTex, uv); float e = uRev * 1.8 - (vUv.x + (1. - vUv.y) * .14); float a = t.a * uOp * smoothstep(0., .4, e) * (.86 + .14 * sin(vW.x * 2. + uTime)); gl_FragColor = vec4(vec3(1., .95, .85) + w.z * .22, a); }',
  }));
  waterText.rotation.x = -Math.PI / 2; waterText.position.y = POND_Y + .02; waterText.renderOrder = 3; scene.add(waterText); waterText.userData.aspect = wt.aspect; return waterText; }
  const waters = [waterWords(['Тебе письмо.', 'Оно о тебе']), waterWords(['Твои три карты', 'уже на столе'])];

  // карты на воде
  const floats = [];
  for (let i = 0; i < 6; i++) {
    const c = makeCard(fronts[[2, 6, 4, 9, 1, 5][i]]); c.scale.setScalar(.46);
    c.userData.w = { a: i / 6 * 6.28 + rnd(-.3, .3), r: rnd(.8, 1), rot: rnd(-3, 3), ph: rnd(0, 6), vx: 0, vz: 0, ox: 0, oz: 0 };
    c.userData.mats.forEach((m) => { m.opacity = 0; m.alphaTest = 0; });
    scene.add(c); floats.push(c);
  }

  // светлячки и звёзды
  function points(n, fn, size, color, op) {
    const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const p = fn(i); pos.set(p, i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(g, new THREE.PointsMaterial({ map: dot, size, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
  }
  const flies = points(70, () => [rnd(-10, 10), POND_Y + rnd(.6, 5), rnd(-8, 8)], .34, '#ffc978', .95); flies.renderOrder = 9; scene.add(flies);
  const flyBase = flies.geometry.attributes.position.array.slice();
  const motes = points(260, () => [rnd(-22, 22), rnd(-56, 6), rnd(-16, 5)], .16, '#ffe6bd', .7); scene.add(motes);

  // ---------- размер ----------
  let W = 1, H = 1, aspect = 1, portrait = false, camH = 14, sx = 1, TPY = -3.15;
  const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none'; document.body.append(probe);
  const probeS = document.createElement('div'); probeS.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none'; document.body.append(probeS);
  const beatEls = [...document.querySelectorAll('.beat')];
  // L — раскладка узкого экрана: всё считается от настоящих размеров подписи, чтобы текст не лёг на картинку
  const L = { ok: false };
  function layoutP() {
    L.ok = false; if (!portrait) return;
    const svh = Math.min(probeS.offsetHeight || innerHeight, innerHeight), cut = innerHeight - svh;
    const cap = beatEls.map((b) => b.getBoundingClientRect().top - cut);           // верх подписи при самой низкой высоте окна
    const hh = 6 * TAN, yAt = (px) => hh - (px / H) * 2 * hh, perPx = 2 * hh / H;   // плоскость заголовков перед камерой
    const HEAD = 78;                                                                // под шапкой
    // заголовки 2 и 3 блока
    const heads = [onCard, onCard2].map((m) => { const hpx = m.scale.y / perPx; m.userData.by = yAt(HEAD + hpx / 2); m.position.y = m.userData.by; return HEAD + hpx; });
    const fit = (top, bot, wWorld, hWorld) => { const bh = Math.max(60, bot - top), s = Math.min(bh / hWorld, (W - 20) / wWorld); return { d: H / (2 * TAN * s), off: (H / 2 - (top + bot) / 2) / s, s }; };
    // 0: рубашка карты и заголовок под ней
    const th = titleP.scale.y; TPY = -CH / 2 - .3 - th / 2;
    const gTop = CH / 2 + .15, gBot = TPY - th / 2 - .1, f0 = fit(72, cap[0] - 14, Math.max(titleP.scale.x, CW * 1.15), gTop - gBot);
    L.d0 = f0.d + 1; L.y0 = (gTop + gBot) / 2 - f0.off;
    // 1: карта между заголовком и подписью
    const f1 = fit(heads[0] + 12, cap[1] - 14, CW * 1.34, CH * 1.16); L.d1 = f1.d; L.o1 = f1.off;
    // 2: карта сверху, герои под ней
    const free = cap[2] - 8 - heads[1], hw = Math.min(W - 12, free * .46 * heroesM.userData.aspect), hh2 = hw / heroesM.userData.aspect;
    heroesM.scale.set(hw * perPx, hh2 * perPx, 1); heroesM.userData.by = yAt(cap[2] - 8 - hh2 / 2); heroesM.position.set(0, heroesM.userData.by, -6);
    const f2 = fit(heads[1] + 10, cap[2] - 8 - hh2 * .9, CW * 1.34, CH * 1.16); L.d2 = f2.d; L.o2 = f2.off;
    // пруд: вид сверху
    const s = H / (2 * camH * TAN), zAt = (px) => (px - H / 2) / s;
    waters.forEach((m) => { m.position.z = zAt(96 + m.scale.y * s / 2); });
    const wb = waters.map((m) => 96 + m.scale.y * s);
    const b3t = wb[0] + 6, b3h = Math.max(80, cap[3] - 12 - b3t);
    L.k3 = Math.min(1, b3h * .56 / (3.95 * s)); L.z3 = zAt(b3t + b3h * .3);
    L.ls = Math.min(3.6, b3h * .36 / (.704 * s), (W - 48) / s); L.lz = zAt(b3t + b3h * .8);
    const b4t = wb[1] + 8, b4h = Math.max(80, cap[4] - 14 - b4t);
    L.fs = Math.min(1, b4h / (CH * 1.1 * s), (W - 14) / s / (CW * 3.16)); L.fx = CW * L.fs * 1.07; L.fz = zAt(b4t + b4h / 2);
    L.ok = true;
  }
  function size() {
    const h = touch ? Math.max(innerHeight, probe.offsetHeight) : innerHeight;
    if (touch && innerWidth === W && Math.abs(h - H) < 4) return;
    W = innerWidth; H = h; aspect = W / H; portrait = aspect < .82;
    renderer.setSize(W, H, false); camera.aspect = aspect; camera.updateProjectionMatrix();
    const visH = 2 * 40 * TAN, pw = visH * (portrait ? .78 : 1.22);
    skyMesh.scale.set(pw, pw * 16 / 9, 1); sky.userData.h = pw * 16 / 9; back.scale.set(400, 400, 1);
    camH = portrait ? 21 : aspect < 1.3 ? 17 : 14.5; sx = Math.min(1, 2 * camH * TAN * aspect / 16.6);
    const visW = 2 * camH * TAN * aspect;
    title.visible = !portrait; titleP.visible = portrait; const tl = Math.min(6.2, 2 * 11.5 * TAN * aspect * .8); title.scale.set(tl, tl / title.userData.aspect, 1);
    waters.forEach((m) => { const a = m.userData.aspect, tw = Math.min(visW * .8, 3.3 * a, 9.5); m.scale.set(tw, tw / a, 1); m.material.uniforms.uK.value.set(1 / tw, a / tw); m.position.z = portrait ? -3.2 : -1.7; }); waters[1].position.z = portrait ? -3.7 : -3.2;
    const hw = 6 * TAN * aspect, hh = 6 * TAN;
    [onCard, onCard2].forEach((m) => { const a = m.userData.aspect, w = portrait ? Math.min(hw * 1.86, .66 * a) : Math.min(hw * .84, 1.08 * a, 3.1); m.scale.set(w, w / a, 1); m.userData.bx = portrait ? 0 : -hw * .5; m.userData.by = portrait ? hh - (104 / H) * 2 * hh - w / a / 2 + .12 : .42; m.position.set(m.userData.bx, m.userData.by, -6); });
    if (!portrait) onCard2.userData.by = .98;
    { const a = heroesM.userData.aspect, w = portrait ? hw * 1.8 : Math.min(hw * .72, 2.5); heroesM.scale.set(w, w / a, 1); heroesM.userData.by = portrait ? -.72 : -.5; heroesM.position.set(portrait ? 0 : -hw * .5, heroesM.userData.by, -6); }
    { const w = portrait ? 3.5 : 3.3; letter.userData.s = w; letter.userData.x = portrait ? 0 : .9 * sx; letter.userData.z = portrait ? 2.75 : 1.55; }
    const tp = Math.min(4.6, 2 * 15 * TAN * aspect * .86); titleP.scale.set(tp, tp / titleP.userData.aspect, 1); TPY = -2.2 - tp / titleP.userData.aspect / 2;
    layoutP();
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutP); setTimeout(layoutP, 1200);
  size(); addEventListener('resize', size);

  // ---------- ввод ----------
  const mouse = { x: 0, y: 0, sx: 0, sy: 0, has: false };
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -POND_Y), hit = new THREE.Vector3(), last = new THREE.Vector3(99, 0, 99);
  let ripI = 0, ripT = 0, p = 0, pT = 0, sp = 0, time = 0;
  function ripple(x, z, amp) { rips[ripI].set(x, z, time, amp); ripI = (ripI + 1) % RIP; }
  function pointer(e) {
    mouse.x = e.clientX / W * 2 - 1; mouse.y = -(e.clientY / H * 2 - 1); mouse.has = true;
    if (p < .78) return;
    ray.setFromCamera(mouse, camera);
    if (!ray.ray.intersectPlane(plane, hit)) return;
    if (hit.distanceTo(last) > .55 && time - ripT > .07) { ripple(hit.x, hit.z, e.type === 'pointerdown' ? 1.5 : .8); last.copy(hit); ripT = time; }
  }
  addEventListener('pointermove', pointer, { passive: true });
  addEventListener('pointerdown', pointer, { passive: true });
  // начало без холостого хода: первые 4% прокрутки сразу доводят до старта падения, дальше ровно
  const W0 = .04, W1 = .085, warp = (u) => u < W0 ? u * W1 / W0 : W1 + (u - W0) * (1 - W1) / (1 - W0), unwarp = (s) => s < W1 ? s * W0 / W1 : W0 + (s - W1) * (1 - W0) / (1 - W1);
  const readScroll = () => { const max = document.documentElement.scrollHeight - (touch ? H : innerHeight); pT = max > 0 ? warp(Math.min(1, Math.max(0, scrollY / max))) : 0; root.classList.toggle('scrolled', pT > .012); };
  addEventListener('scroll', readScroll, { passive: true }); readScroll(); sp = pT;

  // ---------- кадр ----------
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = THREE.MathUtils.lerp;
  const beats = [...document.querySelectorAll('.beat')];
  const KEY = [[0, 0], [.14, .15], [.185, .25], [.36, .39], [.385, .41], [.54, .55], [.64, .8], [.7, 1], [1, 1]];
  const remap = (s) => { for (let i = 1; i < KEY.length; i++) if (s <= KEY[i][0]) { const [a, pa] = KEY[i - 1], [b, pb] = KEY[i]; return pa + (pb - pa) * (s - a) / (b - a); } return 1; };
  const say = (m, inn, out) => { m.material.uniforms.uRev.value = inn; m.material.uniforms.uOp.value = 1 - out; return inn * (1 - out); };
  const dots = [...document.querySelectorAll('.dots button')]; let lastStage = 0;
  const STOPS = [0, .29, .47, .76, 1];
  dots.forEach((d, i) => d.addEventListener('click', () => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * unwarp(STOPS[i]), behavior: 'smooth' })));
  const camA = new THREE.Vector3(), camB = new THREE.Vector3(), tgt = new THREE.Vector3(), up = new THREE.Vector3(), cardP = new THREE.Vector3();
  const land = new THREE.Vector3(), pv = new THREE.Vector3(), pondC = new THREE.Vector3(0, POND_Y, 0);
  let slow = 0, fcount = 0;
  let landed = false, prev = performance.now();

  function frame(now) {
    const raw = (now - prev) / 1000; const dt = Math.min(.05, raw); prev = now; time += dt; uTime.value = time;
    // если устройство не тянет — снижаем разрешение ступенями, обратно не поднимаем
    if (time > 3 && raw < .25) { fcount++; if (raw > .024) slow++; if (fcount >= 90) { if (slow > 30 && ratio > .8) { ratio = Math.max(.8, ratio - .2); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); } fcount = slow = 0; } }
    sp += (pT - sp) * Math.min(1, dt * 4.2); p = remap(sp); const fin = ss(.84, .895, sp);
    mouse.sx += (mouse.x - mouse.sx) * dt * 3; mouse.sy += (mouse.y - mouse.sy) * dt * 3;

    // карта-герой
    const fall = ss(.09, .76, p), dive = ss(.5, .8, p), flat = ss(.58, .78, p);
    land.set(portrait ? 0 : 5.1 * sx, POND_Y + .06, L.ok ? L.z3 : portrait ? -.35 : .9);
    const sway = 1 - fall;
    cardP.set(Math.sin(fall * 9) * .55 * (1 - flat), -fall * 58, Math.sin(fall * 6 + 1) * .3 * (1 - flat));
    cardP.x = lerp(cardP.x, land.x, flat); cardP.z = lerp(cardP.z, land.z, flat); cardP.y = lerp(cardP.y, land.y, ss(.7, .78, p));
    cardP.y += Math.sin(time * 1.1) * .12 * sway;
    hero.position.copy(cardP);
    const intro = ss(.4, 3.6, time), io = ss(0, 1, intro * 1.25); hero.userData.mats.forEach((m) => { m.opacity = io; }); hero.userData.glow.opacity = Math.sin(intro * Math.PI) * .95; hero.scale.setScalar(.9 + .1 * intro); hero.position.y -= (1 - intro) * .35;
    const turn = ss(.1, .3, p);
    hero.rotation.set(
      lerp(Math.sin(time * .8) * .06 * sway + .22 * Math.sin(turn * Math.PI) + .16 * turn * (1 - flat), -Math.PI / 2, flat),
      lerp(Math.PI + Math.sin(time * .6) * .18 * sway, 0, turn) + Math.sin(time * .9) * .1 * turn * (1 - flat),
      lerp(-.06, -.24, turn) * (1 - flat) + flat * .5 + Math.sin(time * .7) * .05,
    );
    if (flat >= 1) hero.position.y += Math.sin(time * 1.3) * .015;
    // финал: три карты ложатся в ряд под заголовком
    const FX = L.ok ? L.fx : portrait ? 2.3 : 3, FZ = L.ok ? L.fz : portrait ? .7 : -.35, FS = L.ok ? L.fs : .9;
    if (L.ok) hero.scale.multiplyScalar(lerp(1, L.k3, flat));
    if (fin > 0) { hero.position.x = lerp(hero.position.x, FX, fin); hero.position.z = lerp(hero.position.z, FZ, fin); hero.rotation.z = lerp(hero.rotation.z, .1, fin); hero.scale.multiplyScalar(lerp(1, L.ok ? FS / L.k3 : FS, fin)); }
    say(heroesM, ss(.44, .49, p), ss(.52, .555, p)); heroesM.position.y = heroesM.userData.by - (1 - ss(.44, .5, p)) * .08 + ss(.52, .555, p) * .06;
    say(onCard, ss(.25, .278, p), ss(.375, .405, p)); say(onCard2, ss(.41, .436, p), ss(.525, .56, p));
    onCard.position.y = onCard.userData.by - (1 - ss(.25, .3, p)) * .1 + ss(.375, .405, p) * .08; onCard2.position.y = onCard2.userData.by - (1 - ss(.41, .46, p)) * .1 + ss(.525, .56, p) * .08;
    onCard.position.x = onCard.userData.bx + mouse.sx * .03; onCard2.position.x = onCard2.userData.bx + mouse.sx * .03;
    const tIn = ss(1, 2.9, time), tOut = ss(.09, .15, p); say(title, tIn, tOut); say(titleP, tIn, tOut);
    title.position.y = lerp(-2.7, -2.3, ss(0, .2, p)) - (1 - ss(1, 3.4, time)) * .25; titleP.position.y = lerp(TPY, TPY + .25, ss(0, .2, p)) - (1 - ss(1, 3.4, time)) * .2;
    glow.position.copy(cardP).z -= .6; glow.material.opacity = .5 * (1 - dive) + .12;
    glow.scale.setScalar(lerp(11, 6, fall));
    if (p > .775 && !landed) { landed = true; ripple(land.x, land.z, 2.2); setTimeout(() => ripple(land.x, land.z, 1.2), 380); }
    if (p < .7) landed = false;

    // камера
    const close = ss(.12, .32, p) - ss(.42, .56, p) * .25;
    const up0 = (portrait ? 1.5 : 1.15) * (1 - ss(0, .2, p));
    const ox = portrait ? 0 : 1.3 * ss(.14, .27, p) * (1 - ss(.5, .6, p));
    camA.set(cardP.x * .5 - ox + mouse.sx * .5, cardP.y + lerp((portrait ? -2 : -1) - up0, -.2, close) + mouse.sy * .3, lerp(portrait ? 15 : 10.5, portrait ? 10.6 : aspect < 1.3 ? 8 : 6.3, close));
    camB.set(mouse.sx * .5, POND_Y + camH, .02 - mouse.sy * .5);
    const hb = portrait ? ss(.42, .5, p) * (1 - ss(.52, .57, p)) : 0; // на телефоне карта уступает место героям
    if (L.ok) { // телефон: карта вписана в свободную полосу
      const cl = ss(.12, .32, p);
      camA.y = cardP.y + lerp(lerp(L.y0, -L.o1 - .2, cl), -L.o2 - .2, hb); camA.z = lerp(lerp(L.d0, L.d1, cl), L.d2, hb);
    }
    camera.position.lerpVectors(camA, camB, dive);
    tgt.set(cardP.x * .6 - ox, L.ok ? cardP.y + lerp(lerp(L.y0, -L.o1, ss(.12, .32, p)), -L.o2, hb) : cardP.y - up0, 0).lerp(pondC, dive);
    up.set(0, 1 - dive, -dive).normalize(); camera.up.copy(up); camera.lookAt(tgt);

    // небо идёт следом медленнее, луна стоит за картой
    sky.position.set(camera.position.x * .9, camera.position.y * .93 + (L.ok ? 5 + (-3.5 - L.y0) * .93 * (1 - ss(.1, .3, p)) : portrait ? 5 : 2.6) - .22 * sky.userData.h + ss(.1, .36, p) * 26, 0);
    motes.material.opacity = .7 * (1 - dive);

    const cf = 1 - ss(.54, .7, p); clouds.forEach((c) => { c.position.x = c.userData.x + Math.sin(time * .05 * c.userData.v * 8 + c.userData.x) * 1.6; c.material.uniforms.uOp.value = c.userData.op * cf; c.visible = cf > .01; });

    // стая
    for (const c of flock) {
      const f = c.userData.f; const span = 62;
      const y = 5 - ((f.y0 * span + time * f.sp * .55) % span);
      c.position.set(f.x + Math.sin(time * .5 * f.sw + f.ph) * 1.4, y, f.z + Math.cos(time * .4 * f.sw + f.ph) * .8);
      c.rotation.set(time * f.rx + f.ph, time * f.ry, f.ph + Math.sin(time * f.sw) * .6);
      const k = 1 - (y + 57) / 62; let life = ss(0, .12, k) * (1 - ss(.74, .9, k)) * (1 - ss(.48, .7, p)) * ss(2.6, 6, time);
      pv.copy(c.position).project(camera); life *= ss(-.62, -.34, pv.y) * (1 - ss(.7, .9, pv.y));
      c.visible = life > .01; c.userData.mats.forEach((m) => { m.opacity = life; }); c.userData.glow.opacity = 4 * life * (1 - life) * .4;
      c.scale.setScalar((.4 + f.y0 * .6) * (.55 + .45 * life));
    }

    // вода
    const pa = ss(.53, .62, p); pond.visible = floor.visible = flies.visible = pa > 0; pond.material.uniforms.uA.value = pa; floor.material.opacity = ss(.74, .82, p); floor.visible = floor.material.opacity > 0; skyMesh.material.uniforms.uA.value = 1 - ss(.56, .7, p);
    const onWater = ss(.8, .9, p);
    waters[0].material.uniforms.uOp.value = (1 - ss(.83, .858, sp)) * .92; waters[0].material.uniforms.uRev.value = onWater; waters[1].material.uniforms.uOp.value = .92; waters[1].material.uniforms.uRev.value = ss(.858, .9, sp);
    const SPOT = portrait ? [[-2.5, -5.2], [2.4, -5], [-2.7, -.6], [2.7, .9], [-2.5, 2.3], [2.5, -1.6]] : [[-6.9, -2.6], [-7.4, .6], [-3.4, -4.1], [3.9, -4], [7.2, -2.2], [-5, 2]];
    floats.forEach((c, i) => {
      const w = c.userData.w;
      let bx = SPOT[i][0] * (portrait ? 1 : sx) + Math.sin(time * .11 + w.ph) * .25, bz = SPOT[i][1] + Math.cos(time * .09 + w.ph) * .2;
      const row = i < 2 ? fin : 0; if (i < 2) { bx = lerp(bx, i ? 0 : -FX, fin); bz = lerp(bz, FZ + (i ? .16 : 0), fin); }
      if (mouse.has && p > .78) { const dx = bx + w.ox - hit.x, dz = bz + w.oz - hit.z, d = Math.hypot(dx, dz); if (d < 2.6) { const k = (2.6 - d) * 2.2 * dt; w.vx += dx / (d + .01) * k; w.vz += dz / (d + .01) * k; } }
      w.vx -= w.ox * .6 * dt; w.vz -= w.oz * .6 * dt; w.vx *= 1 - 1.6 * dt; w.vz *= 1 - 1.6 * dt; w.ox += w.vx * dt * 6; w.oz += w.vz * dt * 6;
      c.position.set(bx + w.ox * (1 - row), POND_Y + .05 + Math.sin(time * 1.2 + w.ph) * .012, bz + w.oz * (1 - row));
      c.rotation.set(-Math.PI / 2, 0, lerp(w.rot, i ? .02 : -.1, row) + Math.sin(time * .3 + w.ph) * .12 * (1 - row * .7) + (w.vx + w.vz) * .4 * (1 - row));
      const o = portrait ? (i < 2 ? ss(.15, .75, fin) : 0) : ss(.76 + i * .022, .86 + i * .022, p) * (i < 2 ? 1 : 1 - fin); c.visible = o > .01; c.userData.mats.forEach((m) => { m.opacity = o; });
      c.scale.setScalar(lerp(.46, FS, row) * (.6 + .4 * o)); c.userData.glow.opacity = 4 * o * (1 - o) * .5;
      if (o > .5 && !w.up) { w.up = true; ripple(c.position.x, c.position.z, .9); } else if (o < .2) w.up = false;
    });
    const lo = ss(.9, .985, p) * (1 - ss(.815, .842, sp)); letter.visible = lo > .01; letter.material.opacity = lo;
    { const s = (L.ok ? L.ls : letter.userData.s) * (.82 + .18 * lo); letter.scale.set(s, s * 760 / 1080, 1); letter.position.set(letter.userData.x + Math.sin(time * .13) * .12, POND_Y + .07 + Math.sin(time * 1.1) * .012, (L.ok ? L.lz : letter.userData.z) + Math.cos(time * .1) * .1); letter.rotation.z = .07 + Math.sin(time * .28) * .05; }
    if (lo > .5 && !letter.userData.up) { letter.userData.up = true; ripple(letter.position.x, letter.position.z, 1.4); } else if (lo < .2) letter.userData.up = false;
    if (p > .8 && time - ripT > 2.6) { ripT = time; ripple(rnd(-5, 5), rnd(-3.5, 3.5), .6); }

    const fp = flies.geometry.attributes.position.array;
    for (let i = 0; i < fp.length; i += 3) { fp[i] = flyBase[i] + Math.sin(time * .6 + i) * .5; fp[i + 1] = flyBase[i + 1] + Math.sin(time * .9 + i * 1.7) * .35; fp[i + 2] = flyBase[i + 2] + Math.cos(time * .5 + i * .6) * .5; }
    flies.geometry.attributes.position.needsUpdate = true;
    flies.material.opacity = .35 + .6 * (.5 + .5 * Math.sin(time * 1.4));

    const stage = time < 2 ? -1 : sp < .135 ? 0 : sp < .2 ? -1 : sp < .36 ? 1 : sp < .4 ? -1 : sp < .535 ? 2 : sp < .665 ? -1 : sp < .835 ? 3 : sp < .893 ? -1 : 4;
    beats.forEach((b) => b.classList.toggle('on', +b.dataset.at === stage));
    const near = sp < .17 ? 0 : sp < .37 ? 1 : sp < .59 ? 2 : sp < .865 ? 3 : 4;
    if (near !== lastStage) { lastStage = near; root.classList.toggle('at-end', near === 4); dots.forEach((d, i) => { d.classList.toggle('is', i === near); if (i === near) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); }); }

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  // вход через Google: тот же проект, что у игры; после входа Google возвращает прямо в игру
  const SB_URL = 'https://tmxjchonkkreltfqvucu.supabase.co', SB_KEY = 'sb_publishable_7-P-0DvGLco7W9PbTOcWxA_a5OVFlmx', GAME = 'https://myceliummmm-sketch.github.io/obitel/app/';
  const gbtn = document.getElementById('google'), gmsg = document.getElementById('join-msg');
  gbtn.addEventListener('click', async () => {
    gbtn.disabled = true; gbtn.querySelector('span').textContent = 'Открываем Google…'; gmsg.textContent = '';
    try {
      await fetch(SB_URL + '/auth/v1/health', { headers: { apikey: SB_KEY }, signal: AbortSignal.timeout(6000) }); // сервер входа жив?
      const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm');
      const sb = createClient(SB_URL, SB_KEY, { auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: false } });
      const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: GAME, queryParams: { prompt: 'select_account' } } });
      if (error) throw error;
    } catch (err) {
      gbtn.disabled = false; gbtn.querySelector('span').textContent = 'Войти через Google и играть';
      gmsg.textContent = 'Вход сейчас недоступен. Играть можно и без него.';
    }
  });
  beats.forEach((b) => { const para = b.querySelector('p'); let i = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) { const f = document.createDocumentFragment(); n.textContent.split(/( )/).forEach((w) => { if (w === ' ' || w === '') { if (w) f.append(' '); return; } const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = w; f.append(s); }); n.replaceWith(f); }
      else if (n.nodeType === 1) walk(n);
    });
    walk(para); b.style.setProperty('--n', i);
  });
  window.__flight = { get p() { return sp; }, set p(v) { sp = pT = v; } };
  root.classList.add('ready'); root.dataset.motion = 'ready';
  requestAnimationFrame(frame);
}
