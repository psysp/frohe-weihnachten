/* The 3D Christmas scene. One unit is about half a metre; the tree stands at the origin. */
import * as T from './three.module.min.js';

export function start3d(canvas, onLost, duo) {
const V = (x, y, z) => new T.Vector3(x, y, z), TAU = Math.PI * 2, {sin, cos, max, min, abs, PI} = Math;
const R = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => max(a, min(b, x));
const smooth = (a, b, x) => {x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)};
const hash = (x, y, z = 0) => {const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s)};
const calm = matchMedia('(prefers-reduced-motion:reduce)');

const gl = new T.WebGLRenderer({canvas, alpha: true, antialias: true});
gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 1, 160);
scene.fog = new T.Fog('#dcaea9', 30, 110);

/* Light */
scene.add(new T.HemisphereLight('#d3eaf5', '#e9b9b0', 1.75));
const sun = new T.DirectionalLight('#fff1dc', 2.1);
sun.position.set(-9, 12, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, {left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 36});
sun.shadow.normalBias = .04; scene.add(sun);
const warm = new T.PointLight('#ffb35c', 26, 11); warm.position.set(0, 2.4, 2.9); scene.add(warm);

/* Many coloured shapes baked into one mesh, so that phones draw few objects */
const mat = new T.MeshLambertMaterial({vertexColors: true, flatShading: true, side: T.DoubleSide});
const part = (g, c, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) =>
  [g, c, new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), V(...s))];
const limb = (a, b, r1, r2, c) => {const A = V(...a), B = V(...b), d = B.clone().sub(A);
  return [new T.CylinderGeometry(r2, r1, d.length(), 7), c, new T.Matrix4().compose(A.add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))]};
const bake = parts => {const pos = [], nor = [], col = [];
  for (const [g0, c, m] of parts) {
    const g = (g0.index ? g0.toNonIndexed() : g0.clone()).applyMatrix4(m), n = g.attributes.position.count, k = c && new T.Color(c);
    for (const v of g.attributes.position.array) pos.push(v);
    for (const v of g.attributes.normal.array) nor.push(v);
    if (k) for (let i = 0; i < n; i++) col.push(k.r, k.g, k.b); else for (const v of g.attributes.color.array) col.push(v);
  }
  const o = new T.BufferGeometry();
  for (const [n, a] of [['position', pos], ['normal', nor], ['color', col]]) o.setAttribute(n, new T.Float32BufferAttribute(a, 3));
  return o};
const mesh = (g, cast = true, take = false) => {const m = new T.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = take; return m};
const ball = new T.IcosahedronGeometry(1, 2), box = new T.BoxGeometry(1, 1, 1);
const dotTex = (stops => {const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  stops.forEach(([o, a]) => g.addColorStop(o, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c)});
const flakeTex = dotTex([[0, 1], [.55, .95], [1, 0]]), glowTex = dotTex([[0, .9], [.25, .38], [1, 0]]);
const glow = (c, s, o) => {const g = new T.Sprite(new T.SpriteMaterial({map: glowTex, color: c, opacity: o, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false})); g.scale.setScalar(s); return g};

/* Snowy ground */
const groundY = (x, z) => {const r = Math.hypot(x, z); return smooth(5, 20, r) * (sin(x * .23 + 1) * cos(z * .19) * .9 + sin(x * .09 - z * .13) * .7)};
{const g = new T.PlaneGeometry(170, 170, 85, 85).rotateX(-PI / 2), p = g.attributes.position;
 for (let i = 0; i < p.count; i++) p.setY(i, groundY(p.getX(i), p.getZ(i)));
 g.computeVertexNormals();
 const m = new T.Mesh(g, new T.MeshLambertMaterial({color: '#f3f8fc'})); m.receiveShadow = true; scene.add(m)}

/* Mountains: the front sector stays open for the camera */
{const parts = [], rock = ['#5c8796', '#6d8f9c', '#4e7a8a'].map(c => new T.Color(c)), snow = new T.Color('#ffffff'), k = new T.Color();
 const peak = (a, d, h, r) => {
  const g = new T.ConeGeometry(r, h, 11, 7).toNonIndexed(), p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) {const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = v => Math.round(v * 20), u = .5 - y / h;
    const n = hash(q(x) + a * 99, q(y), q(z)) - .5, f = 1 + n * .5 * smooth(0, .2, u);
    p.setXYZ(i, x * f, y + n * h * .1 * smooth(.02, .2, u), z * f)}
  for (let i = 0; i < p.count; i += 3) {const u = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 / h + .5, n = hash(i, a * 10);
    k.copy(u > .47 + n * .2 ? snow : rock[i / 3 % 3]); for (let j = 0; j < 3; j++) col.push(k.r, k.g, k.b)}
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  parts.push(part(g, null, [sin(a) * d, h / 2 - 1.2, cos(a) * d], [0, a * 7, 0]))};
 for (let i = 0; i < 17; i++) peak(1.25 + i * .237, 45 + hash(i, 1) * 5, 10.5 + hash(i, 2) * 4, 8.5 + hash(i, 3) * 3);
 for (let i = 0; i < 17; i++) peak(1.13 + i * .245, 33 + hash(i, 4) * 4, 5.5 + hash(i, 5) * 3, 5.5 + hash(i, 6) * 2.5);
 scene.add(mesh(bake(parts), false))}

