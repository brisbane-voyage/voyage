/* ---------- Phonimon 3D：three.js 立體角色（原創，依 assets/monsters 定稿） ----------
   用法：在頁面放 <div class="mon-stage" data-mon="vox"></div>，本檔會自動掛上 3D 角色。
   data-mon：vox / quinta / silente / krash / tensor / relativa / inverto / harbour
   data-island="1" 角色站在小島上；data-react="1" 答對答錯會有反應；data-mood="cheer|sigh" 一出現就做的動作。
   全部角色共用一個 WebGL，畫到各自的小畫布上；不在畫面上的不畫，省電不卡。
   沒有 WebGL 的手機保留原本的內容（.fb），功能不受影響。 */
import * as THREE from "./vendor/three.module.min.js";

const OUTLINE = 0x0b1324;
const RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 共用材質與形狀 ---------- */
let GRAD = null;
function grad() {
  if (GRAD) return GRAD;
  const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  GRAD = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter;
  GRAD.needsUpdate = true;
  return GRAD;
}
function toon(color, o = {}) {
  return new THREE.MeshToonMaterial({
    color, gradientMap: grad(), emissive: o.e || 0x000000, emissiveIntensity: o.ei ?? 1,
    vertexColors: !!o.vc, transparent: o.op != null, opacity: o.op ?? 1,
  });
}
const OUT_CACHE = {};
function outMat(w) {
  const k = w.toFixed(4);
  if (OUT_CACHE[k]) return OUT_CACHE[k];
  return (OUT_CACHE[k] = new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(OUTLINE) }, w: { value: w } },
    vertexShader: "uniform float w;void main(){vec3 p=position+normal*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}",
    fragmentShader: "uniform vec3 c;void main(){gl_FragColor=vec4(c,1.0);}",
    side: THREE.BackSide,
  }));
}
const GEO = {};
const SPH = () => GEO.s || (GEO.s = new THREE.SphereGeometry(1, 24, 16));
const CONE = () => GEO.c || (GEO.c = new THREE.ConeGeometry(1, 1, 24));
const CYL = () => GEO.y || (GEO.y = new THREE.CylinderGeometry(1, 1, 1, 20));
const BOX = () => GEO.b || (GEO.b = new THREE.BoxGeometry(1, 1, 1));
const CAP = () => GEO.p || (GEO.p = new THREE.CapsuleGeometry(1, 1.2, 6, 16));

