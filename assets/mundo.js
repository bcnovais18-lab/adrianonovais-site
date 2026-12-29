/* A cidade do Adriano em 3D.
   Início:   <div class="mundo" data-modo="inicio">  -> cidade inteira, cinco lugares clicáveis, passeio com o Zaac.
   Páginas:  <div class="mundo" data-lugar="seller"> -> a mesma cidade, com a câmera parada naquele lugar.
   Lugares: seller, sst, servicos, sites, sobre. Biblioteca: three.js (licença MIT, em assets/3d). */
import * as T from "./3d/three.module.min.js";
import { RoundedBoxGeometry } from "./3d/RoundedBoxGeometry.js";
import { mergeGeometries } from "./3d/BufferGeometryUtils.js";

const raiz = document.querySelector(".mundo");
if (raiz) {
  await Promise.race([Promise.all([document.fonts.load("800 40px Titulo"), document.fonts.load("700 40px Titulo")]), new Promise(ok => setTimeout(ok, 1500))]).catch(() => {});
  try { criar(raiz); } catch (e) { raiz.classList.add("sem3d"); console.warn("3D indisponível:", e.message); }
}

function criar(raiz) {
  const INICIO = raiz.dataset.modo === "inicio", FIXO = raiz.dataset.lugar || null;
  const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const fraco = matchMedia("(pointer:coarse)").matches || innerWidth < 760;
  const tela = raiz.querySelector("canvas");
  const r = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: "high-performance" });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, fraco ? 1.5 : 1.8));
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.12;
  const cena = new T.Scene();
  const cam = new T.PerspectiveCamera(28, 1, .5, 160);

  /* ---------- cores ---------- */
  const C = { grama: 0x2f9a78, grama2: 0x3bb089, terra: 0x174a4c, terra2: 0x0f3437, rua: 0x1d3f47, faixa: 0xe9f5df, praca: 0xcfeadb,
    branco: 0xf6faf4, creme: 0xffeed0, menta: 0x9fe0c3, petroleo: 0x15575c, escuro: 0x0d2f34, broto: 0xc9ee6a, coral: 0xff7a59, sol: 0xffbe5c, ceu: 0x6fd3e0, tijolo: 0xd9694a, madeira: 0xb97b4b, aco: 0x8fb0b5, pele: 0xe8ae85, pele2: 0x9c6243 };
  const Y = new T.Vector3(0, 1, 0);

  /* junta muitas peças em uma malha só, para rodar leve no celular */
  class Lote {
    constructor() { this.s = []; this.l = []; }
    por(geo, cor, x = 0, y = 0, z = 0, o = {}) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new T.Vector3(o.sx || 1, o.sy || 1, o.sz || 1));
      g.applyMatrix4(m); for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
      const c = new T.Color(cor), n = g.attributes.position.count, a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
      g.setAttribute("color", new T.BufferAttribute(a, 3)); (o.luz ? this.l : this.s).push(g); return this;
    }
    bloco(w, h, d, cor, x, y, z, o = {}) { return this.por(new RoundedBoxGeometry(w, h, d, 2, Math.min(o.r ?? .12, w / 2, h / 2, d / 2)), cor, x, y + h / 2, z, o); }
    tubo(ra, rb, h, cor, x, y, z, o = {}) { return this.por(new T.CylinderGeometry(ra, rb, h, o.seg || 20), cor, x, y + h / 2, z, o); }
    bola(ra, cor, x, y, z, o = {}) { return this.por(new T.SphereGeometry(ra, 18, 12), cor, x, y, z, o); }
    fim(pai) {
      const g = new T.Group();
      if (this.s.length) { const m = new T.Mesh(mergeGeometries(this.s), MAT); m.castShadow = m.receiveShadow = true; g.add(m); }
      if (this.l.length) g.add(new T.Mesh(mergeGeometries(this.l), LUZ));
      pai && pai.add(g); return g;
    }
  }
  const MAT = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: .04 });
  const LUZ = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

  function quadro(w, h, pinta) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); pinta(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.x = x; return t; }
  const caixaR = (x, a, b, w, h, ra) => { x.beginPath(); x.roundRect(a, b, w, h, ra); };
  const F = (p, t) => `${p} ${t}px Titulo, system-ui, sans-serif`;
  function placa(txt, w, h, fundo, tinta) {
    const t = quadro(512, Math.round(512 * h / w), (x, W, H) => { x.fillStyle = fundo; caixaR(x, 0, 0, W, H, H * .28); x.fill(); x.fillStyle = tinta; let n = H * .56; x.font = F(800, n); while (x.measureText(txt).width > W * .86) { n -= 3; x.font = F(800, n); } x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, W / 2, H * .54); });
    return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
  }
  const brilho = quadro(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.35, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  function halo(cor, t, x, y, z, op = .5) { const s = new T.Sprite(new T.SpriteMaterial({ map: brilho, color: cor, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(t); s.position.set(x, y, z); return s; }

  /* ---------- luz ---------- */
  cena.add(new T.HemisphereLight(0xcdf6ea, 0x1c5a55, 1.55));
  const sol = new T.DirectionalLight(0xffe3b8, 3.1); sol.position.set(-15, 24, 15); sol.castShadow = true;
  sol.shadow.mapSize.setScalar(fraco ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 5, far: 60 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .04; sol.shadow.radius = 5;
  cena.add(sol); const contra = new T.DirectionalLight(0x59e0d2, 1.1); contra.position.set(14, 9, -16); cena.add(contra);

  /* ---------- ilha ---------- */
  const mundo = new T.Group(); cena.add(mundo);
  {
    const l = new Lote();
    l.tubo(17, 16.6, .7, C.grama, 0, -.7, 0, { seg: 72 }).tubo(16.6, 14.6, 1.7, C.terra, 0, -2.4, 0, { seg: 72 }).tubo(14.6, 9, 2, C.terra2, 0, -4.4, 0, { seg: 48 });
    l.por(new T.RingGeometry(5.7, 7.9, 80), C.rua, 0, .02, 0, { rx: -Math.PI / 2 }).por(new T.CircleGeometry(4.4, 60), C.praca, 0, .02, 0, { rx: -Math.PI / 2 });
    l.por(new T.RingGeometry(3.3, 3.55, 60), C.petroleo, 0, .03, 0, { rx: -Math.PI / 2 });
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; l.por(new T.BoxGeometry(.7, .02, .12), C.faixa, Math.cos(a) * 6.8, .035, Math.sin(a) * 6.8, { ry: -a + Math.PI / 2 }); }
    for (const [a, b] of [[.35, 9], [1.35, 9], [2.35, 9], [3.6, 9], [5.6, 9]]) for (let i = 0; i < 4; i++) l.por(new T.BoxGeometry(.24, .02, 1.5), C.faixa, Math.cos(a) * 6.8 - Math.sin(a) * (i - 1.5) * .45, .04, Math.sin(a) * 6.8 + Math.cos(a) * (i - 1.5) * .45, { ry: -a + Math.PI / 2 });
    /* árvores, arbustos e postes */
    const sorte = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const ocupado = [[-10.2, -5.8, 5.4], [10.2, -5.8, 5.4], [0, -12, 4.2], [-9.6, 7.4, 4.3], [9.6, 7.4, 4.1], [10.5, .6, 2.3], [-10.3, .4, 2.3]];
    let k = 0; while (k < 34) { const a = sorte() * 6.283, d = 8.6 + sorte() * 7.4, x = Math.cos(a) * d, z = Math.sin(a) * d; if (ocupado.some(o => Math.hypot(x - o[0], z - o[1]) < o[2])) { k += .2; continue; }
      const t = .7 + sorte() * .7, c = [0x46c48f, 0x2fae7d, 0x7ed67a, 0xa9dc62][Math.floor(sorte() * 4)];
      if (sorte() > .35) { l.tubo(.09 * t, .13 * t, 1 * t, C.madeira, x, 0, z, { seg: 8 }); l.bola(.72 * t, c, x, 1.45 * t, z, { sy: 1.15 }).bola(.46 * t, c, x + .38 * t, 1.12 * t, z + .16 * t); }
      else l.bola(.42 * t, c, x, .2 * t, z, { sy: .8 }).bola(.3 * t, c, x + .4 * t, .15 * t, z);
      k++; }
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .2, x = Math.cos(a) * 5, z = Math.sin(a) * 5; l.tubo(.05, .07, 1.9, C.escuro, x, 0, z, { seg: 8 }).bola(.17, 0xffe2a0, x, 2, z, { luz: 1 }); mundo.add(halo(0xffc56b, 1.7, x, 2, z, .45)); }
    l.fim(mundo);
  }

  /* ---------- gente ---------- */
  function pessoa(roupa, cap, pele = C.pele) {
    const l = new Lote(); l.por(new T.CapsuleGeometry(.17, .3, 4, 12), roupa, 0, .55, 0).bola(.17, pele, 0, 1.0, 0).tubo(.07, .07, .3, C.escuro, -.09, 0, 0, { seg: 8 }).tubo(.07, .07, .3, C.escuro, .09, 0, 0, { seg: 8 });
    if (cap) l.por(new T.SphereGeometry(.2, 16, 8, 0, 6.283, 0, 1.6), cap, 0, 1.03, 0).tubo(.25, .25, .03, cap, 0, 1.02, .04); else l.por(new T.SphereGeometry(.18, 16, 8, 0, 6.283, 0, 1.5), 0x3a2618, 0, 1.03, -.02);
    if (cap) l.tubo(.185, .185, .07, 0xf4ffb0, 0, .52, 0, { seg: 14 });
    return l.fim();
  }
  const anda = (p, t) => { p.position.y = Math.abs(Math.sin(t * 7)) * .07; p.rotation.z = Math.sin(t * 7) * .06; };
  const suave = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  const vivos = []; /* cada item recebe (tempo, delta) */

  /* ---------- lugares ---------- */
  const L = {
    seller: { x: -10.2, z: -5.8, ry: .62, alt: 4.6 }, sst: { x: 10.2, z: -5.8, ry: -.62, alt: 6.4 }, sites: { x: 0, z: -12, ry: 0, alt: 6.3 },
    servicos: { x: -9.6, z: 7.4, ry: .32, alt: 4 }, sobre: { x: 9.6, z: 7.4, ry: -.35, alt: 4 }
  };
  for (const k in L) { const g = L[k].g = new T.Group(); g.position.set(L[k].x, 0, L[k].z); g.rotation.y = L[k].ry; mundo.add(g); L[k].centro = new T.Vector3(L[k].x, 1.6, L[k].z); }

  { /* Zaac Seller: galpão com esteira, caixas e gráfico de luz */
    const g = L.seller.g, l = new Lote();
    l.bloco(8.6, .16, 7.4, 0xb9d8cb, 0, 0, .2, { r: .08 }).bloco(6.8, 2.7, 4.2, C.branco, 0, .1, -1, { r: .25 });
    l.por(new T.CylinderGeometry(2.25, 2.25, 6.9, 32, 1, false, 0, Math.PI), C.petroleo, 0, 2.62, -1, { rz: Math.PI / 2, sx: .52, sy: 1 });
    l.bloco(1.9, 1.9, .12, 0x0a2226, -1.9, .15, 1.1, { r: .06 }).bloco(1.9, 1.9, .12, 0x0a2226, 1.5, .15, 1.1, { r: .06 });
    l.bloco(1.6, 1.55, .06, 0xffd48a, -1.9, .3, 1.15, { luz: 1, r: .03 }).bloco(1.6, 1.55, .06, 0xffd48a, 1.5, .3, 1.15, { luz: 1, r: .03 });
    l.bloco(2.2, .14, 1, C.coral, -1.9, 2.15, 1.45, { rx: .25, r: .05 }).bloco(2.2, .14, 1, C.coral, 1.5, 2.15, 1.45, { rx: .25, r: .05 });
    l.bloco(.95, .34, 3.1, C.escuro, -1.9, .3, 2.5, { r: .08 }); for (const z of [1.5, 3.4]) l.bloco(.8, .3, .12, C.aco, -1.9, .05, z);
    for (const [x, y, z, c] of [[1.1, .16, 2.3, 0xdba066], [1.85, .16, 2.3, 0xcf9158], [1.45, .8, 2.3, 0xe3ad76], [2.9, .16, 2, 0xcf9158], [2.9, .8, 2, 0xdba066], [1.1, .16, 3.1, 0xe3ad76]]) l.bloco(.66, .62, .66, c, x, y, z, { r: .05 }).bloco(.14, .01, .67, 0xfff1cf, x, y + .62, z, { r: .004 });
    l.fim(g);
    const pl = placa("Zaac Seller", 3.9, .86, "#c9ee6a", "#0d2f34"); pl.position.set(0, 2.94, 1.34); g.add(pl);
    const cx = []; for (let i = 0; i < 4; i++) { const b = new Lote().bloco(.55, .5, .55, 0xdba066, 0, 0, 0, { r: .05 }).bloco(.12, .01, .56, 0xfff1cf, 0, .5, 0, { r: .004 }).fim(g); cx.push(b); }
    const barras = [], cores = [0x6fd3e0, 0x9fe0c3, 0xc9ee6a, 0xc9ee6a]; for (let i = 0; i < 4; i++) { const m = new T.Mesh(new RoundedBoxGeometry(.5, 1, .5, 2, .1).translate(0, .5, 0), new T.MeshBasicMaterial({ color: cores[i], toneMapped: false })); m.position.set(-1.3 + i * .86, 3.95, -1); g.add(m); barras.push(m); }
    g.add(halo(0xc9ee6a, 6, 0, 4.7, -1, .22));
    const p = pessoa(0x2f8f9a, null); p.position.set(3.4, 0, 3); g.add(p); const p2 = pessoa(C.coral, null, C.pele2); g.add(p2);
    vivos.push(t => { cx.forEach((b, i) => { const v = (t * .16 + i / 4) % 1; b.position.set(-1.9, .64 - suave(.94, 1, v) * .5, 1 + v * 3); b.scale.setScalar(suave(0, .06, v) * (1 - suave(.95, 1, v)) + .001); });
      barras.forEach((b, i) => b.scale.y = .5 + i * .42 + Math.sin(t * 1.3 + i) * .16);
      const v = (t * .1) % 1, s = v < .5 ? v * 2 : 2 - v * 2; p2.position.x = -.6 + s * 2.4; p2.position.z = 3.95; p2.rotation.y = v < .5 ? 1.57 : -1.57; anda(p2.children[0], t); });
  }
  { /* Zaac SST: obra com guindaste, portaria e conferência */
    const g = L.sst.g, l = new Lote();
    l.bloco(8.8, .16, 7.6, 0xe0b27c, 0, 0, .2, { r: .08 });
    for (let a = 0; a < 3; a++) { l.bloco(4.4, .22, 3.4, 0xdfe9e4, .9, 1.5 + a * 1.45, -1.5, { r: .05 }); for (const x of [-1, .9, 2.8]) for (const z of [-2.9, -.1]) l.bloco(.26, 1.4, .26, 0xc2d3cc, x, .12 + a * 1.45, z, { r: .04 }); }
    l.bloco(1.7, 1.2, .12, C.tijolo, 2, .15, -.05, { r: .03 }).bloco(1.6, 1.2, .12, C.tijolo, -.05, 1.72, -.05, { r: .03 });
    for (const x of [-1.5, .4, 2.3, 3.4]) l.tubo(.045, .045, 5, 0xffa23f, x, 0, .55, { seg: 8 }); for (const y of [1.55, 3, 4.45]) l.tubo(.04, .04, 4.9, 0xffa23f, .95, y - 2.45, .55, { rz: Math.PI / 2, seg: 8 }).bloco(4.9, .07, .55, C.madeira, .95, y - .12, .75, { r: .02 });
    l.bloco(1.3, 1.65, 1.2, C.branco, -2.9, .1, 2.6, { r: .12 }).bloco(1.6, .16, 1.5, C.coral, -2.9, 1.74, 2.6, { r: .07 }).bloco(.75, .6, .04, 0xffe2a0, -2.75, .85, 3.21, { luz: 1, r: .02 }).tubo(.09, .11, .95, C.escuro, -1.9, .1, 3, { seg: 10 });
    for (const [x, z] of [[.9, 3.6], [1.9, 3.5], [2.9, 3.3]]) l.por(new T.ConeGeometry(.17, .46, 14), 0xff7a3d, x, .36, z).tubo(.13, .15, .08, 0xffffff, x, .3, z).bloco(.4, .05, .4, 0xff7a3d, x, .12, z, { r: .02 });
    l.bloco(.55, 6.6, .55, 0xffb02e, -2.9, .1, -2.1, { r: .06 }); l.fim(g);
    const gi = new Lote().bloco(6.2, .34, .34, 0xffb02e, 2, 0, 0, { r: .06 }).bloco(1.8, .34, .4, 0xffb02e, -1.4, 0, 0, { r: .06 }).bloco(.7, .7, .7, 0x4a5f63, -2, -.35, 0, { r: .08 }).bloco(.75, .7, .7, C.branco, .1, -.6, .3, { r: .1 }).fim(g); gi.position.set(-2.9, 6.8, -2.1);
    const carga = new T.Group(); gi.add(carga); new Lote().tubo(.015, .015, 1, 0x223a3e, 0, -1, 0, { seg: 5 }).bloco(1.3, .3, .5, C.tijolo, 0, -1.3, 0, { r: .04 }).fim(carga); carga.position.x = 4;
    const canc = new T.Group(); canc.position.set(-1.9, .98, 3); g.add(canc); const cl = new Lote(); for (let i = 0; i < 6; i++) cl.bloco(.42, .13, .1, i % 2 ? 0xffffff : 0xf0513c, .22 + i * .42, -.06, 0, { r: .03 }); cl.fim(canc);
    const pl = placa("Zaac SST", 2.7, .74, "#ff7a59", "#ffffff"); pl.position.set(.9, 5.35, .62); g.add(pl);
    const sinal = (txt, cor) => { const s = new T.Sprite(new T.SpriteMaterial({ map: quadro(128, 128, x => { x.fillStyle = cor; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 13; x.lineCap = x.lineJoin = "round"; x.beginPath(); if (txt === "ok") { x.moveTo(36, 66); x.lineTo(56, 86); x.lineTo(93, 44); } else { x.moveTo(64, 32); x.lineTo(64, 72); x.moveTo(64, 95); x.lineTo(64, 96); } x.stroke(); }), transparent: true, toneMapped: false, depthTest: false })); s.scale.setScalar(.8); s.renderOrder = 5; return s; };
    const ok = sinal("ok", "#25b36b"), nao = sinal("!", "#f0513c"); g.add(ok, nao);
    const a = pessoa(0xff8a3d, 0xffffff), b = pessoa(0xff8a3d, 0xffd23f, C.pele2), c = pessoa(0x2f8f9a, 0xffffff); g.add(a, b, c); c.position.set(-2.1, .05, 3.6); c.rotation.y = 1.2;
    const d = pessoa(0xff8a3d, 0xffd23f); g.add(d);
    vivos.push(t => { gi.rotation.y = Math.sin(t * .22) * 1.1 - .35; carga.position.x = 3.4 + Math.sin(t * .4) * 1; carga.scale.y = 1.5 + Math.sin(t * .5) * .5;
      const v = (t % 11) / 11, entra = suave(.05, .2, v) * 1.3 + suave(.34, .62, v) * 4.2;
      a.position.set(-1.1 + 0, .05, 5.6 - entra * .92); a.rotation.y = Math.PI; a.scale.setScalar(1 - suave(.6, .64, v) + .001); if (v < .2 || (v > .34 && v < .62)) anda(a.children[0], t);
      const e2 = suave(.52, .7, v) * 1.3; b.position.set(-1.1, .05, 5.6 - e2 * .92 + suave(.9, 1, v) * 1.2); b.rotation.y = v > .9 ? 0 : Math.PI; b.scale.setScalar(suave(.5, .54, v) * (1 - suave(.96, 1, v)) + .001); if ((v > .52 && v < .7) || v > .9) anda(b.children[0], t);
      canc.rotation.z = (suave(.28, .36, v) - suave(.55, .62, v)) * 1.25;
      ok.visible = v > .2 && v < .5; ok.position.set(-1.1, 1.75 + Math.sin(t * 4) * .05, a.position.z); nao.visible = v > .7 && v < .95; nao.position.set(-1.1, 1.75 + Math.sin(t * 6) * .07, b.position.z);
      d.position.set(.6 + Math.sin(t * .35) * 1.7, 3.13, .72); d.rotation.y = Math.cos(t * .35) > 0 ? 1.57 : -1.57; anda(d.children[0], t); });
  }
  { /* Automação: loja que responde sozinha */
    const g = L.servicos.g, l = new Lote();
    l.bloco(6.4, .16, 5.4, 0xb9d8cb, 0, 0, .2, { r: .08 }).bloco(4.8, 2.6, 3, 0xff8d6b, 0, .1, -.8, { r: .22 }).bloco(5.1, .26, 3.3, C.creme, 0, 2.6, -.8, { r: .1 });
    l.bloco(2.4, 1.35, .08, 0xffdc9a, -.85, .65, .72, { luz: 1, r: .05 }).bloco(1, 1.85, .08, C.petroleo, 1.35, .15, .72, { r: .05 }).bola(.06, C.broto, 1.7, 1, .8, { luz: 1 });
    for (let i = 0; i < 9; i++) l.bloco(.54, .1, 1.15, i % 2 ? 0xffffff : 0x1d8a86, -2.16 + i * .54, 2.05, 1.15, { rx: .38, r: .04 });
    for (const x of [-1.6, -.85, -.1]) l.bola(.19, [0xc9ee6a, 0xff7a59, 0x6fd3e0][Math.round((x + 1.6) / .75)], x, .9, .82).tubo(.1, .13, .22, C.branco, x, .62, .82, { seg: 12 });
    l.bloco(.5, .4, .5, C.madeira, 2.6, .12, 1.6, { r: .06 }).bola(.42, 0x46c48f, 2.6, .85, 1.6).fim(g);
    const pl = placa("Aberto 24 h", 2.5, .62, "#0d2f34", "#c9ee6a"); pl.position.set(0, 3.2, .7); g.add(pl); const hs = new Lote().bloco(.08, .5, .08, C.escuro, -.8, 2.8, .6).bloco(.08, .5, .08, C.escuro, .8, 2.8, .6).fim(g);
    const balao = (txt, cor, tinta) => { const w = 512, h = 150; const s = new T.Sprite(new T.SpriteMaterial({ map: quadro(w, h, x => { x.fillStyle = cor; caixaR(x, 4, 4, w - 8, 112, 50); x.fill(); x.beginPath(); x.moveTo(90, 108); x.lineTo(80, 146); x.lineTo(140, 108); x.fill(); x.fillStyle = tinta; x.font = F(700, 46); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, w / 2, 62); }), transparent: true, toneMapped: false, depthTest: false })); s.renderOrder = 5; return s; };
    const b1 = balao("Tem horário hoje?", "#ffffff", "#143f42"), b2 = balao("Tem sim: 15h30!", "#c9ee6a", "#143f42"); g.add(b1, b2);
    const p = pessoa(0x7b5bd6, null); g.add(p);
    const cresce = (s, v) => { const e = v < 1 ? 1 + 1.7 * Math.pow(v - 1, 3) + .7 * Math.pow(v - 1, 2) : 1; s.scale.set(3.1 * e, .91 * e, 1); s.visible = v > .02; };
    vivos.push(t => { const v = (t % 8) / 8; p.position.set(3.6 - suave(0, .16, v) * 1.7 + suave(.78, .95, v) * 1.7, .05, 2.4); p.rotation.y = v > .78 ? 1.57 : -1.2; if (v < .16 || v > .78) anda(p.children[0], t);
      b1.position.set(1.9, 2.3, 2.6); b2.position.set(-1.1, 4.3 + Math.sin(t * 2) * .05, 1.2); cresce(b1, suave(.16, .24, v) - suave(.7, .76, v)); cresce(b2, suave(.36, .44, v) - suave(.86, .92, v)); });
  }
  { /* Sites: celular gigante montando uma página */
    const g = L.sites.g, l = new Lote();
    l.tubo(3.3, 3.5, .35, 0xb9d8cb, 0, 0, 0, { seg: 48 }).tubo(2.5, 2.6, .25, C.petroleo, 0, .35, 0, { seg: 48 });
    l.bloco(2.9, 5.3, .42, C.escuro, 0, .6, 0, { r: .2 }).fim(g);
    const W = 300, H = 580, tx = quadro(W, H, () => { }), tl = new T.Mesh(new T.PlaneGeometry(2.6, 5), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); tl.position.set(0, 3.25, .215); g.add(tl);
    const partes = [["#c9ee6a", 0, 0, W, 190, 0], ["#143f42", 26, 214, 210, 30, 12], ["#143f42", 26, 254, 150, 30, 12], ["#c3d8d0", 26, 304, 246, 14, 7], ["#c3d8d0", 26, 328, 210, 14, 7], ["#ff7a59", 26, 366, 118, 96, 18], ["#6fd3e0", 156, 366, 118, 96, 18], ["#1d8a86", 26, 488, 248, 58, 29]];
    const pinta = v => { const x = tx.x; x.fillStyle = "#f6faf4"; x.fillRect(0, 0, W, H); partes.forEach(([c, a, b, w, h, ra], i) => { const e = suave(i * .07, i * .07 + .12, v) - suave(.93, .99, v); if (e <= 0) return; x.globalAlpha = e; x.fillStyle = c; caixaR(x, a, b + (1 - e) * 60, w, h, ra); x.fill(); if (i === 0) { x.fillStyle = "#143f42"; x.beginPath(); x.arc(230, 78 + (1 - e) * 60, 34, 0, 7); x.fill(); x.fillStyle = "#fff"; caixaR(x, 26, 34, 96, 20, 10); x.fill(); } if (i === 7) { x.fillStyle = "#fff"; x.font = F(750, 21); x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("Chamar no WhatsApp", W / 2, 518); } }); x.globalAlpha = 1; tx.needsUpdate = true; };
    pinta(.8); let ult = -1;
    const solto = []; for (const [w, h, c, x, y, z] of [[1.5, .5, C.broto, -2.7, 3.9, .4], [1, .8, C.coral, 2.6, 2.4, .5], [1.2, .4, C.ceu, 2.7, 4.6, .1], [.8, .8, C.sol, -2.6, 2, .7]]) { const m = new Lote().bloco(w, h, .16, c, 0, 0, 0, { r: .08 }).fim(g); m.position.set(x, y, z); m.userData.y = y; solto.push(m); }
    g.add(halo(0x9fe0c3, 9, 0, 3.4, -.8, .2));
    vivos.push(t => { const v = (t % 9) / 9; if (Math.abs(v - ult) > .012 && (v < .75 || v > .9)) { ult = v; pinta(v); } solto.forEach((m, i) => { m.position.y = m.userData.y + Math.sin(t * 1.1 + i * 2) * .22; m.rotation.y = Math.sin(t * .7 + i) * .4; m.rotation.z = Math.sin(t * .5 + i * 3) * .12; }); });
  }
  { /* Adriano: oficina com computador, móveis e capacete */
    const g = L.sobre.g, l = new Lote();
    l.bloco(6.2, .16, 5.2, 0xb9d8cb, 0, 0, .2, { r: .08 }).bloco(4.2, 2.3, 3, C.branco, 0, .1, -.8, { r: .15 });
    const tel = new T.Shape(); tel.moveTo(-2.5, 0); tel.lineTo(0, 1.55); tel.lineTo(2.5, 0); tel.closePath(); l.por(new T.ExtrudeGeometry(tel, { depth: 3.3, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 2 }), 0x1d7a78, 0, 2.38, -2.45);
    l.bloco(1.05, 1.7, .1, C.coral, 1.1, .12, .72, { r: .06 }).bloco(1.6, 1.1, .1, 0xffdc9a, -.8, .75, .7, { luz: 1, r: .05 }).bloco(.08, 1.1, .12, C.branco, -.8, .75, .72).bloco(1.6, .07, .12, C.branco, -.8, 1.26, .72);
    l.bloco(.5, 1.1, .5, C.tijolo, 1.35, 3, -1.6, { r: .05 });
    l.bloco(1.7, .1, .8, C.madeira, -1.2, .85, 2.1, { r: .04 }); for (const x of [-1.9, -.5]) l.bloco(.1, .75, .6, C.madeira, x, .12, 2.1);
    l.bloco(.85, .55, .05, C.escuro, -1.35, 1, 2, { r: .03, rx: -.15 }).bloco(.74, .44, .02, 0x9ff0d8, -1.35, 1.06, 2.035, { luz: 1, r: .01, rx: -.15 }).bloco(.85, .04, .5, C.aco, -1.35, .95, 2.3, { r: .02 });
    l.por(new T.SphereGeometry(.24, 18, 10, 0, 6.283, 0, 1.6), 0xffffff, -.65, .98, 2.1).tubo(.31, .31, .03, 0xffffff, -.65, .95, 2.14);
    l.fim(g);
    const p = pessoa(0x24407c, null); p.position.set(1.3, .05, 2.4); p.rotation.y = -.2; g.add(p);
    const fum = []; for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.SphereGeometry(.2, 10, 8), new T.MeshStandardMaterial({ color: 0xe9f5f0, transparent: true, opacity: .7 })); g.add(m); fum.push(m); }
    vivos.push(t => { fum.forEach((m, i) => { const v = (t * .16 + i / 4) % 1; m.position.set(1.35 + Math.sin(v * 5) * .2, 4.2 + v * 2, -1.6); m.scale.setScalar(.5 + v * 1.4); m.material.opacity = .6 * (1 - v); }); p.position.y = .05 + Math.abs(Math.sin(t * 2)) * .05; });
  }

  /* ---------- carros na avenida ---------- */
  function carro(tipo, cor) {
    const l = new Lote();
    if (tipo === "caminhao") l.bloco(2.5, 1.35, 1.15, C.branco, -.35, .32, 0, { r: .1 }).bloco(2.52, .3, 1.17, cor, -.35, .75, 0, { r: .05 }).bloco(.85, 1, 1.1, cor, 1.4, .3, 0, { r: .16 }).bloco(.1, .42, .9, 0x9fe8ee, 1.8, .75, 0, { r: .04 }).bloco(3.6, .16, 1, C.escuro, .1, .22, 0, { r: .05 });
    else l.bloco(1.7, .48, .95, cor, 0, .22, 0, { r: .18 }).bloco(.95, .44, .85, 0xbdeef0, -.08, .62, 0, { r: .16 });
    for (const x of tipo === "caminhao" ? [-1.2, -.5, 1.35] : [-.5, .5]) for (const z of [-.5, .5]) l.por(new T.CylinderGeometry(.22, .22, .16, 16), 0x0a1f23, x, .22, z, { rx: Math.PI / 2 });
    const f = tipo === "caminhao" ? 1.86 : .86; for (const z of [-.3, .3]) l.bola(.08, 0xfff2c2, f, .45, z, { luz: 1 });
    const m = l.fim(mundo); return m;
  }
  const frota = [[carro("caminhao", 0x1d8a86), .13, 0, 6.22], [carro("carro", C.coral), -.17, 2.2, 7.36], [carro("carro", C.broto), -.17, 4.6, 7.36]];
  vivos.push(t => frota.forEach(([m, v, f, ra]) => { const a = f + t * v; m.position.set(Math.cos(a) * ra, .03, Math.sin(a) * ra); m.rotation.y = -a - Math.sign(v) * Math.PI / 2; }));

  /* ---------- robô Zaac ---------- */
  const zaac = new T.Group(), corpo = new T.Group(), cabeca = new T.Group(); mundo.add(zaac); zaac.add(corpo); corpo.add(cabeca);
  let olhos = [], braco;
  {
    const casco = new T.MeshPhysicalMaterial({ color: 0xf7fbf6, roughness: .28, clearcoat: .7, clearcoatRoughness: .25 }), escuro = new T.MeshPhysicalMaterial({ color: 0x0b2529, roughness: .16, clearcoat: 1 }), verde = new T.MeshStandardMaterial({ color: 0x1d9a90, roughness: .4 }), luz = new T.MeshBasicMaterial({ color: 0xc9ff62, toneMapped: false });
    const m = (g, mat, x, y, z, pai) => { const a = new T.Mesh(g, mat); a.position.set(x, y, z); a.castShadow = true; pai.add(a); return a; };
    m(new T.SphereGeometry(.72, 28, 20).scale(1, 1.05, .9), casco, 0, 1.1, 0, corpo); m(new T.TorusGeometry(.66, .09, 12, 40).rotateX(Math.PI / 2), verde, 0, .95, 0, corpo); m(new T.SphereGeometry(.17, 16, 12), luz, 0, 1.25, .6, corpo);
    m(new T.ConeGeometry(.42, .5, 24).rotateX(Math.PI), escuro, 0, .28, 0, corpo); corpo.add(halo(0xc9ee6a, 2.6, 0, .05, 0, .55));
    cabeca.position.y = 2.35; m(new RoundedBoxGeometry(2, 1.45, 1.4, 6, .52), casco, 0, 0, 0, cabeca); m(new RoundedBoxGeometry(1.64, 1.02, .3, 5, .14), escuro, 0, -.02, .6, cabeca);
    for (const x of [-.38, .38]) { const o = m(new T.CapsuleGeometry(.12, .16, 6, 14), luz, x, .04, .77, cabeca); o.castShadow = false; olhos.push(o); }
    const boca = m(new T.TorusGeometry(.16, .035, 8, 20, Math.PI).rotateZ(Math.PI), luz, 0, -.2, .77, cabeca); boca.castShadow = false;
    for (const x of [-1.05, 1.05]) m(new T.CylinderGeometry(.27, .27, .16, 24).rotateZ(Math.PI / 2), verde, x, 0, 0, cabeca);
    m(new T.CylinderGeometry(.035, .035, .42, 8), escuro, 0, .9, 0, cabeca); m(new T.SphereGeometry(.13, 16, 12), new T.MeshBasicMaterial({ color: 0xffa04a, toneMapped: false }), 0, 1.16, 0, cabeca); cabeca.add(halo(0xffa04a, 1.1, 0, 1.16, 0, .7));
    const geoB = new T.CapsuleGeometry(.13, .5, 6, 14).translate(0, -.3, 0); const bE = m(geoB, casco, -.78, 1.45, 0, corpo); bE.rotation.z = -.35; braco = m(geoB, casco, .78, 1.45, 0, corpo); braco.rotation.z = .35;
  }
  const luzZ = new T.PointLight(0xc9ee6a, 8, 6, 1.8); luzZ.position.y = .8; zaac.add(luzZ);

  /* vaga-lumes */
  const nP = fraco ? 50 : 110, pg = new T.BufferGeometry(), pp = new Float32Array(nP * 3); for (let i = 0; i < nP; i++) { const a = i * 2.4, d = 4 + (i * 7.3) % 17; pp.set([Math.cos(a) * d, .8 + (i * 1.7) % 9, Math.sin(a) * d], i * 3); }
  pg.setAttribute("position", new T.BufferAttribute(pp, 3)); const pts = new T.Points(pg, new T.PointsMaterial({ map: brilho, color: 0xe6ff9a, size: .34, transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending })); mundo.add(pts);

  /* ---------- câmera ---------- */
  const casa = { a: new T.Vector3(0, 1.6, -.4), d: 45, az: .1, el: .5 };
  const vista = k => { const l = L[k]; return { a: new T.Vector3(l.x, l.alt * .46, l.z), d: k === "sst" ? 24 : 20.5, az: l.ry * 1.12, el: k === "sites" ? .24 : .36 }; };
  let foco = FIXO, alvo = FIXO ? vista(FIXO) : { ...casa, a: casa.a.clone() }, cur = { a: alvo.a.clone(), d: alvo.d * (calmo ? 1 : 1.5), az: alvo.az - (calmo ? 0 : .9), el: alvo.el + (calmo ? 0 : .28) };
  let giro = 0, giroV = 0, desl = 0, deslY = 0, largura = 1, altura = 1, largo = true, zoomG = 1, zoomL = 1;
  const pousoZ = k => { if (!k) return new T.Vector3(0, .5, 0); const l = L[k], p = { seller: [4.1, 4.6], sst: [3.9, 5], sites: [3.4, 3], servicos: [4.1, 3.2], sobre: [3.9, 3.4] }[k], v = new T.Vector3(p[0], .5, p[1]).applyAxisAngle(Y, l.ry); return v.add(new T.Vector3(l.x, 0, l.z)); };
  let destino = pousoZ(foco), aceno = 0; zaac.position.copy(destino); zaac.scale.setScalar(foco ? .85 : 1.12);

  function mede() {
    const b = raiz.querySelector(".palco3d").getBoundingClientRect(); largura = Math.max(1, b.width); altura = Math.max(1, b.height);
    largo = INICIO ? largura > 860 : largura > 700;
    r.setSize(largura, altura, false); cam.aspect = largura / altura;
    const util = largo ? largura * .66 : largura, prop = util / altura; zoomG = Math.max(1, (largo ? 1.56 : 1.6) / prop); if (!largo) zoomG = Math.max(1.22, zoomG); zoomL = Math.max(1, 1 / prop) * (largo || !INICIO ? 1 : 1.12);
    cam.updateProjectionMatrix(); suja = true;
  }

  /* ---------- etiquetas e escolha do lugar ---------- */
  const etq = [...raiz.querySelectorAll("[data-etq]")], v3 = new T.Vector3();
  function etiquetas() {
    for (const e of etq) { const l = L[e.dataset.etq]; v3.set(l.x, l.alt + 1.9, l.z).project(cam); e.style.transform = `translate(-50%,-50%) translate(${((v3.x + 1) / 2 * largura).toFixed(1)}px,${((1 - v3.y) / 2 * altura).toFixed(1)}px)`; }
  }
  function ir(k, silencio) {
    if (k === foco) return; foco = k; alvo = k ? vista(k) : { ...casa, a: casa.a.clone() }; destino = pousoZ(k); giro = giroV = 0; aceno = 2.6; suja = true;
    raiz.classList.toggle("perto", !!k); etq.forEach(e => e.classList.toggle("ativo", e.dataset.etq === k));
    if (!silencio) raiz.dispatchEvent(new CustomEvent("lugar", { detail: k }));
  }
  let alvoMenu = null; raiz.addEventListener("ir", e => ir(e.detail)); raiz.addEventListener("espia", e => { alvoMenu = e.detail; suja = true; });
  const caixas = Object.keys(L).map(k => { const m = new T.Mesh(new T.CylinderGeometry(3.7, 3.7, L[k].alt + 1.5, 10)); m.position.set(L[k].x, (L[k].alt + 1) / 2, L[k].z); m.updateMatrixWorld(); m.userData.k = k; return m; });
  const raio = new T.Raycaster(), pt = new T.Vector2(), rato = { x: 0, y: 0 };
  const quem = e => { const b = tela.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); raio.setFromCamera(pt, cam); return raio.intersectObjects(caixas)[0]?.object.userData.k; };
  let seg = null, andou = 0, sobre = null;
  tela.addEventListener("pointerdown", e => { seg = e.clientX; andou = 0; tela.setPointerCapture?.(e.pointerId); });
  tela.addEventListener("pointermove", e => { if (seg != null) { const d = e.clientX - seg; seg = e.clientX; andou += Math.abs(d); giroV = -d * .0048; giro += giroV; suja = true; } else if (INICIO && e.pointerType === "mouse") { sobre = quem(e); tela.style.cursor = sobre && sobre !== foco ? "pointer" : "grab"; etq.forEach(x => x.classList.toggle("sobre", x.dataset.etq === sobre)); } });
  const solta = e => { if (seg != null && andou < 6 && INICIO && e.type === "pointerup") { const k = quem(e); if (k) ir(k); } seg = null; };
  tela.addEventListener("pointerup", solta); tela.addEventListener("pointercancel", solta);
  addEventListener("pointermove", e => { rato.x = e.clientX / innerWidth * 2 - 1; rato.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  /* ---------- quadro a quadro ---------- */
  let t = calmo ? 5.2 : 0, ant = 0, noAr = true, suja = true, nq = 0, lento = 0, nasce = calmo ? 9 : 0;
  const mola = v => v >= 1 ? 1 : v <= 0 ? 0 : 1 + 2.4 * Math.pow(v - 1, 3) + 1.4 * Math.pow(v - 1, 2);
  const ordem = ["seller", "sites", "sst", "sobre", "servicos"], dir = new T.Vector3();
  function passo(dt) {
    t += dt; nasce += dt; vivos.forEach(f => f(t));
    ordem.forEach((k, i) => { const v = mola((nasce - .5 - i * .22) / .9); L[k].g.scale.set(.6 + .4 * v, Math.max(.001, v), .6 + .4 * v); const alvoE = (sobre === k || alvoMenu === k) && foco !== k ? .28 : 0; L[k].g.position.y += (alvoE - L[k].g.position.y) * Math.min(1, dt * 10); });
    /* câmera */
    if (seg == null) { giro += giroV; giroV *= Math.pow(.04, dt); }
    const s = calmo ? 1 : 1 - Math.pow(foco || nasce > 3 ? .09 : .2, dt), balanco = calmo || seg != null ? 0 : Math.sin(t * .16) * (foco ? .16 : .24);
    cur.a.lerp(alvo.a, s); cur.d += (alvo.d * (foco ? zoomL : zoomG) - cur.d) * s; cur.az += (alvo.az + giro + balanco - cur.az) * Math.min(1, s * 1.6); cur.el += (alvo.el + (calmo ? 0 : rato.y * .03) - cur.el) * s;
    dir.set(Math.sin(cur.az) * Math.cos(cur.el), Math.sin(cur.el), Math.cos(cur.az) * Math.cos(cur.el)); cam.position.copy(cur.a).addScaledVector(dir, cur.d); cam.lookAt(cur.a);
    const dx = largo ? (INICIO && !foco ? -.2 : -.2) : 0, dy = !largo && INICIO && foco ? .2 : INICIO && largo ? -.02 : 0; deslY += (dy - deslY) * s; if (Math.abs(desl - dx) > .001) desl = dx; cam.setViewOffset(largura, altura, desl * largura, deslY * altura, largura, altura);
    /* Zaac: voa até o lugar, olha para o mouse, pisca e acena */
    const dist = zaac.position.distanceTo(destino), z = Math.min(1, dt * (calmo ? 99 : 2.1)); zaac.position.x += (destino.x - zaac.position.x) * z; zaac.position.z += (destino.z - zaac.position.z) * z;
    zaac.position.y = destino.y + (calmo ? 0 : Math.min(5, dist * .45)) + Math.sin(t * 1.8) * .13 + (1 - mola((nasce - 1.5) / 1)) * 12;
    const te = foco ? .85 : 1.12; zaac.scale.setScalar(zaac.scale.x + (te - zaac.scale.x) * z);
    zaac.rotation.y += (cur.az + rato.x * .45 - .1 - zaac.rotation.y) * Math.min(1, dt * 4); cabeca.rotation.y = rato.x * .3; cabeca.rotation.x = .1 + rato.y * .2; corpo.rotation.x = Math.min(.3, dist * .05); cabeca.rotation.z = Math.sin(t * .9) * .05;
    aceno = Math.max(0, aceno - dt); braco.rotation.z = aceno > 0 && dist < 2 ? 2.5 + Math.sin(t * 11) * .3 : braco.rotation.z + (.35 - braco.rotation.z) * Math.min(1, dt * 5);
    const pis = (t % 3.7) < .13 ? .1 : 1; olhos.forEach(o => o.scale.y = pis); pts.rotation.y = t * .02; pts.material.opacity = .55 + Math.sin(t * 1.4) * .25;
  }
  function desenha() { if (nq++ % (fraco ? 3 : 2) === 0) r.shadowMap.needsUpdate = true; r.render(cena, cam); if (etq.length) etiquetas(); }
  function laco(agora) {
    requestAnimationFrame(laco); if (!noAr || document.hidden) { ant = 0; return; }
    const real = ant ? (agora - ant) / 1000 : .016; ant = agora;
    if (calmo) { if (suja) { suja = false; t = 5.2; zaac.position.set(destino.x, 0, destino.z); for (let i = 0; i < 30; i++) passo(.0001); zaac.rotation.y = cur.az; zaac.scale.setScalar(foco ? .85 : 1.12); r.shadowMap.needsUpdate = true; desenha(); } return; }
    passo(Math.min(.05, real)); desenha();
    if (nasce > 2 && nasce < 12) { lento += real > .04 ? 1 : -1; if (lento > 45) { lento = -999; r.setPixelRatio(1); sol.castShadow = false; mede(); } }
  }
  new IntersectionObserver(e => { noAr = e[0].isIntersecting; }, { rootMargin: "80px" }).observe(raiz);
  new ResizeObserver(mede).observe(raiz.querySelector(".palco3d")); mede(); if (INICIO) aceno = 5;
  (document.fonts?.ready || Promise.resolve()).then(() => { passo(.016); desenha(); raiz.classList.add("pronto"); requestAnimationFrame(laco); });
  raiz.irPara = ir; if (location.hostname === "localhost") window.__mundo = { passo, desenha, ir, quadros: () => nq, info: () => r.info.render };
}