/* Moon and stars */
const moon = new T.Mesh(new T.SphereGeometry(2.5, 28, 20), new T.MeshBasicMaterial({color: '#fff3d6', fog: false})); moon.position.set(-6, 12.6, -56);
const halo = glow('#ffe9bd', 17, .55); halo.position.copy(moon.position);
const spots = [[-.7, .8, .55], [.9, .4, .35], [.25, -.9, .7], [-1.3, -.5, .3]].map(([x, y, r]) => {const m = new T.Mesh(new T.CircleGeometry(r, 18), new T.MeshBasicMaterial({color: '#ecd9b3', fog: false})); m.position.set(-6 + x, 12.6 + y, -53.4); return m});
const sky = new T.Group(); sky.add(moon, halo, ...spots); scene.add(sky);
const stars = [0, 1, 2].map(n => {const a = []; for (let i = 0; i < 90; i++) {const t = R(1.3, 4.98), e = R(.2, .62); a.push(sin(t) * 90 * cos(e), sin(e) * 90, cos(t) * 90 * cos(e))}
 const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3));
 const p = new T.Points(g, new T.PointsMaterial({map: flakeTex, size: .34 + n * .14, transparent: true, depthWrite: false, fog: false})); scene.add(p); return p});

/* Forest */
{const tier = (r, h, y) => part(new T.ConeGeometry(r, h, 8), '#1e685a', [0, y, 0]), cap = (r, h, y) => part(new T.ConeGeometry(r, h, 8), '#f7fbfd', [0, y, 0], [0, .3, 0]);
 const g = bake([limb([0, -.3, 0], [0, .5, 0], .14, .14, '#50362a'), tier(1, 1.3, 1), cap(.66, .84, 1.3), tier(.78, 1.15, 1.75), cap(.5, .74, 2.03), tier(.54, 1, 2.45), cap(.37, .7, 2.66)]);
 const spot = []; for (let i = 0; spot.length < 95 && i < 900; i++) {const a = 1.5 + hash(i, 7) * 3.28, d = 9.5 + hash(i, 8) * 18, x = sin(a) * d, z = cos(a) * d;
  if (Math.hypot(x + 5, z + 8.5) > 3.1 && !(abs(x + 3.8) < 1.7 && z > -9 && z < 0) && spot.every(s => Math.hypot(s[0] - x, s[1] - z) > 1.3)) spot.push([x, z, .6 + hash(i, 9) * .65])}
 const m = new T.InstancedMesh(g, mat, spot.length), o = new T.Object3D();
 spot.forEach(([x, z, s], i) => {o.position.set(x, groundY(x, z), z); o.rotation.y = i; o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix)}); scene.add(m)}

/* Cabin with smoke */
const cabin = new T.Group(); cabin.position.set(-5, groundY(-5, -8.5), -8.5); cabin.rotation.y = .42; scene.add(cabin);
{const roof = new T.Shape([[-1.75, 0], [0, 1.45], [1.75, 0], [1.5, -.12], [0, 1.12], [-1.5, -.12]].map(p => new T.Vector2(...p)));
 const gable = new T.Shape([[-1.3, 0], [1.3, 0], [0, 1.1]].map(p => new T.Vector2(...p)));
 const logs = []; for (let i = 0; i < 6; i++) logs.push(part(box, i % 2 ? '#8d4c36' : '#9d5940', [0, .15 + i * .27, 0], [0, 0, 0], [2.6, .27, 2.3]));
 cabin.add(mesh(bake([...logs, part(new T.ExtrudeGeometry(gable, {depth: 2.3, bevelEnabled: false}), '#8d4c36', [0, 1.62, -1.15]),
  part(new T.ExtrudeGeometry(roof, {depth: 2.9, bevelEnabled: false}), '#ffffff', [0, 1.72, -1.45]),
  part(box, '#7b3a32', [.8, 2.7, -.4], [0, 0, 0], [.42, 1.2, .42]), part(box, '#ffffff', [.8, 3.33, -.4], [0, 0, 0], [.54, .14, .54]),
  part(box, '#b51f2e', [0, .6, 1.17], [0, 0, 0], [.6, 1.2, .08]), part(new T.TorusGeometry(.16, .05, 6, 14), '#2f7a4f', [0, .8, 1.24])])));
 const pane = new T.MeshBasicMaterial({color: '#ffd37a'});
 for (const x of [-.82, .82]) {const m = new T.Mesh(box, pane); m.position.set(x, .85, 1.16); m.scale.set(.5, .55, .06); cabin.add(m)}
 const side = new T.Mesh(box, pane); side.position.set(1.31, .85, 0); side.scale.set(.06, .55, .8); cabin.add(side);
 const g = glow('#ffb95e', 3.6, .5); g.position.set(0, .8, 1.7); cabin.add(g)}
const smoke = [...Array(6)].map((_, i) => {const s = new T.Sprite(new T.SpriteMaterial({map: glowTex, color: '#ffffff', transparent: true, depthWrite: false})); s.userData.o = i / 6; cabin.add(s); return s});

/* Christmas tree */
const tree = new T.Group(); scene.add(tree);
const envelope = y => 1.98 * (1 - (y - .5) / 5.95);
const baubles = [];
{const parts = [limb([0, 0, 0], [0, 1, 0], .3, .26, '#6b4230')], white = new T.Color('#ffffff'), tone = ['#1f7d4f', '#1a7048'].map(c => new T.Color(c)), deep = new T.Color('#0f5236');
 for (let i = 0; i < 6; i++) {const r = 1.95 * (1 - i / 6.7), h = 1.75 * (1 - i * .06), y = .6 + i * .85, turn = i * .55, g = new T.ConeGeometry(r, h, 18, 3, true), p = g.attributes.position, col = [];
  for (let v = 0; v < p.count; v++) {const ring = Math.floor(v / 19), odd = v % 19 % 2;
   if (ring === 3) {const f = odd ? .8 : 1.06; p.setXYZ(v, p.getX(v) * f, p.getY(v) + (odd ? .16 : -.1), p.getZ(v) * f)}
   const c = ring === 3 ? (odd ? deep : white) : tone[(i + ring) % 2]; col.push(c.r, c.g, c.b)}
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); parts.push(part(g, null, [0, y + h / 2, 0], [0, turn, 0]));
  for (let j = i % 2; j < 9; j += 2) {const a = turn + j * 2 * TAU / 18; baubles.push([sin(a) * r * 1.03, y - .2, cos(a) * r * 1.03, .15 - i * .011])}}
 tree.add(mesh(bake(parts), true, false));
 const m = new T.InstancedMesh(new T.SphereGeometry(1, 16, 12), new T.MeshStandardMaterial({roughness: .22, metalness: .15}), baubles.length), o = new T.Object3D(), c = ['#e0263c', '#f2bd3d', '#f7f7f7', '#2f9bb3'];
 baubles.forEach(([x, y, z, s], i) => {o.position.set(x, y, z); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new T.Color(c[i % 4]))}); tree.add(m)}