/* mesh(形狀, 顏色或材質, {p 位置, s 縮放, r 旋轉, ow 描邊粗細(世界單位, 0=不描), e 發光色}) */
function mesh(geo, color, o = {}) {
  const m = new THREE.Mesh(geo, color && color.isMaterial ? color : toon(color, o));
  if (o.p) m.position.set(...o.p);
  if (o.s) m.scale.set(...o.s);
  if (o.r) m.rotation.set(...o.r);
  const ow = o.ow ?? 0.032;
  if (ow > 0) {
    const s = o.s ? (Math.abs(o.s[0]) + Math.abs(o.s[1]) + Math.abs(o.s[2])) / 3 : 1;
    m.add(new THREE.Mesh(geo, outMat(ow / s)));
  }
  return m;
}
function glow(geo, color, o = {}) {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: o.op != null, opacity: o.op ?? 1 }));
  if (o.p) m.position.set(...o.p);
  if (o.s) m.scale.set(...o.s);
  if (o.r) m.rotation.set(...o.r);
  return m;
}
/* 眼睛：白眼球＋虹膜＋瞳孔＋亮點，回傳 group（scale.y 可眨眼） */
function eye(r, iris) {
  const g = new THREE.Group();
  g.add(mesh(SPH(), 0xffffff, { s: [r, r * 1.15, r * 0.62], ow: 0.026 }));
  g.add(mesh(SPH(), iris, { s: [r * 0.66, r * 0.78, r * 0.3], p: [0, -r * 0.05, r * 0.42], ow: 0 }));
  g.add(mesh(SPH(), 0x0a0f1c, { s: [r * 0.34, r * 0.42, r * 0.2], p: [0, -r * 0.05, r * 0.58], ow: 0 }));
  g.add(glow(SPH(), 0xffffff, { s: [r * 0.17, r * 0.17, r * 0.1], p: [-r * 0.22, r * 0.25, r * 0.66] }));
  g.add(glow(SPH(), 0xffffff, { s: [r * 0.08, r * 0.08, r * 0.05], p: [r * 0.2, -r * 0.25, r * 0.64] }));
  return g;
}
/* 文字貼紙（字母、時態字等） */
function label(txt, color, h = 0.4, o = {}) {
  const c = document.createElement("canvas");
  const fs = 96, pad = 18;
  const x = c.getContext("2d");
  x.font = `900 ${fs}px Nunito, "PingFang TC", sans-serif`;
  const w = Math.ceil(x.measureText(txt).width) + pad * 2;
  c.width = w; c.height = fs + pad * 2;
  x.font = `900 ${fs}px Nunito, "PingFang TC", sans-serif`;
  x.textAlign = "center"; x.textBaseline = "middle";
  x.lineJoin = "round"; x.lineWidth = 16; x.strokeStyle = o.stroke || "#0b1324";
  x.strokeText(txt, w / 2, c.height / 2 + 4);
  x.fillStyle = color; x.fillText(txt, w / 2, c.height / 2 + 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.scale.set(h * w / c.height, h, 1);
  if (o.p) s.position.set(...o.p);
  return s;
}
/* 變粗變細的管子（尾巴、蛇身），顏色由 c0 漸變到 c1 */
function taper(points, rf, c0, c1, ow = 0.03) {
  const curve = new THREE.CatmullRomCurve3(points);
  const TS = 48, RS = 16;
  const geo = new THREE.TubeGeometry(curve, TS, 1, RS, false);
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  const col = new Float32Array(pos.count * 3);
  const a = new THREE.Color(c0), b = new THREE.Color(c1), tmp = new THREE.Color();
  for (let i = 0; i <= TS; i++) {
    const t = i / TS, P = curve.getPointAt(t), r = rf(t);
    tmp.copy(a).lerp(b, t);
    for (let j = 0; j <= RS; j++) {
      const k = i * (RS + 1) + j;
      pos.setXYZ(k, P.x + nor.getX(k) * r, P.y + nor.getY(k) * r, P.z + nor.getZ(k) * r);
      col[k * 3] = tmp.r; col[k * 3 + 1] = tmp.g; col[k * 3 + 2] = tmp.b;
    }
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.computeBoundingSphere();
  const m = new THREE.Mesh(geo, toon(0xffffff, { vc: true }));
  if (ow) m.add(new THREE.Mesh(geo, outMat(ow)));
  return m;
}
function shadowTex() {
  if (GEO.st) return GEO.st;
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d"); const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, "rgba(8,20,40,.45)"); g.addColorStop(1, "rgba(8,20,40,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return (GEO.st = new THREE.CanvasTexture(c));
}
function sparkle(color, size) {
  const g = new THREE.OctahedronGeometry(1, 0);
  const m = glow(g, color, { s: [size * 0.5, size, size * 0.5] });
  m.userData.b = m.scale.clone();
  return m;
}
const blinker = () => ({ next: 1 + Math.random() * 3, until: 0 });
function doBlink(st, t, eyes) {
  if (t > st.next) { st.until = t + 0.13; st.next = t + 2.2 + Math.random() * 3; }
  const v = t < st.until ? 0.12 : 1;
  eyes.forEach((e) => (e.scale.y = v));
}

/* ---------- 角色 ---------- */
const BUILD = {};

/* 01 聲紋狐 VOX：深藍狐狸、奶油色肚子、藍色火焰尾巴＋字母 A */
BUILD.vox = () => {
  const R = new THREE.Group();
  const NAVY = 0x253354, CREAM = 0xf6e7c9, BLUE = 0x2f7bff, NEON = 0x6fc2ff;
  const body = new THREE.Group(); R.add(body);
  body.add(mesh(SPH(), NAVY, { s: [0.52, 0.6, 0.48], p: [0, 0.72, 0] }));
  body.add(mesh(SPH(), CREAM, { s: [0.33, 0.44, 0.2], p: [0, 0.7, 0.33], ow: 0.02 }));
  for (const sx of [-1, 1]) body.add(glow(BOX(), NEON, { s: [0.035, 0.15, 0.02], p: [sx * 0.045, 0.72, 0.52], r: [0, 0, sx * 0.55] }));
  for (const sx of [-1, 1]) {
    body.add(mesh(SPH(), NAVY, { s: [0.24, 0.28, 0.3], p: [sx * 0.34, 0.36, -0.05] }));
    body.add(mesh(CAP(), NAVY, { s: [0.11, 0.13, 0.11], p: [sx * 0.17, 0.27, 0.25] }));
    body.add(mesh(SPH(), CREAM, { s: [0.14, 0.08, 0.17], p: [sx * 0.17, 0.06, 0.31], ow: 0.022 }));
  }
  const head = new THREE.Group(); head.position.set(0, 1.4, 0.06); R.add(head);
  head.add(mesh(SPH(), NAVY, { s: [0.58, 0.49, 0.5] }));
  for (const sx of [-1, 1]) head.add(mesh(CONE(), NAVY, { s: [0.11, 0.3, 0.08], p: [sx * 0.6, -0.14, 0.02], r: [0, 0, -sx * 1.95] }));
  head.add(mesh(SPH(), CREAM, { s: [0.25, 0.17, 0.2], p: [0, -0.17, 0.38], ow: 0.02 }));
  head.add(mesh(SPH(), 0x111a2e, { s: [0.06, 0.045, 0.05], p: [0, -0.08, 0.57], ow: 0 }));
  head.add(mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 20, Math.PI), 0x111a2e, { p: [0, -0.19, 0.56], r: [0, 0, Math.PI], ow: 0 }));
  for (const sx of [-1, 1]) head.add(mesh(CONE(), 0xffffff, { s: [0.022, 0.06, 0.022], p: [sx * 0.05, -0.26, 0.55], r: [Math.PI, 0, 0], ow: 0.01 }));
  const ears = [];
  for (const sx of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(sx * 0.3, 0.36, -0.02); e.rotation.z = -sx * 0.32;
    e.add(mesh(CONE(), NAVY, { s: [0.18, 0.4, 0.13], p: [0, 0.16, 0] }));
    e.add(mesh(CONE(), BLUE, { s: [0.1, 0.26, 0.05], p: [0, 0.13, 0.09], ow: 0, e: 0x1a4fd6, ei: 0.6 }));
    head.add(e); ears.push(e);
  }
  const eyes = [];
  for (const sx of [-1, 1]) {
    const e = eye(0.135, BLUE); e.position.set(sx * 0.2, 0.04, 0.37); e.rotation.y = sx * 0.28; head.add(e); eyes.push(e);
    head.add(mesh(BOX(), 0x111a2e, { s: [0.14, 0.028, 0.03], p: [sx * 0.2, 0.22, 0.42], r: [0, sx * 0.25, sx * 0.22], ow: 0 }));
    for (const k of [0, 1]) head.add(glow(BOX(), NEON, { s: [0.2, 0.018, 0.018], p: [sx * 0.47, -0.1 - k * 0.07, 0.24], r: [0, -sx * 0.5, sx * (k ? -0.12 : 0.08)] }));
  }
  for (const sx of [-1, 1]) head.add(glow(BOX(), NEON, { s: [0.03, 0.12, 0.02], p: [sx * 0.04, 0.32, 0.43], r: [-0.5, 0, sx * 0.6] }));
  const tail = new THREE.Group(); tail.position.set(0.15, 0.42, -0.36); R.add(tail);
  const pts = [[0, 0, 0], [0.32, 0.16, -0.18], [0.58, 0.6, -0.16], [0.62, 1.12, 0], [0.48, 1.5, 0.08]].map((p) => new THREE.Vector3(...p));
  tail.add(taper(pts, (t) => 0.08 + 0.17 * Math.sin(Math.PI * Math.min(1, t * 1.05)) * (1 - t * 0.35), 0x1a4fd6, 0x9fe0ff));
  const tip = mesh(CONE(), 0xbfeaff, { s: [0.11, 0.36, 0.11], p: [0.44, 1.66, 0.1], r: [0, 0, 0.35], e: 0x3d9bff, ei: 0.35 });
  tail.add(tip);
  const A = label("A", "#ffffff", 0.42, { p: [0.9, 0.95, 0.25] }); tail.add(A);
  const sp = [sparkle(0x9fe0ff, 0.09), sparkle(0x9fe0ff, 0.06), sparkle(0xffffff, 0.05)];
  sp[0].position.set(-0.75, 1.0, 0.2); sp[1].position.set(0.95, 1.65, 0.1); sp[2].position.set(-0.55, 1.95, 0); sp.forEach((s) => R.add(s));
  const bl = blinker(); let twitch = 2;
  return {
    root: R,
    tick(t) {
      body.scale.y = 1 + 0.025 * Math.sin(t * 2.4);
      head.position.y = 1.4 + 0.02 * Math.sin(t * 2.4 - 0.4);
      head.rotation.z = 0.07 * Math.sin(t * 1.1);
      head.rotation.x = 0.05 * Math.sin(t * 0.8);
      tail.rotation.z = 0.12 * Math.sin(t * 2.1);
      tail.rotation.y = 0.25 * Math.sin(t * 1.4);
      tip.scale.y = 0.36 * (1 + 0.15 * Math.sin(t * 9));
      A.position.y = 0.95 + 0.06 * Math.sin(t * 2);
      sp.forEach((s, i) => { s.rotation.y = t * (1.5 + i); const k = 0.7 + 0.3 * Math.sin(t * 3 + i * 2); s.scale.set(s.userData.b.x * k, s.userData.b.y * k, s.userData.b.z * k); });
      if (t > twitch) { twitch = t + 3 + Math.random() * 4; }
      const ph = twitch - t;
      ears.forEach((e, i) => (e.rotation.x = ph > 2.8 ? 0.35 * Math.sin((3.2 - ph) * 20) * (i ? 1 : -1) : 0));
      doBlink(bl, t, eyes);
    },
  };
};

/* 02 五音鯊 QUINTA：深藍鯊魚，背上五片 a e i o u 彩色背鰭 */
BUILD.quinta = () => {
  const R = new THREE.Group();
  const NAVY = 0x263652;
  const body = new THREE.Group(); body.position.y = 0.85; R.add(body);
  body.add(mesh(SPH(), NAVY, { s: [1.05, 0.44, 0.44] }));
  body.add(mesh(SPH(), 0xf2f6fb, { s: [0.85, 0.27, 0.36], p: [0.1, -0.16, 0], ow: 0.02 }));
  body.add(glow(BOX(), 0x6fc2ff, { s: [0.9, 0.025, 0.02], p: [0.05, 0.12, 0.4], r: [0, 0, -0.05] }));
  body.add(glow(BOX(), 0x6fc2ff, { s: [0.9, 0.025, 0.02], p: [0.05, 0.12, -0.4], r: [0, 0, -0.05] }));
  const COL = ["#ff6b4a", "#ffc94a", "#3ed08a", "#3d8bff", "#a86bff"], L = ["a", "e", "i", "o", "u"];
  const fins = [];
  COL.forEach((c, i) => {
    const x = -0.42 + i * 0.22, h = 0.46 + 0.12 * Math.sin((i / 4) * Math.PI);
    const f = new THREE.Group(); f.position.set(x, 0.36, 0); f.rotation.z = 0.12;
    f.add(mesh(CONE(), new THREE.Color(c).getHex(), { s: [0.12, h, 0.06], p: [0, h / 2, 0] }));
    f.add(label(L[i], "#ffffff", 0.3, { p: [0, h * 0.4, 0.1] }));
    body.add(f); fins.push(f);
  });
  for (const sz of [-1, 1]) body.add(mesh(CONE(), NAVY, { s: [0.12, 0.38, 0.05], p: [0.15, -0.32, sz * 0.3], r: [sz * 0.5, 0, -2.1] }));
  const tail = new THREE.Group(); tail.position.set(-1.0, 0, 0); body.add(tail);
  tail.add(mesh(CONE(), NAVY, { s: [0.2, 0.62, 0.06], p: [-0.18, 0.28, 0], r: [0, 0, 0.75] }));
  tail.add(mesh(CONE(), NAVY, { s: [0.16, 0.42, 0.06], p: [-0.12, -0.2, 0], r: [0, 0, 2.4] }));
  const eyes = [];
  for (const sz of [-1, 1]) { const e = eye(0.11, 0xff7a3d); e.position.set(0.66, 0.08, sz * 0.31); e.rotation.y = sz > 0 ? 0.9 : Math.PI - 0.9; body.add(e); eyes.push(e); }
  for (let i = 0; i < 6; i++) for (const sz of [-1, 1]) body.add(mesh(CONE(), 0xffffff, { s: [0.03, 0.07, 0.03], p: [0.98 - i * 0.07, -0.08, sz * (0.2 - i * 0.012)], r: [Math.PI, 0, 0], ow: 0.008 }));
  const bl = blinker();
  return {
    root: R,
    tick(t) {
      body.position.y = 0.85 + 0.05 * Math.sin(t * 1.8);
      body.rotation.y = 0.1 * Math.sin(t * 2.2);
      body.rotation.z = 0.05 * Math.sin(t * 1.3);
      tail.rotation.y = 0.45 * Math.sin(t * 4.4);
      fins.forEach((f, i) => (f.rotation.z = 0.12 + 0.12 * Math.sin(t * 3 - i * 0.7)));
      doBlink(bl, t, eyes);
    },
  };
};

/* 共用：一節一節的長身體（魔E鰻、連結蛇） */
function chain(n, r0, r1, c0, c1) {
  const segs = [], a = new THREE.Color(c0), b = new THREE.Color(c1);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), r = r0 + (r1 - r0) * t;
    const c = a.clone().lerp(b, t).getHex();
    const m = mesh(SPH(), c, { s: [r, r, r], ow: 0.028 });
    segs.push(m);
  }
  return segs;
}

