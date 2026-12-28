// 병원 홈페이지 3D 첫 화면
// 1) 게임 목록을 화면에 그리고  2) 컴퓨터가 충분히 빠르면 그림 자리에 진짜 3D를 올립니다.
//    3D를 못 쓰거나 느리면 같은 모습의 그림(img 폴더)이 그대로 남습니다.

const $ = s => document.querySelector(s);
const list = $('#game-list'), modeBtn = $('#mode'), lampBtn = $('#lamp'), note = $('#note');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const saved = { get(k = 'mode') { try { return localStorage.getItem('home3d-' + k); } catch { return null; } }, set(v, k = 'mode') { try { localStorage.setItem('home3d-' + k, v); } catch {} } };

// ───── 게임 카드 ─────
const tidy = s => s.replace(/·/g, '\u2060·\u2060'); // '혈액·체액'이 줄 끝에서 갈라지지 않게
const cards = GAMES.map(g => {
  const el = document.createElement(g.url ? 'a' : 'div');
  el.className = g.url ? 'game' : 'game soon';
  if (g.url) el.href = g.url;
  const pic = document.createElement('div'); pic.className = 'pic';
  const img = document.createElement('img'); img.alt = ''; img.src = 'img/' + (g.model || 'box') + '.webp'; pic.append(img);
  const h = document.createElement('h2'); h.textContent = tidy(g.title);
  const p = document.createElement('p'); p.textContent = tidy(g.description);
  el.append(pic, h, p); list.append(el); // 카드 전체(3D 물건, 제목, 설명)가 게임으로 가는 링크입니다
  if (!g.url) { const b = document.createElement('span'); b.className = 'tag'; b.textContent = '준비 중'; p.append(b); }
  return { g, el, pic };
});

// ───── 3D 켜고 끄기 ─────
let stage = null, asked = 0;
const flip = (b, on) => { b.setAttribute('aria-checked', on); b.textContent = on ? '켜짐' : '꺼짐'; };
const say = t => { note.textContent = t; $('#why').textContent = t; };
const loadThree = () => window.THREE ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'three.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });

async function turnOn(forced) {
  const me = ++asked; flip(modeBtn, false); say('');
  try {
    await loadThree(); if (me !== asked) return; // 기다리는 사이에 다시 껐으면 그만둡니다
    stage = makeStage(forced);
    document.body.classList.add('on3d');
  } catch { turnOff(forced ? '이 기기에서는 3D를 켤 수 없어 그림으로 보여 드려요.' : ''); }
}
function turnOff(why = '') {
  asked++; stage?.stop(); stage = null;
  document.body.classList.remove('on3d'); flip(modeBtn, true); say(why);
}
modeBtn.onclick = () => { if (modeBtn.getAttribute('aria-checked') === 'false') { saved.set('lite'); turnOff(); } else { saved.set('3d'); turnOn(true); } };

// ───── 조명 끄기 ─────
let dark = saved.get('lamp') === 'off'; // 조명을 껐는지
const setLamp = () => { document.body.classList.toggle('nolamp', dark); flip(lampBtn, dark); stage?.lamp(); };
lampBtn.onclick = () => { dark = !dark; saved.set(dark ? 'off' : 'on', 'lamp'); setLamp(); };
setLamp();

// ───── 설정 창과 전체 화면 ─────
const box = $('#settings'), full = $('#full');
$('#gear').onclick = () => box.showModal();
$('#close').onclick = () => box.close();
box.onclick = e => { const r = box.getBoundingClientRect(); if (e.target === box && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) box.close(); }; // 창 바깥을 누르면 닫기
full.hidden = !document.fullscreenEnabled;
full.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { full.hidden = true; });
document.addEventListener('fullscreenchange', () => { full.textContent = document.fullscreenElement ? '전체 화면 끝내기' : '전체 화면'; });

if (saved.get() === 'lite') flip(modeBtn, true); else turnOn(saved.get() === '3d');