const helix = t => {const y = .72 + t * 4.95, r = envelope(y) * .98 + .04, a = t * TAU * 5.5; return V(sin(a) * r, y, cos(a) * r)};
{class Coil extends T.Curve {getPoint(t) {return helix(t)}}
 tree.add(new T.Mesh(new T.TubeGeometry(new Coil(), 260, .022, 5), new T.MeshLambertMaterial({color: '#f2c14e', emissive: '#6b4a10'})))}
const NL = 84, bulbs = new T.InstancedMesh(new T.SphereGeometry(.068, 8, 6), new T.MeshBasicMaterial(), NL), bulbC = ['#ffe08a', '#ff5d5d', '#ffffff', '#86e2ff'].map(c => new T.Color(c));
for (let i = 0; i < NL; i++) {const p = helix((i + .5) / NL); bulbs.setMatrixAt(i, new T.Matrix4().setPosition(p.x * 1.03, p.y, p.z * 1.03)); bulbs.setColorAt(i, bulbC[i % 4])} tree.add(bulbs);
const star = new T.Group(); star.position.y = 6.32; tree.add(star);
{const s = new T.Shape([...Array(10)].map((_, i) => {const r = i % 2 ? .2 : .47, a = i * PI / 5; return new T.Vector2(sin(a) * r, cos(a) * r)}));
 star.add(new T.Mesh(new T.ExtrudeGeometry(s, {depth: .08, bevelSize: .06, bevelThickness: .09, bevelSegments: 1}).translate(0, 0, -.04), new T.MeshLambertMaterial({color: '#ffcf4a', emissive: '#a86a08', flatShading: true})))}
const starGlow = glow('#ffd879', 3.4, .75); starGlow.position.y = 6.32; const treeGlow = glow('#ffc873', 11, .2); treeGlow.position.set(0, 3, -1.5); scene.add(starGlow, treeGlow);

/* Gifts */
const gifts = [[-1.75, 1.35, .85, .7, '#c4212f', '#ffffff', .3], [-.75, 2.05, .6, .5, '#f2c14e', '#c4212f', -.3], [1.35, 1.65, .95, .8, '#2f8fa3', '#ffffff', -.2], [.4, 2.2, .5, .75, '#ffffff', '#c4212f', .5], [2.1, .5, .7, .5, '#23705c', '#f2c14e', .8], [-2.15, .1, .6, .9, '#7a3f86', '#f2c14e', .1]].map(([x, z, w, h, c, r, a], i) => {
 const m = mesh(bake([part(box, c, [0, h / 2, 0], [0, 0, 0], [w, h, w]), part(box, r, [0, h / 2, 0], [0, 0, 0], [w * .18, h * 1.03, w * 1.03]), part(box, r, [0, h / 2, 0], [0, 0, 0], [w * 1.03, h * 1.03, w * .18]),
  part(new T.TorusGeometry(.13, .035, 6, 12), r, [-.12, h + .1, 0], [0, 0, .7]), part(new T.TorusGeometry(.13, .035, 6, 12), r, [.12, h + .1, 0], [0, 0, -.7])]), true, true);
 m.position.set(x, 0, z); m.rotation.y = a; m.userData.i = i; scene.add(m); return m});

/* Reindeer look along +z with their hooves at y = 0 */
const herdGeo = (coat, dark, pale, horn, nose, scarf) => {
 const both = f => [f(-1), f(1)].flat();
 return {body: bake([part(ball, coat, [0, 1.05, 0], [0, 0, 0], [.31, .33, .62]), part(ball, coat, [0, 1.12, .36], [0, 0, 0], [.28, .33, .32]), part(ball, pale, [0, 1.1, -.5], [0, 0, 0], [.2, .22, .16])]),
  head: bake([limb([0, -.12, -.1], [0, .56, .3], .22, .13, coat), part(ball, pale, [0, .12, .2], [.5, 0, 0], [.13, .26, .1]),
   part(ball, coat, [0, .64, .38], [.2, 0, 0], [.17, .17, .25]), part(ball, pale, [0, .56, .6], [.15, 0, 0], [.12, .11, .17]), part(ball, nose, [0, .61, .76], [0, 0, 0], nose === '#e3172a' ? [.095, .09, .09] : [.06, .05, .05]),
   ...both(s => [part(ball, '#1c100d', [s * .15, .69, .47], [0, 0, 0], [.03, .04, .04]), part(new T.ConeGeometry(.08, .26, 6), dark, [s * .25, .74, .24], [0, 0, -s * 1.15]),
    limb([s * .07, .76, .3], [s * .27, 1.1, .16], .04, .035, horn), limb([s * .27, 1.1, .16], [s * .32, 1.46, .3], .035, .02, horn), limb([s * .19, .97, .22], [s * .19, 1.2, .44], .03, .018, horn), limb([s * .28, 1.14, .17], [s * .5, 1.34, .2], .03, .018, horn), limb([s * .3, 1.3, .24], [s * .2, 1.5, .1], .026, .016, horn)]),
   ...(scarf ? [part(new T.TorusGeometry(.19, .07, 7, 14), scarf, [0, .2, .1], [PI / 2 + .5, 0, 0]), part(box, scarf, [.13, -.02, .3], [.25, 0, .1], [.13, .42, .05]), part(box, '#ffffff', [.13, -.12, .285], [.25, 0, .1], [.135, .06, .06])] : [])]),
  leg: bake([limb([0, .08, 0], [0, -.42, .02], .11, .062, coat), limb([0, -.4, .02], [0, -.8, 0], .056, .046, dark), limb([0, -.78, 0], [0, -.88, .01], .055, .07, '#2c1a14')]),
  tail: bake([part(ball, pale, [0, .06, -.1], [.6, 0, 0], [.08, .15, .08])])}};