/* 03 魔E鰻 SILENT E：藍色長鰻，尾巴頂著橘色的 e */
BUILD.silente = () => {
  const R = new THREE.Group();
  const N = 20, segs = chain(N, 0.3, 0.17, 0x2457d6, 0x8fd0ff);
  segs.forEach((s) => R.add(s));
  const head = new THREE.Group(); R.add(head);
  head.add(mesh(SPH(), 0x2457d6, { s: [0.34, 0.3, 0.3] }));
  const eyes = [];
  { const e = eye(0.13, 0xff7a3d); e.position.set(0.12, 0.08, 0.24); e.rotation.y = 0.3; head.add(e); eyes.push(e); }
  { const e = eye(0.1, 0xff7a3d); e.position.set(-0.12, 0.1, 0.24); e.rotation.y = -0.2; head.add(e); eyes.push(e); }
  head.add(mesh(new THREE.TorusGeometry(0.08, 0.016, 8, 16, Math.PI), 0x0b1324, { p: [0.02, -0.12, 0.27], r: [0, 0, Math.PI], ow: 0 }));
  const E = new THREE.Group(); R.add(E);
  E.add(mesh(SPH(), 0xff6a3d, { s: [0.26, 0.26, 0.26], e: 0xff6a3d, ei: 0.15 }));
  E.add(label("e", "#ffffff", 0.42, { p: [0, 0.02, 0.27], stroke: "#a33612" }));
  const tags = [label("sh", "#8ff0b8", 0.3), label("ch", "#8ff0b8", 0.3), label("th", "#8ff0b8", 0.3)];
  tags.forEach((s) => R.add(s));
  const bl = blinker();
  const place = (t) => {
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const x = -1.05 + u * 2.1;
      const y = 0.95 + 0.42 * Math.sin(u * 5.2 - t * 2.4) * (0.4 + u * 0.6) + u * 0.25;
      const z = 0.2 * Math.cos(u * 4 - t * 1.5);
      segs[i].position.set(x, y, z);
    }
    head.position.copy(segs[0].position).add(new THREE.Vector3(-0.12, 0.04, 0.05));
    head.rotation.z = 0.25 * Math.sin(t * 2.4);
    E.position.copy(segs[N - 1].position).add(new THREE.Vector3(0.22, 0.18, 0));
    tags.forEach((s, i) => s.position.copy(segs[6 + i * 4].position).add(new THREE.Vector3(0, -0.36, 0.25)));
  };
  place(0);
  return { root: R, tick(t) { place(t); E.rotation.y = 0.5 * Math.sin(t * 1.6); doBlink(bl, t, eyes); } };
};

