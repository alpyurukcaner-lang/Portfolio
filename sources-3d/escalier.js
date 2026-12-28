/* L'escalier du parcours : GACO devant et en bas, le Master derrière et en haut. */
export const MARCHES = [
  {k: 'but1', x: -2.65, z: 1.42, h: .62, c: 0x2346d8, t: .72, y: .2}, {k: 'but2', x: 0, z: 1.42, h: 1.32, c: 0x2346d8, t: .4, y: .56}, {k: 'but3', x: 2.65, z: 1.42, h: 2.02, c: 0x2346d8, t: 0, y: 1.02},
  {k: 'm1', x: 1.72, z: -1.5, h: 3.62, c: 0x6d3f74, t: 0, y: 2.86}, {k: 'm2', x: -1.32, z: -1.5, h: 4.55, c: 0x6d3f74, t: .45, y: 3.72}
];
export function escalier(A) {
  const {O, G, fondre, at, rot, ech, boite, mix, C} = A, L = 2.3, P = 2.2, g = G(), marches = [];
  g.add(boite(8.6, .16, 6.1, C.SA, 0, -.16, 0, .08));
  for (const m of MARCHES) {
    const corps = boite(L, m.h - .14, P, C.BL, 0, 0, 0, .05), dessus = boite(L + .1, .16, P + .1, m.t ? mix(m.c, m.t) : m.c, 0, m.h - .16, 0, .05);
    const o = {but1: () => ech(O.dons(m.c), .82), but2: () => ech(O.boutique(m.c), .84), but3: () => ech(O.hopital(m.c, true, false), .64), m1: () => G(at(ech(O.lavelinge(m.c, false), .74), -.52, 0, -.42), at(rot(ech(O.calcul(m.c), .56), 0, -.25, 0), .3, 0, .52)), m2: () => ech(O.grue(m.c, false), .66)}[m.k]();
    const pose = G(fondre(G(o))); pose.position.y = m.h - (m.k === 'but3' || m.k === 'm2' ? .06 : 0);
    const e = G(corps, dessus, pose); e.position.set(m.x, 0, m.z); g.add(e); marches.push({...m, e, corps, dessus, pose, y0: pose.position.y});
  }
  const V = G(), vol = (x0, y0, z0, x1, y1, z1, n, w, axe) => { for (let i = 1; i <= n; i++) { const t = i / (n + 1), y = y0 + (y1 - y0) * t; V.add(axe === 'x' ? boite(Math.abs(x1 - x0) / n + .02, y, w, C.GR, x0 + (x1 - x0) * (i - .5) / n, 0, z0, .02) : boite(w, y, Math.abs(z1 - z0) / n + .02, C.GR, x0, 0, z0 + (z1 - z0) * (i - .5) / n, .02)); } };
  const H = Object.fromEntries(MARCHES.map(m => [m.k, m.h]));
  vol(-1.5, H.but1, 1.42, -1.15, H.but2, 1.42, 3, .8, 'x'); vol(1.15, H.but2, 1.42, 1.5, H.but3, 1.42, 3, .8, 'x'); vol(3.2, H.but3, .32, 3.2, H.m1, -.4, 5, .62, 'z'); vol(.57, H.m1, -1.5, -.17, H.m2, -1.5, 5, .8, 'x');
  const vols = fondre(V); g.add(vols);
  const b = fondre(O.montgolfiere(0x6d3f74, 0xffffff)); b.scale.setScalar(.92); b.position.set(2.42, 4.45, -1.95); g.add(b);
  return {g, marches, vols, ballon: b};
}