const brown = herdGeo('#9d6140', '#744530', '#f1ddc4', '#5a3c2c', '#33201a', '#23705c'), rudolph = herdGeo('#a86a45', '#7b4a32', '#f5e3cd', '#5a3c2c', '#e3172a', '#c4212f'), fawn = herdGeo('#b88560', '#8d6044', '#f7e8d6', '#6d4b38', '#33201a', '#c4212f');
const deer = (g, s = 1) => {const o = new T.Group(), b = new T.Group(), head = mesh(g.head), tail = mesh(g.tail); head.position.set(0, 1.2, .46); tail.position.set(0, 1.2, -.58);
 const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => {const l = mesh(g.leg); l.position.set(x * .17, .88, z * .37); b.add(l); return l});
 b.add(mesh(g.body), head, tail); o.add(b); o.scale.setScalar(s); return {o, b, head, tail, legs, hop: 0, p: R(0, 6)}};
const step = (d, ph, amp) => {d.legs.forEach((l, i) => l.rotation.x = sin(ph + (i === 0 || i === 3 ? 0 : PI)) * amp); d.b.position.y = abs(sin(ph)) * .06 * amp / .45; d.head.rotation.x = sin(ph * 2) * .05 * amp / .45};
const walkers = [[rudolph, 1, 1.15], [fawn, .74, .62], [brown, 1, 4.2]].map(([g, s, a]) => {const d = deer(g, s); d.a = a; d.ph = 0; scene.add(d.o); return d});
const nose = glow('#ff2a2a', 1, .75); nose.position.set(0, .61, .82); walkers[0].head.add(nose);
const grazers = [[brown, 5.6, -4.6, -2.2, 1], [fawn, 7.4, -3.2, -1.2, .85], [brown, -8.2, -1.2, 1.2, 1], [rudolph, -10.6, -3.4, .4, .95]].map(([g, x, z, r, s]) => {const d = deer(g, s); d.o.position.set(x, groundY(x, z), z); d.o.rotation.y = r; scene.add(d.o); return d});

/* The riders: a photo cut-out on a curved shell, with hair behind it and a hat on top. Anke joins Flo when both send the wishes */
const both = f => [f(-1), f(1)].flat();
const face = file => {const x = new T.TextureLoader().load(file, () => {if (calm.matches) frame(performance.now())}); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; return x};
const faceGeo = new T.PlaneGeometry(.96, 1.5, 24, 32), hatGeo = new T.CylinderGeometry(.03, .435, .92, 14, 6);
{const p = faceGeo.attributes.position; for (let i = 0; i < p.count; i++) {const x = p.getX(i), y = p.getY(i); p.setZ(i, .37 * Math.sqrt(max(0, 1 - (x / .52) ** 2 - (y / .8) ** 2)) + .09 * Math.exp(-(((x - .07) / .09) ** 2) - ((y + .08) / .13) ** 2))}
 const h = hatGeo.attributes.position; for (let i = 0; i < h.count; i++) {const u = h.getY(i) / .92 + .5; h.setX(i, h.getX(i) * (1 + .25 * sin(u * PI)) + u * u * .5); h.setY(i, h.getY(i) - u * u * .2)}}