/* 04 碎音蟹 KRASH：六角形殼的螃蟹，殼上寫 str，綠色腳 */
BUILD.krash = () => {
  const R = new THREE.Group();
  const NAVY = 0x23314f, GREEN = 0x2fbf71;
  const body = new THREE.Group(); body.position.y = 0.72; R.add(body);
  const geo6 = new THREE.CylinderGeometry(1, 0.92, 1, 6);
  body.add(mesh(geo6, NAVY, { s: [0.72, 0.42, 0.52], r: [Math.PI / 2, Math.PI / 6, 0] }));
  body.add(glow(new THREE.TorusGeometry(0.4, 0.03, 6, 6), GREEN, { p: [0, 0, 0.23], s: [1.2, 0.95, 1], r: [0, 0, 0] }));
  body.add(label("str", "#b9ffdc", 0.34, { p: [0, 0.02, 0.32] }));
  const eyes = [];
  for (const sx of [-1, 1]) {
    body.add(mesh(CYL(), NAVY, { s: [0.035, 0.38, 0.035], p: [sx * 0.28, 0.5, 0], ow: 0.015 }));
    const e = eye(0.13, GREEN); e.position.set(sx * 0.3, 0.74, 0.04); body.add(e); eyes.push(e);
  }
  const legs = [];
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
    const g = new THREE.Group(); g.position.set(sx * 0.55, -0.1, -0.12 + i * 0.12);
    g.add(mesh(CYL(), GREEN, { s: [0.03, 0.55, 0.03], p: [sx * 0.18, -0.16, 0], r: [0, 0, sx * 0.95], ow: 0.012 }));
    g.add(mesh(CYL(), GREEN, { s: [0.028, 0.42, 0.028], p: [sx * 0.42, -0.42, 0], r: [0, 0, -sx * 0.15], ow: 0.012 }));
    body.add(g); legs.push(g);
  }
  const claws = [], jaws = [];
  for (const sx of [-1, 1]) {
    const claw = new THREE.Group(); claw.position.set(sx * 0.72, 0.12, 0.18); body.add(claw); claws.push(claw);
    claw.add(mesh(CYL(), GREEN, { s: [0.05, 0.3, 0.05], p: [sx * 0.1, 0.12, 0], r: [0, 0, -sx * 0.8], ow: 0.014 }));
    claw.add(mesh(SPH(), NAVY, { s: [0.16, 0.12, 0.1], p: [sx * 0.24, 0.3, 0] }));
    const jaw = mesh(CONE(), NAVY, { s: [0.08, 0.26, 0.06], p: [sx * 0.3, 0.46, 0], r: [0, 0, -sx * 0.3] });
    claw.add(jaw, mesh(CONE(), NAVY, { s: [0.07, 0.22, 0.05], p: [sx * 0.4, 0.38, 0], r: [0, 0, -sx * 1.2] }));
    jaws.push([jaw, sx]);
  }
  const bl = blinker();
  return {
    root: R,
    tick(t) {
      body.position.x = 0.12 * Math.sin(t * 2);
      body.position.y = 0.72 + 0.03 * Math.abs(Math.sin(t * 4));
      legs.forEach((g, i) => (g.rotation.x = 0.25 * Math.sin(t * 8 + i * 1.3)));
      jaws.forEach(([j, sx], i) => (j.rotation.z = -sx * (0.3 + 0.3 * Math.max(0, Math.sin(t * 3 + i)))));
      claws.forEach((c, i) => (c.rotation.z = 0.15 * Math.sin(t * 1.5 + i * 2)));
      doBlink(bl, t, eyes);
    },
  };
};