// ───── 3D 무대 ─────
function makeStage(forced) {
  const T = THREE, canvas = $('#gl').cloneNode(); $('#gl').replaceWith(canvas);
  // 그래픽 장치가 없는 컴퓨터에서는 여기서 멈추고 그림으로 남습니다.
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, failIfMajorPerformanceCaveat: !forced });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(17, 1, 1, 400);

  { // 반사에 쓰는 스튜디오 조명판
    const e = new T.Scene(); e.background = new T.Color('#7f918e');
    [[0, 9, 2, 9, 7, 5], [-9, 3, 4, 3, 9, 4], [9, 2, 5, 2, 8, 2.6], [1.5, 3, 11, 12, 7, 1.2], [0, -8, 0, 20, 20, .45]].forEach(([x, y, z, w, h, k]) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m);
    });
    const g = new T.PMREMGenerator(R); scene.environment = g.fromScene(e, .03).texture; g.dispose();
  }
  const sun = new T.DirectionalLight('#fff4e4', 1.55); sun.castShadow = true; sun.shadow.radius = 3.5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  const fill = new T.DirectionalLight('#ffffff', .4); fill.position.set(2, 2, 12); scene.add(sun, sun.target, fill);

  // 재질
  const mat = (color, roughness = .45, metalness = 0, more = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: metalness ? 1 : .8, ...more });
  const palette = () => ({
    white: mat('#f4f1ea', .5), pod: mat('#a9dccf', .75), mint: mat('#7fd6c6', .5), teal: mat('#12776c', .45), navy: mat('#17343a', .35),
    red: mat('#d92b2f', .16), coral: mat('#ff7d5c', .35), yellow: mat('#ffc83d', .3), blue: mat('#4d86d8', .38), gold: mat('#e0b45c', .22, 1), steel: mat('#dfe6e8', .2, 1),
    skinA: mat('#f2c6a0', .6), skinB: mat('#e2a87c', .6), skinC: mat('#f6d2b3', .6), hairA: mat('#2b211d', .5), hairB: mat('#5a3825', .5),
    glass: mat('#ffffff', .05, 0, { transparent: true, opacity: .055, depthWrite: false, side: T.DoubleSide }),
    mask: mat('#cfe9f7', .65, 0, { side: T.DoubleSide }), cap: mat('#5cc2b1', .6, 0, { side: T.DoubleSide }),
  });

  // 모양 만들기 도구
  const put = (o, x = 0, y = 0, z = 0) => (o.position.set(x, y, z), o);
  const rot = (o, x = 0, y = 0, z = 0) => (o.rotation.set(x, y, z), o);
  const G = (...c) => { const g = new T.Group(); c.flat().forEach(o => g.add(o)); return g; };
  const grow = (k, ...c) => { const g = G(...c); g.scale.setScalar(k); return g; };
  const mesh = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = !m.transparent; return o; };
  const sph = (r, m, sx = 1, sy = 1, sz = 1) => { const o = mesh(new T.SphereGeometry(r, 40, 28), m); o.scale.set(sx, sy, sz); return o; };
  const cyl = (a, b, h, m) => mesh(new T.CylinderGeometry(a, b, h, 56), m);
  const cone = (r, h, m) => mesh(new T.ConeGeometry(r, h, 32), m);
  const cap = (r, l, m) => mesh(new T.CapsuleGeometry(r, l, 8, 20), m);
  const tor = (r, t, m, arc = Math.PI * 2) => mesh(new T.TorusGeometry(r, t, 20, 72, arc), m);
  const lathe = (p, m) => mesh(new T.LatheGeometry(new T.SplineCurve(p.map(q => new T.Vector2(...q))).getPoints(48).map(q => new T.Vector2(Math.max(0, q.x), q.y)), 56), m);
  const tube = (p, r, m, closed = false) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q)), closed), 72, r, 12, closed), m);
  const box = (w, h, d, m, r = .08) => {
    const s = new T.Shape(), x = -w / 2, y = -h / 2, b = Math.min(r * .6, d / 3);
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new T.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, b - d / 2); return mesh(g, m);
  };
  // 머리 둘레의 한 조각 (마스크, 모자, 머리카락에 사용). a: 좌우 폭, t0~t1: 위에서 아래로의 각도
  const shell = (r, a, t0, t1, m, back = false) => mesh(new T.SphereGeometry(r, 48, 28, (back ? -Math.PI / 2 : Math.PI / 2) - a, a * 2, t0, t1 - t0), m);
  const onHead = (r, u, v) => [Math.sin(u) * Math.sin(v) * r, Math.cos(v) * r, Math.cos(u) * Math.sin(v) * r];

  const text = (s, size) => { // 물건에 붙이는 글자
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.font = '800 210px "Pretendard Variable", "Malgun Gothic", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#0d4a43'; x.fillText(s, 128, 138);
    const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; return new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: m, transparent: true }));
  };

  const HEAD = 1.2, HR = .42;
  const face = (M, skin) => G(sph(HR, skin), [-1, 1].map(s => put(sph(.075, skin, .6, 1, 1), s * HR * .99, -.02, 0)), [-1, 1].map(s => put(sph(.042, M.navy, 1, 1.25, .6), ...onHead(HR * 1.0, s * .36, 1.44))));
  const torso = m => { const o = lathe([[0, 0], [.52, 0], [.56, .06], [.55, .3], [.47, .56], [.3, .74], [.14, .84], [0, .86]], m); o.scale.z = .74; return o; };

  const MODELS = {
    // FIND HIM: 선생님 셋 중 한 명이 뚜껑 없는 주사기를 들고 있고, 돋보기가 훑고 지나갑니다
    find(M) {
      const doctor = (skin, hair, bad) => {
        const head = G(face(M, skin), rot(shell(HR * 1.07, Math.PI, 0, 1.02, hair), -.28), shell(HR * 1.06, 1.75, .5, 1.95, hair, true),
          bad ? put(tor(.08, .02, M.navy, Math.PI), 0, -.2, .38) : put(rot(tor(.1, .02, M.navy, Math.PI), 0, 0, Math.PI), 0, -.12, .4)); head.position.y = HEAD;
        const v = new T.Shape(); v.moveTo(-.17, .3); v.lineTo(.17, .3); v.lineTo(0, -.12);
        const g = G(torso(M.white), put(rot(mesh(new T.ShapeGeometry(v), M.teal), -.42), 0, .5, .372), head,
          tube([[-.17, .8, .12], [-.2, .62, .33], [-.08, .42, .43], [.1, .42, .43], [.2, .62, .33], [.17, .8, .12]], .02, M.navy), put(rot(cyl(.055, .055, .04, M.steel), Math.PI / 2), 0, .4, .455),
          put(rot(cap(.105, .42, M.white), 0, 0, -.16), -.55, .36, .05));
        if (bad) g.add(put(rot(cap(.105, .3, M.white), 0, 0, .9), .62, .6, .1), put(sph(.11, skin), .82, .78, .14),
          put(rot(grow(1.45, cyl(.075, .075, .42, M.white), put(cyl(.078, .078, .2, M.red), 0, .06), put(cyl(.022, .022, .2, M.steel), 0, -.3), put(cyl(.08, .08, .03, M.steel), 0, -.4), put(cyl(.012, .012, .34, M.steel), 0, .38), put(sph(.04, M.red, 1, 1.4, 1), 0, .58)), 0, 0, -.3), .95, 1.12, .2)); // 뚜껑 없는 주사기
        else g.add(put(rot(cap(.105, .42, M.white), 0, 0, .16), .55, .36, .05));
        return g;
      };
      const docs = [put(doctor(M.skinB, M.hairA), -.78, 0, .05), put(doctor(M.skinA, M.hairA), -.12, 0, -.45), put(doctor(M.skinC, M.hairB, true), .46, 0, .1)];
      const lens = G(tor(.44, .062, M.yellow), rot(cyl(.42, .42, .02, M.glass), Math.PI / 2), put(cyl(.05, .05, .16, M.steel), 0, -.56), put(cap(.085, .4, M.coral), 0, -.88)); lens.rotation.z = -.5;
      const g = G(docs, lens);
      return { o: g, move(t, h) {
        const x = -.12 + Math.sin(t * .8 + .2) * .5; lens.position.set(x, .98 + Math.sin(t * 1.6) * .04, .95);
        docs.forEach(d => { const near = Math.max(0, 1 - Math.abs(d.position.x - x * .92) / .6); d.scale.setScalar(.64 * (1 + near * .16)); });
      } };
    },
    // O/X 퀴즈: 커다란 O와 X, 앞에는 핏방울
    ox(M) {
      const o = put(tor(.44, .155, M.white), -.62, .66, -.2), x = put(G(rot(box(.3, 1.3, .3, M.yellow, .12), 0, 0, .785), rot(box(.3, 1.3, .3, M.yellow, .12), 0, 0, -.785)), .66, .62, -.2);
      const drop = G(lathe([[0, 0], [.2, .03], [.34, .16], [.37, .34], [.28, .56], [.13, .8], [.03, 1], [0, 1.04]], M.red), [-1, 1].map(s => put(sph(.038, M.white, 1, 1.25, .5), s * .12, .36, .345)), put(rot(tor(.075, .018, M.white, Math.PI), 0, 0, Math.PI), 0, .28, .36));
      drop.position.set(0, 0, .55); drop.scale.setScalar(.78);
      return { o: G(o, x, drop), move(t) {
        const a = Math.max(0, Math.sin(t * 1.5)), b = Math.max(0, -Math.sin(t * 1.5)); o.position.y = .66 + a * .26; x.position.y = .62 + b * .26; o.rotation.y = a * .5; x.rotation.y = -b * .5;
        const q = Math.sin(t * 3) * .035; drop.scale.set(.78 - q, .78 + q, .78 - q); drop.rotation.z = Math.sin(t * 1.5) * .1;
      } };
    },
    // SAFE GEAR: 모자, 고글, 마스크, 장갑이 차례로 장착됩니다
    gear(M) {
      const at = (...c) => put(G(...c), 0, HEAD, 0);
      const mask = at(shell(HR * 1.09, 1.08, 1.6, 2.62, M.mask), [1.82, 2.02, 2.22].map(v => tube([-.9, -.45, 0, .45, .9].map(u => onHead(HR * 1.095, u, v)), .009, M.white)), [-1, 1].map(s => tube([onHead(HR * 1.09, s * 1.06, 1.68), onHead(HR * 1.1, s * 1.35, 1.5), onHead(HR * 1.08, s * 1.62, 1.45)], .012, M.white)));
      const ring = [...Array(28)].map((_, i) => { const a = i / 28 * 6.2832, k = p => Math.sign(p) * Math.pow(Math.abs(p), .55); return onHead(HR * 1.15, k(Math.cos(a)) * .86, 1.36 - k(Math.sin(a)) * .24); });
      const goggles = at(tube(ring, .034, M.coral, true), shell(HR * 1.17, .84, 1.13, 1.59, M.glass), put(rot(tor(HR * 1.07, .03, M.navy, Math.PI * 1.12), Math.PI / 2, 0, Math.PI * .94), 0, HR * .21, 0));
      const hat = at(rot(shell(HR * 1.1, Math.PI, 0, 1.12, M.cap), -.16), put(rot(tor(HR * .99, .035, M.cap), Math.PI / 2 - .16), 0, HR * .47, .03));
      const hand = s => { const g = G(sph(.15, M.blue, 1, 1.1, .5), [-.105, -.035, .035, .105].map((x, i) => put(rot(cap(.036, [.15, .2, .19, .13][i], M.blue), 0, 0, -x * 1.6), x * 1.2, .22 + [0, .025, .02, -.015][i], 0)), put(rot(cap(.04, .12, M.blue), 0, 0, s * .85), -s * .19, .03, 0), put(cyl(.095, .11, .2, M.blue), 0, -.2)); return put(g, s * .78, .98, .3); };
      const hands = [hand(-1), hand(1)];
      const arms = [-1, 1].map(s => tube([[s * .42, .6, 0], [s * .66, .34, .12], [s * .8, .4, .27], [s * .79, .72, .3]], .115, M.mint));
      const g = G(torso(M.mint), put(rot(tor(.17, .035, M.white), Math.PI / 2), 0, .8, 0), put(box(.08, .32, .02, M.white, .009), 0, .44, .43), put(box(.32, .08, .02, M.white, .009), 0, .44, .43), put(face(M, M.skinC), 0, HEAD, 0), rot(put(shell(HR * 1.05, Math.PI, 0, 1.0, M.hairA), 0, HEAD, 0), -.2), arms, hands, mask, goggles, hat);
      const ease = k => { k = Math.min(1, Math.max(0, k)); return 1 - Math.pow(1 - k, 3); };
      return { o: g, move(t) { // 9초마다 한 번씩 벗었다가 다시 장착
        const c = (t + 4) % 9, off = i => c < 1 ? ease(c) : 1 - ease((c - 1.3 - i * .45) / .5);
        const a = off(0), b = off(1), d = off(2), e = off(3);
        hat.position.set(0, HEAD + a * .5, 0); mask.position.set(-b * .42, HEAD - b * .1, b * .62); goggles.position.set(d * .42, HEAD + d * .12, d * .62);
        hands.forEach((h, i) => { h.position.y = .98 + e * .3; h.rotation.z = (i ? -1 : 1) * (.06 + Math.sin(t * 2) * .05); });
      } };
    },
    // 감염관리 CSI: 투약 카트와 인슐린 펜, 핏자국 옆에 놓인 증거 번호표
    csi(M) {
      const drawer = (y, h) => put(G(box(.86, h, .06, M.mint, .04), put(rot(cap(.022, .3, M.steel), 0, 0, Math.PI / 2), 0, 0, .06)), 0, y, .33);
      const drawers = [drawer(.96, .2), drawer(.7, .24), drawer(.4, .28)]; drawers[1].add(put(box(.78, .16, .5, M.white, .03), 0, -.02, -.27));
      const cart = G(put(box(1, .98, .62, M.white, .07), 0, .68), drawers, put(box(1.1, .07, .72, M.teal, .03), 0, 1.2), put(rot(tube([[-.24, 0, 0], [-.24, 0, .16], [.24, 0, .16], [.24, 0, 0]], .025, M.steel), 0, -Math.PI / 2), -.52, 1.02),
        put(cyl(.13, .11, .24, M.coral), -.3, 1.35, 0), put(cyl(.14, .14, .05, M.white), -.3, 1.49, 0), put(box(.34, .13, .26, M.yellow, .03), .16, 1.3, 0),
        [-1, 1].flatMap(x => [-1, 1].map(z => put(rot(cyl(.09, .09, .07, M.navy), 0, 0, Math.PI / 2), x * .4, .09, z * .22))));
      put(cart, -.42, 0, -.3); cart.rotation.y = .3;
      const pen = G(cyl(.13, .13, .72, M.blue), put(cyl(.132, .132, .1, M.white), 0, .2), put(box(.12, .2, .05, M.white, .02), 0, -.06, .12), put(cyl(.1, .1, .2, M.yellow), 0, .47), put(cyl(.115, .115, .05, M.yellow), 0, .58),
        put(cyl(.105, .105, .36, M.white), 0, -.54), put(cyl(.108, .108, .16, M.red), 0, -.56), put(cyl(.05, .08, .1, M.steel), 0, -.76), put(cyl(.012, .012, .24, M.steel), 0, -.92));
      const spot = (x, z, r) => put(sph(r, M.red, 1.25, .14, 1), x, .012, z);
      const sign = (n, x, z, r) => { const g = G(put(rot(box(.34, .4, .03, M.yellow, .03), -.3), 0, .2, .06), put(rot(box(.34, .4, .03, M.yellow, .03), .3), 0, .2, -.06), put(rot(text(n, .32), -.3), 0, .2, .082)); g.rotation.y = r; return put(g, x, 0, z); };
      const signs = [sign('1', -.42, .72, .15), sign('2', .98, .12, -.3)];
      return { o: G(cart, pen, signs, spot(.3, .72, .15), spot(.54, .84, .06), spot(.1, .9, .045)), move(t) {
        pen.position.set(.44, 1.13 + Math.sin(t * 1.6) * .06, .42); pen.rotation.set(0, t * .5, -.42 + Math.sin(t * .9) * .06, 'ZXY');
        drawers[1].position.z = .33 + (1 - Math.cos(t * .9)) * .11;
        signs.forEach((s, i) => { s.position.y = Math.max(0, Math.sin(t * 1.3 + i * 3) - .8) * .5; });
      } };
    },
    // 새 게임을 추가했을 때 쓰는 기본 물건
    box(M) {
      const cube = put(G(box(1.15, 1.15, 1.15, M.yellow, .14), put(text('?', .9), 0, 0, .58)), 0, .72, 0);
      return { o: G(cube), move(t) { cube.position.y = .76 + Math.sin(t * 1.6) * .09; cube.rotation.z = Math.sin(t * 1.1) * .06; } };
    },
  };

  // 위에서 내려오는 빛줄기
  const beamTex = (() => { const w = 128, h = 256, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = j / h, half = .1 + v * .36, k = Math.max(0, 1 - Math.abs(i / w - .5) / half), q = (j * w + i) * 4; d.data[q] = 255; d.data[q + 1] = 250; d.data[q + 2] = 228; d.data[q + 3] = 255 * Math.pow(k, .8) * Math.min(1, v * 3) * (1 - .45 * v) * Math.min(1, (1 - v) * 9); }
    x.putImageData(d, 0, 0); return new T.CanvasTexture(c); })();
  const glowMat = (map, opacity) => new T.MeshBasicMaterial({ map, color: '#fff3d0', transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending });

  const M = palette(), POD = 1.3;
  const actors = cards.map((c, i) => {
    const model = (MODELS[c.g.model] || MODELS.box)(M), h = [.42, .62][i % 2], turn = G(model.o); turn.position.y = h;
    const beam = new T.Mesh(new T.PlaneGeometry(3.9, 4.4), glowMat(beamTex, .3)), ring = new T.Mesh(new T.TorusGeometry(POD, .026, 8, 96), glowMat(null, 1));
    put(beam, 0, h + 1.85, -1.4); rot(put(ring, 0, h - .02, 0), Math.PI / 2);
    const floor = rot(new T.Mesh(new T.CircleGeometry(2.6, 48), new T.ShadowMaterial({ opacity: .3, color: '#032b27' })), -Math.PI / 2); floor.receiveShadow = true;
    const g = G(put(cyl(POD, POD, h, M.pod), 0, h / 2), turn, beam, ring, floor); scene.add(g);
    const a = { c, g, turn, beam, ring, model, hover: 0, want: 0, spin: 0, t: i * .6 };
    const on = v => () => { a.want = v; wakeUp(6000); };
    c.el.onpointerenter = e => e.pointerType === 'mouse' && on(1)(); c.el.onpointerleave = on(0); c.el.onpointerdown = on(1); c.el.onfocus = () => c.el.matches(':focus-visible') && on(1)(); c.el.onblur = on(0);
    return a;
  });

  // ───── 화면 크기에 맞추기: 카드의 그림 자리에 물건을 놓습니다 ─────
  let W = 1, H = 1, sharp = 1; const PITCH = .15, ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 0, 1), 0);
  function layout() {
    W = document.documentElement.clientWidth; H = document.body.offsetHeight;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(5e6 / (W * H))) * sharp); R.setSize(W, H);
    cam.aspect = W / H; const d = H / 200 / Math.tan(cam.fov * Math.PI / 360); cam.far = d * 2 + 50; cam.position.set(0, Math.sin(PITCH) * d, Math.cos(PITCH) * d); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const s = Math.max(W, H) / 200 + 1, k = sun.shadow.camera; k.left = -s; k.right = s; k.top = s; k.bottom = -s; k.near = 1; k.far = 80; k.updateProjectionMatrix();
    sun.position.set(-7, 19, 12).multiplyScalar(1.4); sun.shadow.mapSize.setScalar(W > 640 ? 2048 : 1024); sun.shadow.map?.dispose(); sun.shadow.map = null;
    const y0 = document.body.getBoundingClientRect().top;
    actors.forEach(a => { const r = a.c.pic.getBoundingClientRect(), x = r.left + r.width / 2, s = Math.min(r.width / 292, r.height / 296), y = r.bottom - y0 - 30 * s;
      ray.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / H * 2 }, cam); ray.ray.intersectPlane(plane, a.g.position); a.g.scale.setScalar(s);
      const h = a.g.children[0].geometry.parameters.height, tall = W <= 640 ? 4.4 : Math.max(4.4, y / 100 / s - h + 1.2); a.beam.scale.y = tall / 4.4; a.beam.position.y = h - .35 + tall / 2; // 빛줄기는 화면 위 끝에서 시작
      a.face = -(x / W - .5) * .42; });
    wakeUp(1500);
  }

  // ───── 움직임: 한동안 손대지 않으면 멈춰서 컴퓨터를 쉬게 합니다 ─────
  let until = 0, running = false, last = 0, dead = false, frames = -12, time = 0;
  function pose(dt) {
    const any = actors.some(a => a.want);
    for (const a of actors) {
      a.t += dt * (calm.matches ? 0 : 1); a.hover += (a.want - a.hover) * Math.min(1, dt * 8); a.model.move(calm.matches ? 1.4 : a.t);
      a.turn.rotation.y = a.face + (calm.matches ? 0 : Math.sin(a.t * .7) * .16 + a.hover * Math.sin(a.t * 2) * .25); a.turn.position.y = a.g.children[0].geometry.parameters.height + a.hover * .1;
      const lit = any ? .1 + a.hover * .42 : .28; a.beam.material.opacity += (lit - a.beam.material.opacity) * Math.min(1, dt * 8); a.ring.material.opacity = .75 + a.hover * .25;
    }
  }
  function draw(now) {
    if (dead) return; const raw = (now - last) / 1000; last = now;
    if (raw < 3 && ++frames > 0) { time += raw; if (frames >= 40 || time > 4) { const fps = frames / time; frames = time = 0; // 느리면 먼저 덜 선명하게, 그래도 느리면 그림으로
      if (fps < 25) { if (sharp > .6) { sharp -= .25; layout(); } else if (!forced) { saved.set('lite'); return turnOff('이 컴퓨터에 맞춰 가벼운 화면으로 바꿨어요.'); } } } }
    pose(Math.min(raw, .05)); R.render(scene, cam);
    if (document.hidden || now > until) { running = false; return; }
    requestAnimationFrame(draw);
  }
  function wakeUp(ms) { until = Math.max(until, performance.now() + (calm.matches ? Math.min(ms, 800) : ms)); if (!running && !dead) { running = true; last = performance.now(); requestAnimationFrame(draw); } }

  const stirred = () => wakeUp(12000), shown = () => document.hidden || wakeUp(3000), resized = new ResizeObserver(layout);
  addEventListener('pointermove', stirred, { passive: true }); addEventListener('scroll', stirred, { passive: true }); document.addEventListener('visibilitychange', shown);
  canvas.addEventListener('webglcontextlost', () => dead || turnOff('가벼운 화면으로 바꿨어요.'));
  layout(); pose(0); R.render(scene, cam); resized.observe(document.body); wakeUp(20000);
  const lamp = () => { actors.forEach(a => { a.beam.visible = a.ring.visible = !dark; }); wakeUp(1500); }; lamp();
  return { lamp, R, scene, cam, actors, pose, layout, stop() {
    dead = true; resized.disconnect(); removeEventListener('pointermove', stirred); removeEventListener('scroll', stirred); document.removeEventListener('visibilitychange', shown);
    cards.forEach(c => ['onpointerenter', 'onpointerleave', 'onpointerdown', 'onfocus', 'onblur'].forEach(k => c.el[k] = null)); R.dispose(); R.forceContextLoss();
  } };
}