const headGeo = (hair, tail) => bake([...(tail ? [part(ball, hair, [-.12, -.42, -.36], [.5, 0, 0], [.13, .36, .13])] : []), part(ball, hair, [0, 0, -.02], [0, 0, 0], [.42, .69, .34]), part(hatGeo, '#cf2233', [0, .9, 0], [0, 0, 0], [1, 1, .9]), part(new T.TorusGeometry(.4, .105, 8, 18), '#ffffff', [0, .5, .01], [PI / 2 + .06, 0, 0], [1.03, .9, 1]), part(ball, '#ffffff', [.52, 1.17, 0], [0, 0, 0], [.13, .13, .13])]);
const makeHead = (file, hair, tail) => {const g = new T.Group(); g.add(mesh(headGeo(hair, tail)), new T.Mesh(faceGeo, new T.MeshBasicMaterial({map: face(file), transparent: true, alphaTest: .04, color: '#f6efe9', fog: false}))); return g};
const makeRider = (file, hair, tail, z) => {const santa = new T.Group(), santaHead = makeHead(file, hair, tail), wave = new T.Group(); wave.position.set(.42, 1.42, 0); santaHead.position.set(0, 2.32, .1);
{const red = '#cf2233', fur = '#ffffff', black = '#231a1c';
 const coat = new T.LatheGeometry([[.62, .5], [.6, .7], [.55, 1], [.47, 1.3], [.32, 1.6], [.14, 1.72]].map(p => new T.Vector2(...p)), 16);
 santa.add(mesh(bake([part(coat, red, [0, 0, 0], [0, 0, 0], [1, 1, .85]), part(new T.TorusGeometry(.6, .09, 7, 18), fur, [0, .53, 0], [PI / 2, 0, 0], [1, .85, 1]), part(new T.TorusGeometry(.3, .1, 7, 16), fur, [0, 1.62, .02], [PI / 2, 0, 0]),
  part(new T.CylinderGeometry(.56, .585, .15, 16), black, [0, .97, 0], [0, 0, 0], [1.02, 1, .88]), part(box, '#f2c14e', [0, .97, .5], [0, 0, 0], [.24, .2, .05]), part(box, black, [0, .97, .53], [0, 0, 0], [.13, .1, .03]), part(box, fur, [0, 1.3, .42], [-.27, 0, 0], [.13, .52, .05]), part(box, fur, [0, .72, .5], [-.08, 0, 0], [.13, .36, .05]),
  ...both(k => [limb([k * .24, .62, .2], [k * .27, .66, 1.05], .19, .16, red), limb([k * .27, .68, 1.05], [k * .27, .2, 1.17], .16, .15, black), part(ball, black, [k * .27, .12, 1.27], [0, 0, 0], [.17, .12, .27])]),
  limb([-.42, 1.42, 0], [-.72, 1.08, .12], .16, .15, red), limb([-.72, 1.08, .12], [-.52, .9, .42], .15, .14, red), part(ball, fur, [-.52, .9, .42], [0, 0, 0], [.17, .17, .17]), part(ball, '#23705c', [-.44, .86, .54], [0, 0, 0], [.13, .13, .13])])), santaHead, wave);
 wave.add(mesh(bake([limb([0, 0, 0], [.42, .22, .08], .16, .15, red), limb([.42, .22, .08], [.6, .72, .16], .15, .13, red), part(ball, fur, [.61, .76, .17], [0, 0, 0], [.17, .13, .17]), part(ball, '#23705c', [.64, .95, .18], [0, 0, -.15], [.15, .19, .1]), part(ball, '#23705c', [.5, .92, .2], [0, 0, .7], [.06, .12, .06])])))}
santa.traverse(m => m.castShadow = false); santa.position.set(0, .4, z); santa.scale.setScalar(.74); return {santa, santaHead, wave}};
const seatZ = duo ? .7 : .1, {santa, santaHead, wave} = makeRider('./flo.webp', '#aeaca6', false, seatZ), anke = duo ? makeRider('./anke.webp', '#33231f', true, -.35) : null;
let t = 0, santaHop = 0, look = 0, wobble = 0, ankeWobble = 0, fall = null;

/* Sleigh team */
const sleigh = new T.Group(); scene.add(sleigh);
const sled = mesh(bake([part(box, '#c4212f', [0, .5, 0], [0, 0, 0], [.95, .42, 1.35]), part(box, '#a81a28', [0, .86, -.62], [-.2, 0, 0], [.95, .75, .14]), part(new T.CylinderGeometry(.27, .27, .95, 12), '#c4212f', [0, .62, .7], [0, 0, PI / 2]), part(box, '#f2c14e', [0, .73, .02], [0, 0, 0], [1, .06, 1.3]),
 ...both(s => [limb([s * .42, .08, -.85], [s * .42, .08, .8], .045, .045, '#f2c14e'), limb([s * .42, .08, .8], [s * .42, .4, 1.12], .045, .03, '#f2c14e'), limb([s * .42, .08, -.4], [s * .42, .35, -.4], .035, .035, '#f2c14e'), limb([s * .42, .08, .4], [s * .42, .35, .4], .035, .035, '#f2c14e')]),
 part(ball, '#8a5a38', [0, 1.1, -.62], [0, 0, 0], [.43, .5, .3])]), false); sled.scale.z = duo ? 1.55 : 1; sleigh.add(sled); if (anke) sleigh.add(anke.santa);
sleigh.add(santa);
const team = [0, 1, 2].map(i => {const d = deer(i === 2 ? rudolph : brown, .65); d.o.traverse(m => m.castShadow = false); scene.add(d.o); return d});
const rein = new T.Line(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(12), 3)), new T.LineBasicMaterial({color: '#7a2a1f'})); rein.frustumCulled = false; scene.add(rein);
let fly = 0, dodge = 0, reach = 6.3; /* half width of the flight path, narrower on phones so that the sleigh stays in view */
const flight = (o, a) => {const z = cos(a) * 6.3; o.position.set(sin(a) * reach, 6.2 - z * .16 + sin(a * 3) * .2 + sin(t * 2.2 + a * 2) * dodge, z); o.rotation.set(-cos(a * 3) * .08, Math.atan2(cos(a) * reach, -sin(a) * 6.3), -.14, 'YXZ')};

/* Particles: snow, sleigh dust, sparks */
const cloud = (n, size, opt) => {const g = new T.BufferGeometry(), p = new Float32Array(n * 3).fill(-99), c = new Float32Array(n * 3); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3));
 const o = new T.Points(g, new T.PointsMaterial({map: flakeTex, size, transparent: true, depthWrite: false, vertexColors: true, fog: false, ...opt})); o.frustumCulled = false; scene.add(o); return {p, c, g, n, i: 0, d: Array.from({length: n}, () => ({l: 0, x: 0, y: 0, z: 0, r: 1, g: 1, b: 1}))}};