/* 05 時態龜 TENSOR：殼分三塊 PAST（金）NOW（白）WILL（藍） */
BUILD.tensor = () => {
  const R = new THREE.Group();
  const NAVY = 0x23314f;
  const shell = new THREE.Group(); shell.position.y = 0.42; R.add(shell);
  const cols = [0xf0b43c, 0xeef3fb, 0x3d7cf0], names = ["PAST", "NOW", "WILL"], tc = ["#ffe39a", "#ffffff", "#bcd6ff"];
  /* 殼由左到右：過去（金）→ 現在（白）→ 未來（藍），像一條時間線 */
  const cuts = [0, 1.08, 2.06, Math.PI];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.SphereGeometry(1, 32, 12, 0, Math.PI, cuts[i], cuts[i + 1] - cuts[i]);
    g.rotateX(-Math.PI / 2); g.rotateY(Math.PI / 2);
    shell.add(mesh(g, cols[i], { s: [0.98, 0.7, 0.82] }));
  }
  shell.add(mesh(new THREE.TorusGeometry(1, 0.06, 10, 48), NAVY, { s: [0.99, 0.84, 1], r: [Math.PI / 2, 0, 0] }));
  [[-0.58, 0.48], [0, 0.62], [0.58, 0.48]].forEach((p, i) => shell.add(label(names[i], tc[i], 0.22, { p: [p[0], p[1] - 0.04, 0.74] })));
  const head = new THREE.Group(); head.position.set(0.95, 0.4, 0.42); head.rotation.y = 0.7; R.add(head);
  head.add(mesh(SPH(), NAVY, { s: [0.3, 0.26, 0.26] }));
  const eyes = [];
  for (const sx of [-1, 1]) { const e = eye(0.12, 0xff7a3d); e.position.set(sx * 0.13, 0.06, 0.2); e.rotation.y = sx * 0.2; head.add(e); eyes.push(e); }
  head.add(mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 16, Math.PI), 0x0b1324, { p: [0, -0.1, 0.24], r: [0, 0, Math.PI], ow: 0 }));
  const legs = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const l = mesh(CAP(), NAVY, { s: [0.12, 0.09, 0.12], p: [sx * 0.62, 0.14, sz * 0.45] }); R.add(l); legs.push(l);
  }
  R.add(mesh(CONE(), NAVY, { s: [0.08, 0.22, 0.08], p: [-1.0, 0.25, 0], r: [0, 0, 1.9] }));
  const bl = blinker();
  return {
    root: R,
    tick(t) {
      head.position.x = 0.95 + 0.06 * Math.sin(t * 1.6);
      head.rotation.y = 0.7 + 0.25 * Math.sin(t * 0.9);
      shell.position.y = 0.42 + 0.025 * Math.sin(t * 1.6 + 1);
      legs.forEach((l, i) => (l.position.y = 0.14 + 0.025 * Math.max(0, Math.sin(t * 3 + i * 1.6))));
      doBlink(bl, t, eyes);
    },
  };
};

/* 06 連結蛇 RELATIVA：綠色長蛇，身上套著 who 圈圈（關係代名詞） */
BUILD.relativa = () => {
  const R = new THREE.Group();
  const N = 22, segs = chain(N, 0.22, 0.1, 0x22a862, 0x9ff2c4);
  segs.forEach((s) => R.add(s));
  const head = new THREE.Group(); R.add(head);
  head.add(mesh(SPH(), 0x22a862, { s: [0.33, 0.26, 0.3] }));
  const eyes = [];
  for (const sx of [-1, 1]) { const e = eye(0.1, 0x2fbf71); e.position.set(sx * 0.13, 0.12, 0.2); e.rotation.y = sx * 0.3; head.add(e); eyes.push(e); }
  const tongue = new THREE.Group(); tongue.position.set(0, -0.06, 0.3); head.add(tongue);
  tongue.add(glow(BOX(), 0xff6a3d, { s: [0.025, 0.025, 0.18], p: [0, 0, 0.09] }));
  for (const sx of [-1, 1]) tongue.add(glow(BOX(), 0xff6a3d, { s: [0.02, 0.02, 0.08], p: [sx * 0.025, 0, 0.2], r: [0, sx * 0.5, 0] }));
  const ring = new THREE.Group(); R.add(ring);
  ring.add(mesh(new THREE.TorusGeometry(0.24, 0.05, 12, 32), 0xeafff2, {}));
  ring.add(label("who", "#ffffff", 0.3, { p: [0, 0.4, 0] }));
  const bl = blinker();
  const place = (t) => {
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), x = 1.0 - u * 2.1;
      const y = 0.55 + 0.32 * Math.sin(u * 6.5 - t * 2.2) * (1 - u * 0.3);
      const z = 0.22 * Math.cos(u * 5 - t * 1.4);
      segs[i].position.set(x, y, z);
    }
    head.position.copy(segs[0].position).add(new THREE.Vector3(0.12, 0.1, 0.05));
    head.rotation.y = 0.5 + 0.2 * Math.sin(t * 1.2);
    ring.position.copy(segs[10].position);
    ring.rotation.y = Math.PI / 2 + 0.3 * Math.sin(t);
  };
  place(0);
  return {
    root: R,
    tick(t) { place(t); tongue.scale.z = Math.sin(t * 6) > 0.6 ? 1 : 0.01; doBlink(bl, t, eyes); },
  };
};

/* 07 倒裝魟 INVERTO：綠色魟魚、兩隻小角、會拍翅 */
BUILD.inverto = () => {
  const R = new THREE.Group();
  const GREEN = 0x34c47a, DARK = 0x1c8a52;
  const body = new THREE.Group(); body.position.y = 0.85; body.rotation.x = 0.5; R.add(body);
  const wings = [];
  for (const side of [1, -1]) {
    const w = new THREE.Group(); w.position.x = side * 0.3; body.add(w);
    const g = new THREE.SphereGeometry(1, 24, 12, side > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI);
    w.add(mesh(g, GREEN, { s: [0.95, 0.13, 0.62] }));
    wings.push([w, side]);
  }
  body.add(mesh(SPH(), GREEN, { s: [0.62, 0.22, 0.78] }));
  body.add(mesh(SPH(), 0xdcf7e8, { s: [0.5, 0.1, 0.6], p: [0, -0.14, 0.05], ow: 0.015 }));
  for (const sx of [-1, 1]) body.add(mesh(CONE(), DARK, { s: [0.09, 0.34, 0.07], p: [sx * 0.5, 0.2, 0.5], r: [0.3, 0, -sx * 0.5] }));
  const eyes = [];
  for (const sx of [-1, 1]) { const e = eye(0.14, DARK); e.position.set(sx * 0.2, 0.17, 0.5); e.rotation.x = -0.6; body.add(e); eyes.push(e); }
  body.add(mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 16, Math.PI), 0x0b1324, { p: [0, 0.06, 0.76], r: [-0.3, 0, Math.PI], ow: 0 }));
  const tail = taper([[0, 0, -0.6], [0.05, -0.05, -1.0], [-0.1, -0.15, -1.4], [0.1, -0.3, -1.75]].map((p) => new THREE.Vector3(...p)), (t) => 0.04 * (1 - t) + 0.008, 0x1c8a52, 0x6fe0a5, 0.015);
  body.add(tail);
  const bl = blinker();
  return {
    root: R,
    tick(t) {
      const f = 0.32 * Math.sin(t * 2.6);
      wings.forEach(([w, s]) => (w.rotation.z = s * f));
      body.position.y = 0.85 + 0.12 * Math.sin(t * 2.6 + 1.2);
      tail.rotation.y = 0.3 * Math.sin(t * 1.8);
      doBlink(bl, t, eyes);
    },
  };
};

/* 08 聯盟鯨 HARBOUR：白色大鯨魚，背上有布里斯本的城市天際線和橋 */
BUILD.harbour = () => {
  const R = new THREE.Group();
  const WHITE = 0xeef3fb, BLUE = 0x3d7cf0;
  const body = new THREE.Group(); body.position.y = 0.78; R.add(body);
  body.add(mesh(SPH(), WHITE, { s: [1.15, 0.6, 0.62] }));
  body.add(mesh(SPH(), 0xd5e3f5, { s: [0.95, 0.34, 0.5], p: [0.1, -0.28, 0], ow: 0.02 }));
  const city = new THREE.Group(); city.position.set(-0.05, 0.45, 0); body.add(city);
  [[-0.42, 0.22], [-0.27, 0.34], [-0.11, 0.28], [0.05, 0.46], [0.2, 0.3], [0.34, 0.38], [0.48, 0.2]].forEach(([x, h], i) =>
    city.add(mesh(BOX(), i % 2 ? BLUE : 0x2a5fc4, { s: [0.12, h, 0.14], p: [x, h / 2, 0], ow: 0.018 })));
  city.add(mesh(new THREE.TorusGeometry(0.42, 0.025, 8, 32, Math.PI), 0xf3c640, { p: [0.03, 0.02, 0.12], ow: 0.012, e: 0xf3c640, ei: 0.2 }));
  const tail = new THREE.Group(); tail.position.set(-1.1, 0.05, 0); body.add(tail);
  tail.add(mesh(CONE(), WHITE, { s: [0.3, 0.6, 0.06], p: [-0.25, 0.2, 0], r: [0, 0, 1.0] }));
  tail.add(mesh(CONE(), WHITE, { s: [0.26, 0.5, 0.06], p: [-0.2, -0.18, 0], r: [0, 0, 2.2] }));
  for (const sz of [-1, 1]) body.add(mesh(CONE(), WHITE, { s: [0.14, 0.42, 0.05], p: [0.35, -0.38, sz * 0.48], r: [sz * 0.6, 0, -2.3] }));
  const eyes = [];
  for (const sz of [-1, 1]) { const e = eye(0.11, BLUE); e.position.set(0.78, 0.0, sz * 0.4); e.rotation.y = sz > 0 ? 0.7 : Math.PI - 0.7; body.add(e); eyes.push(e); }
  body.add(mesh(new THREE.TorusGeometry(0.4, 0.015, 8, 24, 1.2), 0x0b1324, { p: [0.62, -0.05, 0], r: [Math.PI / 2, 0, -0.9], ow: 0 }));
  body.add(label("BRISBANE", "#2a5fc4", 0.2, { p: [0.1, -0.12, 0.78], stroke: "#ffffff" }));
  const spout = new THREE.Group(); spout.position.set(0.25, 0.62, 0); body.add(spout);
  for (const sx of [-1, 1]) spout.add(taper([[0, 0, 0], [sx * 0.05, 0.3, 0], [sx * 0.25, 0.5, 0], [sx * 0.45, 0.42, 0]].map((p) => new THREE.Vector3(...p)), (t) => 0.035 * (1 - t * 0.6), 0x6fc2ff, 0xd6f2ff, 0.012));
  const bl = blinker();
  return {
    root: R,
    tick(t) {
      body.position.y = 0.78 + 0.05 * Math.sin(t * 1.4);
      body.rotation.z = 0.05 * Math.sin(t * 1.1);
      tail.rotation.z = 0.25 * Math.sin(t * 2.2);
      spout.scale.y = 0.7 + 0.3 * Math.abs(Math.sin(t * 1.7));
      doBlink(bl, t, eyes);
    },
  };
};