const snow = [[430, .13], [190, .22]].map(([n, s]) => {const c = cloud(n, s, {opacity: .92}); c.c.fill(1); c.d.forEach((d, i) => {c.p.set([R(-15, 15), R(0, 15), R(-14, 20)], i * 3); d.y = R(.7, 1.5); d.x = R(0, 6)}); return c});
const dust = cloud(120, .17, {blending: T.AdditiveBlending}), sparks = cloud(420, .24, {blending: T.AdditiveBlending}), flurry = cloud(260, .3, {});
const emit = (c, pos, v, l, k) => {const i = c.i++ % c.n; c.p.set([pos.x, pos.y, pos.z], i * 3); Object.assign(c.d[i], {x: v[0], y: v[1], z: v[2], l, m: l, r: k.r, g: k.g, b: k.b})};
const run = (c, s, grav) => {for (let i = 0; i < c.n; i++) {const d = c.d[i], j = i * 3; if (d.l <= 0) {c.p[j + 1] = -99; continue}
  d.l -= s; d.y -= grav * s; c.p[j] += d.x * s; c.p[j + 1] += d.y * s; c.p[j + 2] += d.z * s; const f = c === flurry ? 1 : min(1, max(0, d.l / d.m) * 1.6); c.c[j] = d.r * f; c.c[j + 1] = d.g * f; c.c[j + 2] = d.b * f}
 c.g.attributes.position.needsUpdate = c.g.attributes.color.needsUpdate = true};

/* Snowball game: a tap throws a ball at the depth of the sleigh, so moving targets need some lead */
const game = {on: false, falls: 0, play(v) {game.on = v; game.falls = 0; goal = 0; down = null}, onHit: null, onTick: null, onFlo: null};
const sound = k => dispatchEvent(new CustomEvent('ton', {detail: k})), white = new T.Color('#ffffff'), FLIGHT = .42;
const balls = [...Array(9)].map(() => {const m = new T.Mesh(new T.IcosahedronGeometry(.2, 2), new T.MeshLambertMaterial({color: '#ffffff', emissive: '#8fa9b5', fog: false})); m.visible = false; scene.add(m); return {m, u: 9, a: V(0, 0, 0), b: V(0, 0, 0), p: V(0, 0, 0)}});
const chest = V(0, 0, 0), dir = V(0, 0, 0), seg = new T.Line3(), near3 = V(0, 0, 0), ghost = new T.Object3D(); let nextThrow = 0;
const puff = (p, n, v) => {for (let i = 0; i < n; i++) {const a = R(0, TAU), w = R(.2, v); emit(flurry, p, [sin(a) * w, R(-.3, v), cos(a) * w], R(.5, 1.1), white)}};
const hurl = target => {const b = balls.find(b => !b.m.visible); if (!b) return; cam.getWorldDirection(dir); b.a.copy(cam.position).addScaledVector(dir, 4).add(V(0, -1.3, 0)); b.b.copy(target); b.p.copy(b.a); b.u = 0; b.m.visible = true; sound('wurf')};
const throwAt = e => {if (t < nextThrow) return; nextThrow = t + .17; const b = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.x) / b.width * 2 - 1, 1 - (e.clientY - b.y) / b.height * 2), cam);
 cam.getWorldDirection(dir); const depth = near3.copy(sleigh.position).sub(cam.position).dot(dir); hurl(near3.copy(cam.position).addScaledVector(ray.ray.direction, depth / ray.ray.direction.dot(dir)))};
const pace3 = () => game.on ? .4 + min(game.falls, 6) * .05 : .3;
/* Keys cannot aim, so they throw to where the sleigh will be */
const throwKey = () => {if (t < nextThrow) return; nextThrow = t + .6; flight(ghost, 2.75 + fly + pace3() * FLIGHT); ghost.translateZ(seatZ); hurl(ghost.position.add(V(0, 1.9, 0)))};
const seat = () => {sleigh.add(santa); santa.position.set(0, .4, seatZ); santa.rotation.set(0, 0, 0); santa.scale.setScalar(.74); fall = null; santaHop = 1};
const snowballs = s => {
 if (!fall) santa.localToWorld(chest.set(0, 1.9, 0));
 for (const b of balls) {if (!b.m.visible) continue; b.u += s / FLIGHT; seg.start.copy(b.p); b.p.lerpVectors(b.a, b.b, b.u); b.p.y += b.u < 1 ? 3 * b.u * (1 - b.u) : -(b.u - 1) * 3; seg.end.copy(b.p); b.m.position.copy(b.p);
  if (!fall && game.on && b.u > .5 && seg.closestPointToPoint(chest, true, near3).distanceTo(chest) < (duo ? .95 : 1.15)) {b.m.visible = false; puff(near3, 26, 2.4); wobble = 1; sound('treffer');
   if (game.onHit?.()) {game.falls++; sound('sturz'); scene.attach(santa); fall = {v: V(-santa.position.x * .12, 4.6, 0), l: 0, r: 0}}}
  else if (anke && b.u > .5 && seg.closestPointToPoint(anke.santa.localToWorld(near3.set(0, 1.9, 0)).clone(), true, near3).distanceTo(anke.santa.localToWorld(V(0, 1.9, 0))) < .6) {b.m.visible = false; puff(near3, 22, 2.2); ankeWobble = 1; sound('treffer')}
  else if (b.u > 1.5 || b.p.y < 0) {b.m.visible = false; puff(b.p, 7, 1)}}
 if (fall) {
  if (!fall.l) {fall.v.y -= 9 * s; santa.position.addScaledVector(fall.v, s); fall.r = min(PI, fall.r + s * 3); santa.rotation.set(fall.r, santa.rotation.y, 0);
   const g = groundY(santa.position.x, santa.position.z); if (santa.position.y < g + 1.1 && fall.v.y < 0) {santa.position.y = g + 1.1; santa.rotation.x = PI; fall.l = .01; puff(near3.copy(santa.position).setY(g + .2), 70, 3.4); sound('plumps')}}
  else {fall.l += s; santa.rotation.z = sin(fall.l * 16) * .13; if (fall.l > 1.7) {puff(santa.position, 24, 2); seat()}}}
 wobble = max(0, wobble - s * 1.4); ankeWobble = max(0, ankeWobble - s * 1.4)};