/* 小島台座（地圖主畫面 VOX 站的地方） */
function island() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(1.0, 0.72, 0.42, 40), 0xd9a95e, { p: [0, -0.24, 0], ow: 0.028 }));
  g.add(mesh(new THREE.CylinderGeometry(1.02, 1.0, 0.1, 40), 0xf4d898, { p: [0, -0.02, 0], ow: 0.028 }));
  g.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 32), 0x7fd36b, { p: [-0.35, 0.04, -0.25], s: [1, 1, 0.7], ow: 0.02 }));
  const water = glow(new THREE.RingGeometry(1.08, 1.5, 48), 0x8fd3ff, { r: [-Math.PI / 2, 0, 0], p: [0, -0.18, 0], op: 0.55 });
  g.add(water);
  for (let i = 0; i < 3; i++) {
    const s = sparkle(0xffffff, 0.05); s.position.set(Math.cos(i * 2.1) * 1.25, -0.12, Math.sin(i * 2.1) * 1.25); g.add(s);
  }
  g.userData.water = water;
  return g;
}

/* ---------- 舞台：一個角色＋鏡頭＋燈光 ---------- */
const POOL = {};
function take(kind) { const p = POOL[kind]; return p && p.length ? p.pop() : BUILD[kind](); }
function give(kind, m) { (POOL[kind] || (POOL[kind] = [])).push(m); }

class Stage {
  constructor(el) {
    this.el = el; this.kind = el.dataset.mon; this.vis = false; this.ready = false;
    this.cv = document.createElement("canvas"); this.cv.className = "m3";
    this.cv.setAttribute("aria-hidden", "true");
    el.appendChild(this.cv); el.classList.add("m3-on");
    this.ctx = this.cv.getContext("2d");
    this.drag = 0; this.dragV = 0; this.act = null; this.t0 = performance.now() / 1000 - Math.random() * 10;
    this.nextSpin = 5 + Math.random() * 6;
    this.bind();
    if (el.dataset.mood) this.react(el.dataset.mood === "cheer" ? "cheer" : "sigh", 0.25);
  }
  build() {
    const scene = (this.scene = new THREE.Scene());
    scene.add(new THREE.HemisphereLight(0xffffff, 0x3b4f75, 1.5));
    const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(2.5, 4, 3.5); scene.add(key);
    const rim = new THREE.DirectionalLight(0x8fd3ff, 1.4); rim.position.set(-3, 2, -3); scene.add(rim);
    this.pivot = new THREE.Group(); scene.add(this.pivot);
    this.model = take(this.kind);
    const box = new THREE.Box3().setFromObject(this.model.root);
    const c = box.getCenter(new THREE.Vector3());
    this.model.root.position.set(-c.x, -box.min.y, -c.z);
    this.holder = new THREE.Group(); this.holder.add(this.model.root);
    this.pivot.add(this.holder);
    const size = box.getSize(new THREE.Vector3());
    this.h = size.y;
    let floor = 0;
    if (this.el.dataset.island) { this.isle = island(); this.isle.scale.setScalar(Math.max(size.x, size.z) * 0.62); this.pivot.add(this.isle); floor = 0.42 * this.isle.scale.x; this.isle.position.y = 0; }
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.005; sh.scale.set(size.x * 1.1 + 0.4, Math.max(size.z, 0.6) * 1.3 + 0.4, 1);
    this.shadow = sh; this.pivot.add(sh);
    const rh = Math.hypot(size.x, size.z) / 2;
    this.fit = { cy: (size.y + 0.25 * size.y) / 2 - floor * 0.4, rh: Math.max(rh, this.isle ? rh * 1.25 : rh), hh: (size.y * 1.28 + floor) / 2 };
    this.cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    this.ready = true;
  }
  bind() {
    let x0 = 0, y0 = 0, moved = 0, down = false, last = 0;
    this.cv.addEventListener("pointerdown", (e) => { down = true; x0 = last = e.clientX; y0 = e.clientY; moved = 0; });
    this.cv.addEventListener("pointermove", (e) => {
      if (!down) return; const dx = e.clientX - last; last = e.clientX;
      moved = Math.max(moved, Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0));
      this.drag += dx * 0.012; this.dragV = dx * 0.012;
    });
    const up = () => { if (!down) return; down = false; if (moved < 8) { this.react("hop"); window.sfx && sfx.flip && sfx.flip(); } };
    this.cv.addEventListener("pointerup", up); this.cv.addEventListener("pointercancel", () => (down = false));
    this.cv.addEventListener("pointerleave", up);
  }
  react(kind, delay = 0) { this.act = { kind, t: performance.now() / 1000 + delay }; }
  size() {
    const r = this.el.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
    return [w, h];
  }
  frame(now) {
    if (!this.ready) this.build();
    const t = now - this.t0;
    this.model.tick(RM ? t * 0.4 : t);
    /* 自動轉身：左右擺頭看你，偶爾轉一整圈 */
    let yaw = (RM ? 0.25 : 0.55) * Math.sin(t * 0.45) + this.drag;
    if (!this.el.dataset.react && !RM && t > this.nextSpin) {
      const p = (t - this.nextSpin) / 1.4;
      if (p >= 1) { this.nextSpin = t + 8 + Math.random() * 6; this.react("spin"); }
    }
    this.drag *= 0.985; this.dragV *= 0.9;
    let y = 0, sq = 1, rz = 0, extra = 0;
    if (this.act) {
      const p = (now - this.act.t) / ({ hop: 0.6, spin: 1.1, happy: 0.75, cheer: 1.8, sad: 0.8, sigh: 1.6 }[this.act.kind] || 1);
      if (p >= 0 && p < 1) {
        const H = this.h;
        const k = this.act.kind;
        if (k === "hop") { y = Math.sin(Math.PI * p) * 0.28 * H; sq = 1 + 0.12 * Math.sin(Math.PI * 2 * p); }
        if (k === "spin") { extra = Math.PI * 2 * (1 - Math.pow(1 - p, 3)); y = Math.sin(Math.PI * p) * 0.12 * H; }
        if (k === "happy") { y = Math.sin(Math.PI * p) * 0.3 * H; extra = Math.PI * 2 * (1 - Math.pow(1 - p, 3)); }
        if (k === "cheer") { const q = (p * 3) % 1; y = Math.sin(Math.PI * q) * 0.3 * H; extra = p < 0.34 ? Math.PI * 2 * (1 - Math.pow(1 - p * 3, 3)) : 0; }
        if (k === "sad") { rz = 0.18 * Math.sin(p * Math.PI * 6) * (1 - p); sq = 1 - 0.08 * Math.sin(Math.PI * p); }
        if (k === "sigh") { sq = 1 - 0.12 * Math.sin(Math.PI * Math.min(1, p * 1.5)); rz = 0.1 * Math.sin(p * Math.PI * 2) * (1 - p); }
      } else if (p >= 1) this.act = null;
    }
    const base = this.isle ? 0.42 * this.isle.scale.x : 0;
    this.holder.position.y = base + y;
    this.holder.rotation.set(0, yaw + extra, rz);
    this.holder.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    this.shadow.position.y = base + 0.005;
    this.shadow.material.opacity = 1 - Math.min(0.6, y / (this.h || 1));
    if (this.isle) { this.isle.position.y = 0.03 * Math.sin(t * 1.2); this.isle.rotation.y = yaw * 0.25; this.isle.userData.water.material.opacity = 0.45 + 0.15 * Math.sin(t * 2); }
    const [w, h] = this.size();
    const cam = this.cam; cam.aspect = w / h;
    const vf = THREE.MathUtils.degToRad(cam.fov);
    const hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect);
    const d = Math.max(this.fit.hh / Math.tan(vf / 2), this.fit.rh * 1.02 / Math.tan(hf / 2)) + this.fit.rh * 0.35;
    cam.position.set(0, this.fit.cy + d * 0.2, d);
    cam.lookAt(0, this.fit.cy, 0);
    cam.updateProjectionMatrix();
    return [w, h];
  }
  dispose() {
    if (this.model) { this.holder.remove(this.model.root); this.model.root.position.set(0, 0, 0); give(this.kind, this.model); }
    this.model = null; this.ready = false;
  }
}