/* Camera: fits the walking circle on any screen, tree foot at 85% of the height, star, sleigh and moon below the text */
const text = document.querySelector('header');
let W = 0, H = 0, dist = 30, dpr = min(devicePixelRatio || 1, 2);
const size = () => {const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; W = w; H = h;
 gl.setPixelRatio(dpr); gl.setSize(w, h, false); cam.aspect = w / h;
 const top = min(.52, (text.offsetTop + text.offsetHeight) / h + .015), span = max(14.6, 9 / cam.aspect, 9.5 / (.85 - top)); reach = clamp(span * cam.aspect * .46, 3.9, 6.3); dist = span / 2 / Math.tan(PI / 12);
 const far = dist + 53, wide = 2 * Math.tan(PI / 12), e = Math.atan((.85 - 2 / span - top - 2.5 / far / wide) * wide) - .07; sky.position.y = min(0, 2 + .07 * dist + far * Math.tan(e) - 12.6);
 cam.setViewOffset(w, h, 0, -(.85 - .5 - 2 / span) * h, w, h);
 scene.fog.near = dist + 6; scene.fog.far = dist + 88; if (calm.matches) frame(performance.now())};

/* Touch, mouse and keys */
let yaw = 0, goal = 0, down = null, party = 0, partyTurn = 0;
const ray = new T.Raycaster(), hitTree = new T.Mesh(new T.CylinderGeometry(.6, 2.2, 7, 8), new T.MeshBasicMaterial()); hitTree.position.y = 3.4; hitTree.updateMatrixWorld();
const burst = () => {if (calm.matches) return; party = 2.8; for (let i = 0; i < 210; i++) {const a = R(0, TAU), v = R(.6, 3.6); emit(sparks, star.position, [sin(a) * v, R(-.5, 4.6), cos(a) * v], R(1.1, 2.4), bulbC[i % 4])}};
const tap = e => {const b = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.x) / b.width * 2 - 1, 1 - (e.clientY - b.y) / b.height * 2), cam);
 const all = [...walkers, ...grazers, ...team], near = all.map(d => [d, ray.intersectObject(d.o, true)[0]?.distance ?? 1e9]).sort((a, b) => a[1] - b[1])[0], t = ray.intersectObject(hitTree)[0]?.distance ?? 1e9;
 const me = min(...[ray.intersectObject(sleigh, true)[0]?.distance ?? 1e9]);
 if (me < 1e9 && me < near[1] && me < t) {santaHop = 1; game.onFlo?.()} else if (near[1] < t) near[0].hop = 1; else if (t < 1e9) burst()};
canvas.addEventListener('pointerdown', e => {if (game.on) return throwAt(e); if (e.isPrimary) {down = {x: e.clientX, y: e.clientY, g: goal, moved: 0}; canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener('pointermove', e => {if (!down || !e.isPrimary) return; const dx = e.clientX - down.x; down.moved = max(down.moved, Math.hypot(dx, e.clientY - down.y)); if (down.moved > 7) {goal = clamp(down.g - dx / min(W, 700) * 1.9, -.85, .85); if (calm.matches) {yaw = goal; frame(performance.now())}}});
canvas.addEventListener('pointerup', e => {if (down && down.moved <= 7) tap(e); down = null});
canvas.addEventListener('pointercancel', () => down = null);
canvas.addEventListener('keydown', e => {const k = e.key; if (k === 'Enter' || k === ' ') game.on ? throwKey() : burst(); else if (k === 'ArrowLeft' || k === 'ArrowRight') {goal = clamp(goal + (k === 'ArrowLeft' ? -.2 : .2), -.85, .85); if (calm.matches) {yaw = goal; frame(performance.now())}} else return; e.preventDefault()});

/* One frame */
const tmp = new T.Color(), v3 = V(0, 0, 0); let last = 0, spin = 0, slow = 0, count = 0;
function frame(now) {
 const raw = (now - last) / 1000, s = calm.matches ? 0 : clamp(raw, 0, .05); last = now; t += s;
 /* Slow phones get fewer pixels first, then no shadows */
 if (!calm.matches && raw < .5 && t > 3) {count++; if (raw > .03) slow++; if (count === 90) {if (slow > 55) {if (dpr > 1) {dpr = dpr > 1.4 ? 1.35 : 1; size()} else if (sun.castShadow) sun.castShadow = false} count = slow = 0}}
 party = max(0, party - s);
 const intro = calm.matches ? 1 : 1 - (1 - clamp(t / 3.2, 0, 1)) ** 3;
 yaw += (goal - yaw) * min(1, s * 6); const a = yaw + sin(t * .24) * .24 + (1 - intro) * .8, d = dist * (1 + (1 - intro) * .45), up = 2 + Math.tan(.07) * d;
 cam.position.set(sin(a) * d, up, cos(a) * d); cam.lookAt(0, 2, 0);

 spin += s * (.16 + min(1, party) * 2.6); tree.rotation.y = spin; star.rotation.y = t * 1.1;
 starGlow.material.opacity = .62 + sin(t * 2.3) * .16 + min(1, party) * .3; treeGlow.material.opacity = .2 + sin(t * 1.3) * .04; warm.intensity = 26 + sin(t * 2.1) * 4 + min(1, party) * 25;
 for (let i = 0; i < NL; i++) {const f = party > 0 ? (Math.floor(t * 9) + i) % 3 ? .25 : 1 : .62 + .38 * sin(t * 2.6 + i * 1.7); bulbs.setColorAt(i, tmp.copy(bulbC[i % 4]).multiplyScalar(f))} bulbs.instanceColor.needsUpdate = true;
 gifts.forEach((g, i) => {const u = (2.8 - party) * 3.2 - i * .35, on = party > 0 && u > 0; g.position.y = on ? abs(sin(u * 1.6)) * .55 * min(1, party) : 0; g.rotation.z = on ? sin(u * 3.2) * .1 * min(1, party) : 0});

 /* The herd walks around the tree and rests now and then */
 const pace = smooth(-.75, -.35, sin(t * .21 + .4));
 walkers.forEach(w => {w.a += s * .17 * pace; w.ph += s * 5.1 * pace / w.o.scale.x; const r = 3.55; w.o.position.set(cos(w.a) * r, 0, sin(w.a) * r); w.o.rotation.y = -w.a; step(w, w.ph, .45 * pace); w.head.rotation.x += (1 - pace) * (.25 + sin(t * .9 + w.p) * .25); w.head.rotation.y = -(1 - pace) * .5});
 grazers.forEach(g => {const u = smooth(-.2, .5, sin(t * .45 + g.p)); g.head.rotation.x = u * (1.55 + sin(t * 5) * .06); g.head.rotation.y = (1 - u) * sin(t * .8 + g.p) * .5});
 [...walkers, ...grazers, ...team].forEach(d => {d.tail.rotation.z = sin(t * 7 + d.p) * .35; d.hop = max(0, d.hop - s * 1.15); const h = d.hop ? abs(sin(d.hop * TAU)) : 0; d.o.position.y += h * .9 - (d.lift || 0); d.lift = grazers.includes(d) ? h * .9 : 0});

 /* The sleigh circles above */
 fly += s * pace3(); dodge += ((game.on ? .42 : 0) - dodge) * min(1, s * 2); const f = 2.75 + fly, q = rein.geometry.attributes.position; flight(sleigh, f); q.setXYZ(0, sleigh.position.x, sleigh.position.y + .55, sleigh.position.z);
 team.forEach((d, i) => {const h = d.hop ? abs(sin(d.hop * TAU)) : 0; flight(d.o, f + (duo ? .46 : .36) + i * .2); d.o.position.y += .12 + sin(t * 5 + i) * .06 + h * .5; d.legs.forEach((l, j) => l.rotation.x = (j < 2 ? -.75 : .75) + sin(t * 8 + i * 1.3 + (j < 2 ? 0 : 1)) * .5); q.setXYZ(i + 1, d.o.position.x, d.o.position.y + .62, d.o.position.z)}); q.needsUpdate = true;
 if (s && Math.random() < s * 42) emit(dust, v3.copy(sleigh.position).add(V(R(-.3, .3), R(0, .3), R(-.3, .3))), [R(-.2, .2), R(-.1, .3), R(-.2, .2)], R(1, 2.3), bulbC[0]);
 if (s) {run(dust, s, .35); run(sparks, s, 3.4); run(flurry, s, 4); snowballs(s); game.onTick?.(s)}

 /* Flo rides the sleigh, waves and looks at the viewer */
 santaHop = max(0, santaHop - s * .9); if (!fall) santa.position.y = .4 + (santaHop ? abs(sin(santaHop * TAU)) * .6 : 0);
 wave.rotation.z = sin(t * (santaHop ? 11 : 4.6)) * .24 + .06; santaHead.rotation.z = sin(t * 1.5) * .07;
 {const a = Math.atan2(cam.position.x - sleigh.position.x, cam.position.z - sleigh.position.z) - sleigh.rotation.y; look += (clamp(Math.atan2(sin(a), cos(a)), -2, 2) - look) * (s ? min(1, s * 4) : 1); if (!fall) santa.rotation.set(0, look * .3, sin(wobble * 22) * wobble * .45); santaHead.rotation.y = look * .7;
  if (anke) {anke.santa.rotation.set(0, look * .3, sin(ankeWobble * 22) * ankeWobble * .4); anke.santaHead.rotation.set(0, look * .7, sin(t * 1.3 + 2) * .07); anke.wave.rotation.z = sin(t * 4.1 + 1.5) * .24 + .06}}

 smoke.forEach(m => {const u = (t * .16 + m.userData.o) % 1; m.position.set(.8 + u * u * .9, 3.5 + u * 2.6, -.4); m.scale.setScalar(.5 + u * 1.6); m.material.opacity = .75 * min(1, u * 6) * (1 - u)});
 stars.forEach((p, i) => p.material.opacity = .55 + .4 * sin(t * (1 + i * .35) + i * 2));
 for (const c of snow) {for (let i = 0; i < c.n; i++) {const j = i * 3, d = c.d[i]; c.p[j + 1] -= d.y * s; c.p[j] += sin(t * .9 + d.x) * .35 * s; if (c.p[j + 1] < 0) {c.p[j + 1] = 15; c.p[j] = R(-15, 15)}} c.g.attributes.position.needsUpdate = true}
 gl.render(scene, cam);
}
let raf = 0, dead = false; const loop = n => {if (dead) return; frame(n); raf = requestAnimationFrame(loop)};
const go = () => {cancelAnimationFrame(raf); last = performance.now(); if (calm.matches) frame(last); else raf = requestAnimationFrame(loop)};
const ro = new ResizeObserver(size); ro.observe(canvas); ro.observe(text); size(); go(); calm.addEventListener('change', go);
canvas.addEventListener('webglcontextlost', () => {dead = true; cancelAnimationFrame(raf); ro.disconnect(); onLost()}, {once: true});
return calm.matches ? null : game;
}