/* ---------- 共用的 WebGL 與畫面迴圈 ---------- */
let R3 = null, ok = true;
const STAGES = new Set();
function renderer() {
  if (R3 || !ok) return R3;
  try {
    R3 = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    R3.setPixelRatio(1); R3.setClearColor(0x000000, 0);
    R3.outputColorSpace = THREE.SRGBColorSpace;
  } catch (e) { ok = false; R3 = null; }
  return R3;
}
const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { const s = e.target._m3; if (s) s.vis = e.isIntersecting; }), { rootMargin: "60px" }) : null;
function mount(el) {
  if (el._m3 || !BUILD[el.dataset.mon]) return;
  if (!renderer()) return;
  const s = new Stage(el); el._m3 = s; STAGES.add(s);
  if (io) io.observe(el); else s.vis = true;
  kick();
}
function scan() { document.querySelectorAll("[data-mon]").forEach(mount); }
let running = false, lastT = 0;
function kick() { if (!running) { running = true; requestAnimationFrame(loop); } }
function loop(ms) {
  if (!STAGES.size) { running = false; return; }
  requestAnimationFrame(loop);
  if (ms - lastT < 1000 / 45) return;
  lastT = ms;
  const now = ms / 1000;
  const r = renderer(); if (!r) return;
  const live = [];
  for (const s of STAGES) {
    if (!s.el.isConnected) { if (io) io.unobserve(s.el); s.dispose(); STAGES.delete(s); continue; }
    if (s.vis && s.el.offsetParent !== null) live.push(s);
  }
  if (!live.length) return;
  const sizes = live.map((s) => s.frame(now));
  const W = Math.max(...sizes.map((z) => z[0])), H = Math.max(...sizes.map((z) => z[1]));
  const cv = r.domElement;
  if (cv.width < W || cv.height < H) r.setSize(Math.max(W, cv.width), Math.max(H, cv.height), false);
  r.setScissorTest(true);
  live.forEach((s, i) => {
    const [w, h] = sizes[i];
    r.setViewport(0, 0, w, h); r.setScissor(0, 0, w, h);
    r.clear(); r.render(s.scene, s.cam);
    s.ctx.clearRect(0, 0, w, h);
    s.ctx.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h);
  });
}

/* 答對答錯時，有 data-react 的角色跟著反應 */
function reactAll(kind) { STAGES.forEach((s) => { if (s.el.dataset.react && s.el.isConnected) s.react(kind); }); }
function hookSfx() {
  const S = window.sfx; if (!S || S._m3) return; S._m3 = true;
  const ok0 = S.ok, bad0 = S.bad;
  S.ok = function (...a) { reactAll("happy"); return ok0.apply(this, a); };
  S.bad = function (...a) { reactAll("sad"); return bad0.apply(this, a); };
}

window.MON3D = { scan, react: reactAll, kinds: Object.keys(BUILD) };
hookSfx();
scan();
new MutationObserver(() => { clearTimeout(window.__m3t); window.__m3t = setTimeout(scan, 30); }).observe(document.body, { childList: true, subtree: true });
document.documentElement.classList.toggle("no3d", !ok);
