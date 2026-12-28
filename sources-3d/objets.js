/* Petits objets en volume, style maquette blanche. Écrits une seule fois : ils servent aux images fixes et à la scène de l'escalier.
   T réunit les classes de Three.js utiles (celles du paquet npm ici, celles du fichier du site là-bas). */
export function atelier(T) {
  const BL = 0xffffff, SA = 0xebe8e1, GR = 0xd9d5cc, EN = 0x33343a, BOIS = 0xc9b79c, TERRE = 0xa39380, VERT = 0x5f9f74;
  const mats = new Map();
  const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({color: c, roughness: .86, metalness: 0, ...o})); return mats.get(k); };
  const mix = (c, t, d = 0xffffff) => new T.Color(c).lerp(new T.Color(d), t).getHex();
  const G = (...e) => { const g = new T.Group(); for (const x of e.flat()) if (x) g.add(x); return g; };
  const om = m => { m.castShadow = m.receiveShadow = true; return m; };
  const at = (m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); return m; };
  const rot = (m, x = 0, y = 0, z = 0) => { m.rotation.set(x, y, z); return m; };
  const ech = (m, s) => { m.scale.setScalar(s); return m; };
  /* base posée à la hauteur y */
  const boite = (w, h, d, c, x = 0, y = 0, z = 0, r = .05, o) => at(om(new T.Mesh(r ? new T.RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.05, h / 2.05, d / 2.05)) : new T.BoxGeometry(w, h, d), mat(c, o))), x, y + h / 2, z);
  const cyl = (a, b, h, c, x = 0, y = 0, z = 0, n = 40, o) => at(om(new T.Mesh(new T.CylinderGeometry(a, b, h, n), mat(c, o))), x, y + h / 2, z);
  const bille = (r, c, x = 0, y = 0, z = 0, o) => at(om(new T.Mesh(new T.SphereGeometry(r, 36, 26), mat(c, o))), x, y + r, z);
  const tore = (R, r, c, x = 0, y = 0, z = 0, arc = Math.PI * 2) => at(om(new T.Mesh(new T.TorusGeometry(R, r, 14, 60, arc), mat(c))), x, y, z);
  const pion = (c, x = 0, z = 0, s = 1, y = 0) => { const g = G(cyl(.13, .3, .72, c, 0, 0, 0), bille(.21, c, 0, .66, 0)); g.scale.setScalar(s); return at(g, x, y, z); };
  const arbre = (c, x, z, s = 1, y = 0) => at(ech(G(cyl(.05, .06, .32, BOIS, 0, 0, 0, 12), bille(.27, c, 0, .24, 0)), s), x, y, z);
  const pile = (c, n, x, z, y = 0, r = .24, h = .07) => G(Array.from({length: n}, (_, k) => cyl(r, r, h, k % 2 ? mix(c, .35) : c, x + (k % 3 - 1) * .012, y + k * (h + .008), z, 36)));
  const carton = (w, h, d, a, x, y, z, ry = 0) => rot(at(G(boite(w, h, d, 0xe8dcc8, 0, 0, 0, .03), boite(w + .012, .05, d * .16, a, 0, h - .046, 0, 0), boite(w * .3, h * .3, .014, BL, w * .16, h * .14, d / 2 + .004, 0)), x, y, z), 0, ry, 0);
  const croix = (c, s, x, y, z, e = .1) => at(G(boite(s, s * .34, e, c, 0, -s * .17, 0, .02), boite(s * .34, s, e, c, 0, -s / 2, 0, .02)), x, y, z);
  const drapeau = (c, h, x, z, y = 0) => G(cyl(.028, .028, h, EN, x, y, z, 12), boite(.5, .3, .04, c, x + .27, y + h - .34, z, .02));
  const roue = (R, n, e, c) => { const g = G(cyl(R, R, e, c, 0, 0, 0, 48)); for (let k = 0; k < n; k++) { const t = k / n * Math.PI * 2; const d = boite(R * .3, e, R * .34, c, Math.cos(t) * (R + R * .1), 0, Math.sin(t) * (R + R * .1), .02); d.rotation.y = -t; g.add(d); } g.add(cyl(R * .42, R * .42, e + .02, mix(c, .55), 0, -.01, 0, 36), cyl(R * .17, R * .17, e + .06, EN, 0, -.03, 0, 24)); return g; };

  const fondre = src => {
    src.updateMatrixWorld(true); const inv = src.matrixWorld.clone().invert(), lots = new Map(), g = new T.Group();
    src.traverse(m => { if (!m.isMesh) return; const k = m.material.uuid + m.castShadow; if (!lots.has(k)) lots.set(k, {mat: m.material, ombre: m.castShadow, q: []}); const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); q.applyMatrix4(inv.clone().multiply(m.matrixWorld)); lots.get(k).q.push(q); });
    for (const l of lots.values()) { const b = new T.BufferGeometry(); for (const nom of l.mat.vertexColors ? ['position', 'normal', 'color'] : ['position', 'normal']) { const n = l.q.reduce((s, q) => s + q.attributes[nom].array.length, 0), A = new Float32Array(n); let o = 0; for (const q of l.q) { A.set(q.attributes[nom].array, o); o += q.attributes[nom].array.length; } b.setAttribute(nom, new T.BufferAttribute(A, 3)); } const m = new T.Mesh(b, l.mat); m.castShadow = l.ombre; m.receiveShadow = true; g.add(m); }
    return g;
  };

  const O = {};
  O.hopital = (a, livraison = true, socle = true) => {
    const v = mix(a, .55), g = G(socle && boite(3.5, .1, 2.5, SA, 0, 0, 0, .05), boite(1.5, 1.85, 1.15, BL, -.45, .1, -.3), boite(1.35, 1.05, 1, BL, .95, .1, -.25), boite(1.56, .07, 1.2, GR, -.45, 1.95, -.3, .02), boite(1.4, .06, 1.05, GR, .95, 1.15, -.25, .02));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if (!(i === 0 && j === 1)) g.add(boite(.24, .24, .03, v, -.93 + j * .48, .3 + i * .42, .285, .01));
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) g.add(boite(.22, .24, .03, v, .56 + j * .4, .3 + i * .42, .26, .01));
    g.add(boite(.36, .46, .04, a, -.45, .1, .285, .01), boite(.72, .06, .42, a, -.45, .6, .46, .02), croix(a, .62, -.45, 2.36, -.3, .16), cyl(.03, .03, .1, EN, -.45, 2, -.3, 10));
    g.add(arbre(VERT, -1.5, .55, 1), arbre(VERT, -1.52, -.75, .85));
    if (livraison) g.add(carton(.44, .38, .38, a, .55, .1, .82, .2), carton(.4, .32, .36, a, 1.05, .1, .75, -.15), carton(.34, .28, .32, a, .72, .48, .8, -.3));
    return g;
  };
  O.cartons = a => {
    const g = G(boite(3.3, .08, 2.3, SA, 0, 0, 0, .04), carton(1, .8, .85, a, -.85, .08, -.25, .12), carton(.85, .68, .75, a, .12, .08, -.45, -.1), carton(.78, .6, .7, a, -.5, .88, -.32, -.18));
    /* boîte de gants */
    g.add(at(rot(G(boite(.95, .42, .55, BL, 0, 0, 0, .04), boite(.96, .14, .56, a, 0, .06, 0, .02), cyl(.2, .2, .012, mix(a, .4), 0, .42, 0, 30), boite(.22, .3, .1, mix(a, .72), .02, .36, 0, .05), boite(.07, .2, .09, mix(a, .72), -.06, .6, 0, .035), boite(.07, .23, .09, mix(a, .72), .02, .61, 0, .035), boite(.07, .2, .09, mix(a, .72), .1, .6, 0, .035)), 0, -.25, 0), .85, .08, .55));
    /* loupe */
    const l = G(tore(.32, .055, EN), rot(cyl(.3, .3, .02, mix(a, .75), 0, -.01, 0, 36, {transparent: true, opacity: .55}), Math.PI / 2), at(cyl(.055, .065, .56, a, 0, 0, 0, 16), 0, -.62, 0));
    g.add(at(rot(l, -.5, .25, .42), -.5, .78, .62));
    return g;
  };
  O.equipe = a => {
    const g = G(boite(3.3, .08, 2.3, SA, 0, 0, 0, .04), pion(BL, -1.05, -.35, 1.25, .08), pion(a, -.3, -.5, 1.5, .08), pion(BL, .45, -.35, 1.25, .08), pion(mix(a, .6), 1.12, -.3, 1.1, .08));
    const f = G(boite(1.15, .06, .82, BOIS, 0, 0, 0, .03), boite(1, .03, .7, BL, 0, .06, .01, .01), boite(.3, .07, .12, EN, 0, .06, -.35, .02), boite(.24, .02, .26, mix(a, .5), -.32, .09, -.06, .01));
    for (let k = 0; k < 3; k++) f.add(boite(.46, .02, .045, k ? GR : a, .16, .09, -.13 + k * .13, .01)); f.add(boite(.74, .02, .045, GR, 0, .09, .2, .01));
    g.add(at(rot(f, 0, .18, 0), .2, .08, .62));
    return g;
  };
  O.plateau = a => {
    const g = G(boite(3.1, .08, 2.05, mix(a, .35), 0, 0, 0, .1), boite(2.86, .03, 1.82, mix(a, .72), 0, .07, 0, .08));
    g.add(cyl(.62, .46, .09, BL, -.55, .1, .12, 56), cyl(.44, .44, .02, SA, -.55, .182, .12, 50));
    const p = bille(.24, 0xe2a15f, -.7, .13, .1); p.scale.y = .55; g.add(p, bille(.1, VERT, -.36, .19, .3), bille(.1, VERT, -.28, .19, .14), bille(.1, VERT, -.42, .19, -.06), bille(.09, VERT, -.24, .19, -.04));
    g.add(cyl(.34, .22, .24, BL, .62, .1, -.42, 44), cyl(.3, .3, .02, 0xe7b05a, .62, .332, -.42, 40), cyl(.17, .14, .46, mix(a, .55), 1.18, .1, -.38, 36, {transparent: true, opacity: .6}));
    const pain = boite(.62, .2, .3, 0xd9a566, .72, .1, .38, .1); pain.rotation.y = .25; g.add(pain, boite(.05, .03, .86, EN, -1.3, .1, .1, .02), boite(.05, .03, .86, EN, .16, .1, .14, .02), boite(.13, .035, .26, EN, -1.3, .1, -.4, .03));
    return g;
  };
  O.usine = a => {
    const g = G(boite(3.5, .1, 2.2, SA, 0, 0, 0, .05), boite(3.1, .34, .86, BL, 0, .1, .42, .04), boite(3.14, .05, .74, EN, 0, .44, .42, .02));
    for (let k = 0; k < 6; k++) g.add(rot(at(cyl(.085, .085, .9, GR, 0, 0, 0, 20), -1.35 + k * .54, .32, .42), Math.PI / 2));
    g.add(boite(.2, 1.75, .5, BL, -.62, .1, -.42), boite(.2, 1.75, .5, BL, .62, .1, -.42), boite(1.55, .34, .62, a, 0, 1.75, -.42), boite(.86, .3, .5, mix(a, .45), 0, 1.02, -.14), cyl(.09, .09, .55, GR, -.22, 1.28, -.14, 18), cyl(.09, .09, .55, GR, .22, 1.28, -.14, 18), boite(1.3, .12, .5, a, 0, 1.68, -.1, .03));
    const piece = (x, c) => at(G(boite(.46, .07, .42, c, 0, 0, 0, .03), cyl(.08, .08, .08, EN, -.11, 0, 0, 20), cyl(.08, .08, .08, EN, .11, 0, 0, 20)), x, .49, .42);
    g.add(piece(-1.2, GR), piece(0, GR), piece(.68, mix(a, .4)), piece(1.25, mix(a, .4)));
    return g;
  };
  O.caisse = a => {
    const g = G(boite(3.3, .08, 2.1, SA, 0, 0, 0, .04), boite(3, .5, 1.1, BL, 0, .08, -.2, .05), boite(3.12, .1, 1.24, a, 0, .58, -.2, .03));
    const c = G(boite(.95, .3, .72, BL, 0, 0, 0, .05), rot(boite(.9, .06, .5, GR, 0, .3, .06, .02), .22), rot(boite(.72, .46, .07, EN, 0, .5, -.2, .03), -.25), rot(boite(.6, .34, .02, mix(a, .6), 0, .56, -.16, .01), -.25));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) c.add(boite(.12, .05, .08, i === 2 && j === 3 ? a : BL, -.27 + j * .18, .37 - i * .03, -.02 + i * .13, .015));
    g.add(at(rot(c, 0, -.18, 0), .78, .68, -.2));
    const cl = om(new T.Mesh(new T.SphereGeometry(.46, 44, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat(GR, {roughness: .45})));
    g.add(cyl(.62, .56, .06, BL, -.62, .68, -.16, 50), at(cl, -.62, .74, -.16), bille(.06, a, -.62, 1.18, -.16), cyl(.13, .1, .34, mix(a, .5), -1.25, .68, .06, 30, {transparent: true, opacity: .65}));
    return g;
  };
  O.jardin = a => {
    const g = G(boite(3.4, .08, 2.3, SA, 0, 0, 0, .04), boite(2.5, .46, 1.35, BOIS, -.25, .08, -.2, .04), boite(2.34, .06, 1.19, TERRE, -.25, .5, -.2, .03));
    const pl = (x, z, s, c) => { const p = G(cyl(.03, .035, .36, VERT, 0, 0, 0, 10)); for (let k = 0; k < 4; k++) { const f = bille(.13, c, Math.cos(k * 1.57) * .13, .2, Math.sin(k * 1.57) * .13); f.scale.set(1, .5, 1); p.add(f); } p.add(bille(.12, c, 0, .32, 0)); return at(ech(p, s), x, .54, z); };
    g.add(pl(-1.1, -.45, 1.25, VERT), pl(-.55, -.5, 1.55, mix(VERT, .25)), pl(.05, -.42, 1.2, VERT), pl(.62, -.5, 1.45, mix(VERT, .25)), pl(-.85, .12, 1.05, mix(VERT, .4)), pl(-.2, .15, 1.15, VERT), pl(.45, .1, 1, mix(VERT, .3)));
    g.add(bille(.1, 0xd8553b, -.38, .82, .22), bille(.1, 0xd8553b, -.06, .78, .3), bille(.09, 0xe7b05a, .6, 1.02, -.36));
    const ar = G(cyl(.3, .33, .5, a, 0, 0, 0, 40), at(rot(tore(.2, .035, a), 0, 0, 0), .34, .3, 0), rot(at(cyl(.05, .07, .62, a, 0, 0, 0, 18), -.5, .34, 0), 0, 0, .95), rot(at(cyl(.13, .06, .1, a, 0, 0, 0, 24), -.76, .52, 0), 0, 0, .95));
    g.add(at(rot(ar, 0, -.35, 0), 1.18, .08, .62));
    return g;
  };
  O.lavelinge = (a, linge = true) => {
    const g = G(boite(1.5, 1.7, 1.25, BL, linge ? -.55 : 0, .06, -.1, .08));
    const m = G(boite(1.44, .3, .03, mix(a, .78), 0, 1.36, .63, .02), boite(.4, .13, .03, EN, .38, 1.44, .65, .01), rot(at(cyl(.09, .09, .06, a, 0, 0, 0, 28), -.42, 1.5, .66), Math.PI / 2), rot(at(cyl(.055, .055, .05, GR, 0, 0, 0, 24), -.18, 1.5, .66), Math.PI / 2),
      at(tore(.47, .085, a), 0, .72, .65), rot(at(cyl(.43, .43, .05, mix(a, .62), 0, 0, 0, 50, {transparent: true, opacity: .75}), 0, .72, .63), Math.PI / 2), at(rot(tore(.27, .06, BL, 0, 0, 0, 2.2), 0, 0, 2.6), 0, .72, .69));
    g.add(at(m, linge ? -.55 : 0, .06, -.1));
    if (linge) { g.add(boite(3.2, .06, 2.1, SA, .15, 0, 0, .03)); [[a, 0], [BL, .2], [mix(a, .5), .4], [BL, .6]].forEach(([c, y], k) => g.add(boite(.92 - k * .02, .19, .66, c, 1.05, .06 + y, .05, .08))); }
    return g;
  };
  O.pousse = a => {
    const g = G(boite(1.05, .4, 1.15, BL, -1.05, 0, 0), boite(1.05, .8, 1.15, BL, 0, 0, 0), boite(1.05, 1.2, 1.15, BL, 1.05, 0, 0));
    const pot = s => { const p = G(cyl(.3, .21, .36, a, 0, 0, 0, 40), cyl(.33, .33, .07, a, 0, .33, 0, 40), cyl(.27, .27, .02, TERRE, 0, .39, 0, 36), cyl(.026, .03, .34 * s, VERT, 0, .39, 0, 10)); const n = 1 + Math.round(s); for (let k = 0; k < n * 2; k++) { const f = bille(.17, k % 2 ? VERT : mix(VERT, .25), 0, 0, 0); f.scale.set(1.25, .22, .62); const t = k * 2.4, h = .5 + (.34 * s - .12) * k / (n * 2 - 1); f.position.set(Math.cos(t) * .17, h, Math.sin(t) * .17); f.rotation.set(0, -t, .5); p.add(f); } return p; };
    g.add(at(pot(1), -1.05, .4, .05), at(pot(1.9), 0, .8, .05), at(pot(2.8), 1.05, 1.2, .05));
    return g;
  };
  O.bulles = a => {
    const bulle = (w, h, c, d, s) => { const g = G(boite(w, h, .3, c, 0, .3, 0, .14)); const q = boite(.34, .34, .28, c, s * w * .22, .12, 0, .03); q.rotation.z = Math.PI / 4; g.add(q); for (let k = -1; k < 2; k++) g.add(bille(.095, d, k * .32, .3 + h / 2 - .095, .13)); return g; };
    return G(boite(3.2, .08, 1.9, SA, 0, 0, 0, .04), at(rot(bulle(1.75, 1.05, a, BL, -1), 0, .16, 0), -.55, .72, -.25), at(rot(bulle(1.4, .8, BL, a, 1), 0, -.1, 0), .72, .1, .42), pion(mix(a, .6), -1.28, .5, .68, .08), pion(BL, -.35, .62, .68, .08));
  };
  O.route = a => {
    const g = G(boite(3.5, .1, 2.3, SA, 0, 0, 0, .05)); const P = [[-1.35, .72], [-.72, .58], [-.2, .2], [.1, -.32], [.62, -.62], [1.22, -.62]];
    P.forEach(([x, z], k) => g.add(cyl(.27, .29, .14 + k * .14, k === 5 ? a : k % 2 ? mix(a, .7) : BL, x, .1, z, 44)));
    g.add(drapeau(mix(a, .45), .62, -.72, .58, .38), drapeau(mix(a, .25), .72, .1, -.32, .66), drapeau(a, 1.05, 1.22, -.62, .94), pion(EN, -1.35, .72, .55, .24), arbre(VERT, -1.2, -.65, .9, .1), arbre(VERT, 1.25, .62, .8, .1), arbre(VERT, .75, .75, .62, .1));
    return g;
  };
  O.engrenages = a => {
    const r1 = at(rot(roue(.62, 10, .26, a), Math.PI / 2), -.75, 1.02, 0), r2 = at(rot(roue(.42, 8, .26, BL), Math.PI / 2, .2, 0), .42, .72, 0);
    const am = G(bille(.42, 0xf4d47c, 0, .34, 0, {emissive: 0x6b5520, roughness: .5}), cyl(.2, .17, .16, GR, 0, .22, 0, 30), cyl(.17, .14, .12, EN, 0, .1, 0, 30), cyl(.08, .05, .07, EN, 0, .03, 0, 20));
    return G(boite(3.2, .1, 1.7, SA, 0, 0, 0, .05), boite(.12, .95, .12, GR, -.75, .1, -.28, .02), boite(.12, .65, .12, GR, .42, .1, -.28, .02), r1, r2, boite(.62, .22, .62, BL, 1.18, .1, .1, .05), at(am, 1.18, .3, .1));
  };
  O.cadran = a => {
    const g = G(boite(3.3, .1, 1.8, SA, 0, 0, 0, .05), boite(.36, .3, .4, BL, -.55, .1, 0, .04)), c = new T.Group();
    c.add(tore(.86, .15, GR, 0, 0, 0, Math.PI), rot(tore(.86, .155, a, 0, 0, 0, Math.PI * .68), 0, 0, Math.PI * .32), rot(at(cyl(.13, .13, .22, EN, 0, 0, 0, 28), 0, 0, -.02), Math.PI / 2)); const n = boite(.07, .78, .07, EN, 0, 0, 0, .02); const ng = G(n); ng.position.z = .06; ng.rotation.z = -Math.PI * .18 + .22; c.add(ng);
    c.children[2].position.set(0, 0, .04); g.add(at(c, -.55, .52, .02));
    [.45, .8, 1.2, 1.62].forEach((h, k) => g.add(boite(.25, h, .3, k === 3 ? a : BL, .66 + k * .31, .1, -.1, .03), boite(.25, .05, .3, k === 3 ? a : mix(a, .45), .66 + k * .31, .1 + h - .02, -.1, .02)));
    return g;
  };
  O.parapluie = a => {
    const t = new T.Mesh(new T.SphereGeometry(1.3, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat(a, {side: T.DoubleSide})); om(t); t.scale.set(1.06, .6, 1.06);
    const g = G(boite(3.4, .1, 2.4, SA, 0, 0, 0, .05), at(t, 0, 1.62, 0), cyl(.035, .035, 1.95, EN, 0, .42, 0, 14), at(rot(tore(.13, .035, EN, 0, 0, 0, Math.PI), Math.PI, 0, 0), .13, .43, 0), cyl(.03, .03, .16, EN, 0, 2.38, 0, 12));
    for (let k = 0; k < 8; k++) { const q = k / 8 * Math.PI * 2; g.add(bille(.045, EN, Math.cos(q) * 1.37, 1.57, Math.sin(q) * 1.37)); }
    g.add(boite(.5, .5, .5, BL, -.55, .1, .1), boite(.42, .72, .42, mix(a, .62), -.05, .1, -.48), boite(.46, .34, .46, BL, .52, .1, .22), pion(mix(a, .3), .55, -.35, .7, .1));
    [[-1.45, 1.1, .7], [-1.5, .62, -.3], [1.5, 1.3, .5], [1.48, .7, -.5], [-1.3, 1.75, -.7], [1.35, 1.85, -.2], [-.95, .5, 1.1]].forEach(([x, y, z]) => { const d = bille(.05, 0x9db4e8, x, y, z); d.scale.y = 2.1; d.castShadow = false; g.add(d); });
    return g;
  };
  O.table = a => {
    const g = G(boite(3.4, .08, 2.6, SA, 0, 0, 0, .04), cyl(.86, .86, .1, BL, 0, .62, 0, 60), cyl(.1, .3, .56, GR, 0, .08, 0, 30)); const n = 6;
    for (let k = 0; k < n; k++) { const t = k / n * Math.PI * 2 + .35; g.add(pion(k === 1 ? a : k % 2 ? mix(a, .62) : BL, Math.cos(t) * 1.28, Math.sin(t) * .98, 1, .08)); }
    g.add(rot(boite(.44, .02, .3, mix(a, .7), -.25, .72, .2, .01), 0, .3, 0), rot(boite(.44, .02, .3, 0xffffff, .28, .72, -.12, .01), 0, -.4, 0), boite(.2, .03, .14, a, .3, .74, .32, .01));
    return g;
  };
  O.livres = a => {
    const liv = (w, h, d, c, y, r) => rot(at(G(boite(w, h, d, c, 0, 0, 0, .04), boite(w * .97, h * .68, d * .985, BL, w * .03, h * .16, .02, .01)), 0, y, 0), 0, r, 0);
    const g = G(boite(3, .08, 2.1, SA, 0, 0, 0, .04), liv(1.9, .32, 1.3, a, .08, .1), liv(1.72, .28, 1.2, mix(a, .5), .4, -.12), liv(1.6, .3, 1.12, EN, .68, .16));
    const t = G(cyl(.36, .42, .26, EN, 0, 0, 0, 40), rot(boite(1.12, .06, 1.12, EN, 0, .25, 0, .02), 0, .78, 0), bille(.05, a, 0, .29, 0), rot(at(cyl(.014, .014, .62, a, 0, 0, 0, 8), .3, .33, .12), 0, 0, 1.5), cyl(.03, .05, .22, a, .62, .08, .14, 14));
    g.add(at(t, 0, .98, 0)); return g;
  };
  O.grue = (a, socle = true) => {
    const fil = {transparent: true, opacity: .5}, g = G(socle && boite(3.4, .1, 2.2, SA, 0, 0, 0, .05));
    g.add(boite(.62, .62, .62, BL, -.1, .1, .1), boite(.62, .62, .62, mix(a, .6), .55, .1, .1), boite(.62, .62, .62, BL, .22, .74, .1), boite(.62, .62, .62, mix(a, .4), 1.2, .1, .1, .05, fil), boite(.62, .62, .62, mix(a, .4), .87, .74, .1, .05, fil));
    g.add(boite(.5, .12, .5, EN, -1.15, .1, -.3, .02), boite(.15, 2.3, .15, a, -1.15, .2, -.3, .02), boite(2.6, .13, .13, a, -.2, 2.5, -.3, .02), boite(.34, .3, .3, EN, -1.58, 2.22, -.3, .03), boite(.32, .34, .3, BL, -1.15, 2.14, -.06, .03), boite(.1, .42, .1, a, -1.15, 2.6, -.3, .02), cyl(.012, .012, .72, EN, .55, 1.78, -.3, 6), boite(.4, .1, .4, EN, .55, 1.68, -.3, .02));
    const c1 = rot(at(cyl(.012, .012, 1.6, EN, 0, 0, 0, 6), -.4, 2.8, -.3), 0, 0, 1.38); g.add(c1); return g;
  };
  O.pont = a => {
    const g = G(), n = 15, R = 1.9, ang = 1.05; for (let k = 0; k < n; k++) { const t = -ang / 1 + k / (n - 1) * 2 * ang, x = Math.sin(t) * R * .95, y = Math.cos(t) * R - R * Math.cos(ang); const p = boite(.27, .12, 1, k % 2 ? BL : SA, 0, 0, 0, .02); p.position.set(x, y * .8 + .1, 0); p.rotation.z = -t * .85; g.add(p); for (const z of [-.46, .46]) if (k % 2 === 0) g.add(cyl(.03, .03, .34, a, x, y * .8 + .14, z, 10)); }
    for (const z of [-.46, .46]) { const L = Array.from({length: 13}, (_, k) => { const t = -ang + k / 12 * 2 * ang; return new T.Vector3(Math.sin(t) * R * .95, (Math.cos(t) * R - R * Math.cos(ang)) * .8 + .5, z); }); g.add(om(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(L), 40, .035, 8, false), mat(a)))); }
    g.add(boite(.42, .3, 1.2, GR, -1.72, 0, 0, .04), boite(.42, .3, 1.2, GR, 1.72, 0, 0, .04));
    for (const x of [-1.72, 1.72]) g.add(cyl(.03, .03, 1.25, EN, x, .3, .52, 10), bille(.17, 0xd8553b, x, 1.18, .52), cyl(.06, .06, .05, 0xe7b05a, x, 1.5, .52, 14), cyl(.06, .06, .05, 0xe7b05a, x, 1.15, .52, 14));
    return g;
  };
  O.dons = a => {
    const co = G(bille(.13, a, -.095, 0, 0), bille(.13, a, .095, 0, 0)), l = boite(.25, .25, .16, a, 0, -.115, 0, .04); l.rotation.z = Math.PI / 4; co.add(l); co.scale.z = .5;
    const g = G(boite(1.25, 1, 1, BL, 0, 0, 0, .06), boite(1.33, .13, 1.08, mix(a, .45), 0, .97, 0, .04), boite(.5, .02, .1, EN, 0, 1.095, 0, 0), at(co, 0, .38, .52), pile(0xe7b84f, 5, 1.02, .3), pile(0xe7b84f, 3, -.98, .42), pile(0xe7b84f, 2, 1.25, -.25));
    const p = cyl(.2, .2, .06, 0xe7b84f, 0, 1.32, 0, 36); p.rotation.set(Math.PI / 2, 0, .3); g.add(p); return g;
  };
  O.boutique = a => {
    const g = G(boite(2.1, 1.35, 1.2, BL, 0, 0, -.1, .04), boite(2.2, .1, 1.3, GR, 0, 1.35, -.1, .02), boite(1.02, .66, .04, mix(a, .6), -.4, .28, .5, .02), boite(.42, .82, .05, a, .66, 0, .5, .02), boite(1.2, .22, .06, EN, 0, 1.5, .4, .03));
    for (let k = 0; k < 8; k++) { const s = boite(.275, .05, .5, k % 2 ? BL : a, -.963 + k * .275, 0, 0, 0); s.position.set(-.963 + k * .275, 1.12, .7); s.rotation.x = .5; g.add(s); }
    const sac = (c, x, z, s) => at(ech(G(boite(.42, .46, .24, c, 0, 0, 0, .03), at(tore(.1, .018, EN, 0, 0, 0, Math.PI), 0, .46, .06)), s), x, 0, z);
    g.add(sac(a, -1.05, .92, 1), sac(mix(a, .55), -.6, 1.05, .8)); return g;
  };
  O.planning = a => {
    const t = G(boite(2.2, 1.45, .09, BL, 0, 0, 0, .04), boite(2.2, .2, .1, a, 0, 1.25, 0, .04)); [[.0, .9, a], [.35, .7, mix(a, .5)], [.6, .95, a], [1.05, .7, mix(a, .5)]].forEach(([x, w, c], k) => t.add(boite(w, .15, .05, c, -.98 + x + w / 2, .98 - k * .25, .06, .03)));
    return G(at(rot(t, -.12, 0, 0), 0, .38, 0), rot(boite(.09, 2, .09, BOIS, -.62, 0, -.24, .02), -.12, 0, -.07), rot(boite(.09, 2, .09, BOIS, .62, 0, -.24, .02), -.12, 0, .07), rot(boite(.08, 1.75, .08, BOIS, 0, 0, -.62, .02), .22), boite(1.9, .07, .16, BOIS, 0, .33, .06, .02));
  };
  O.calcul = a => {
    const c = G(boite(1.15, .16, 1.6, EN, 0, 0, 0, .06), boite(.95, .04, .36, mix(a, .72), 0, .15, -.52, .02)); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c.add(boite(.18, .06, .17, j === 3 ? a : BL, -.36 + j * .24, .15, -.14 + i * .25, .03));
    return G(at(rot(c, .5, .1, 0), -.35, .36, 0), pile(0xe7b84f, 7, .72, .1), pile(0xe7b84f, 4, 1.15, .32), pile(0xe7b84f, 2, .82, .68));
  };
  /* management commercial : la tribune des clients */
  O.tribune = a => {
    const g = G(); for (let r = 0; r < 4; r++) g.add(boite(3.1, .3 * (r + 1), .52, r % 2 ? SA : BL, 0, 0, .78 - r * .52, .02));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) g.add(pion(k < 3 ? GR : k < 4 ? BL : a, -1.33 + k * .38, .78 - r * .52, .62, .3 * (r + 1)));
    return g;
  };
  /* comptabilité financière : la balance de l'actif et du passif */
  O.balance = a => {
    const pile2 = (x, L) => { let y = .84; return L.map(([h, c]) => { const b = boite(.86, h - .02, .72, c, x, y, 0, .04); y += h; return b; }); };
    return G(boite(3.3, .08, 1.7, SA, 0, 0, 0, .04), cyl(.05, .34, .62, a, 0, .08, 0, 40), rot(cyl(.07, .07, 1, mix(a, .4), 0, 0, 0, 20), Math.PI / 2), boite(3.1, .09, .9, BL, 0, .74, 0, .04), pile2(-1.02, [[.72, a], [.24, mix(a, .45)], [.3, mix(a, .7)], [.34, BL]]), pile2(1.02, [[.86, a], [.2, mix(a, .45)], [.54, mix(a, .7)]]));
  };
  /* comptabilité de gestion : les mois qui montent jusqu'au seuil */
  O.seuils = a => {
    const H = [.3, .55, .8, 1.02, 1.4, 1.75], S = 1.15, g = G(boite(3.3, .08, 1.6, SA, 0, 0, 0, .04));
    H.forEach((h, k) => { const x = -1.2 + k * .48; g.add(boite(.34, Math.min(h, S), .6, BL, x, .08, 0, .03)); if (h > S) g.add(boite(.34, h - S, .6, a, x, .1 + S, 0, .03)); });
    const n = boite(3.1, .025, 1.1, a, 0, .08 + S, 0, 0, {transparent: true, opacity: .32}); n.castShadow = false; g.add(n, drapeau(a, .62, 1.32, -.62, .08 + S)); return g;
  };
  /* droit du travail : le Code et le marteau */
  O.justice = a => {
    const livre = (w, e, d, c, x, y, z, ry) => rot(at(G(boite(w, .05, d, c, 0, 0, 0, .02), boite(w - .1, e - .06, d - .09, BL, .03, .03, 0, .01), boite(w, .05, d, c, 0, e - .05, 0, .02), boite(.07, e, d, c, -w / 2 + .035, 0, 0, .025)), x, y, z), 0, ry, 0);
    const g = G(boite(3.3, .08, 2.3, SA, 0, 0, 0, .04), livre(1.5, .4, 1.15, a, -.84, .08, -.42, .14), livre(1.32, .32, 1.02, mix(a, .5), -.82, .48, -.42, -.1));
    g.add(at(rot(G(boite(.62, .012, .07, a, 0, 0, -.12, 0), boite(.42, .012, .07, a, 0, 0, .06, 0)), 0, -.1, 0), -.76, .8, -.42));
    /* le marteau, juste au-dessus de son socle */
    const tour = (r, l, c, x) => { const m = cyl(r, r, l, c, 0, 0, 0, 44); m.rotation.z = Math.PI / 2; m.position.set(x, 0, 0); return m; };
    const manche = cyl(.062, .085, 1.15, BOIS, 0, 0, 0, 20); manche.rotation.x = Math.PI / 2; manche.position.set(0, 0, .72);
    const m = G(tour(.27, .62, BOIS, 0), tour(.31, .12, a, -.33), tour(.31, .12, a, .33), tour(.24, .06, mix(BOIS, .35), -.42), tour(.24, .06, mix(BOIS, .35), .42), manche, bille(.105, a, 0, -.105, 1.3));
    g.add(cyl(.5, .57, .15, BOIS, .42, .08, .42, 56), cyl(.45, .45, .03, mix(BOIS, .35), .42, .22, .42, 56), at(ech(rot(G(rot(m, -.3, 0, 0)), 0, 1.22, 0), 1.12), .42, .62, .42));
    return g;
  };
  /* les règles : le Parlement */
  O.temple = a => {
    const g = G(boite(3.4, .08, 2.4, SA, 0, 0, 0, .04), boite(3, .13, 2, BL, 0, .08, 0, .03), boite(2.76, .13, 1.76, BL, 0, .21, 0, .03), boite(2.2, 1.12, .95, mix(a, .6), 0, .34, -.32, .02), boite(.46, .8, .05, a, 0, .34, .17, .01));
    for (let k = 0; k < 6; k++) { const x = -1.13 + k * .452; g.add(cyl(.115, .135, .98, BL, x, .4, .6, 30), boite(.33, .07, .33, BL, x, .34, .6, .02), boite(.33, .08, .33, BL, x, 1.37, .6, .02)); }
    const t = cyl(1, 1, 1.72, a, 0, 0, 0, 3, {flatShading: true}); t.rotation.x = Math.PI / 2; t.rotation.y = Math.PI; t.position.set(0, 0, 0); const f = G(t); f.scale.set(1.66, .46, 1); f.position.set(0, 1.94, 0);
    g.add(boite(2.82, .2, 1.74, BL, 0, 1.45, 0, .03), f, cyl(.17, .17, .05, BL, 0, 0, 0, 36), drapeau(mix(a, .3), .8, 0, 0, 2.32)); const o = g.children[g.children.length - 2]; o.rotation.x = Math.PI / 2; o.position.set(0, 1.9, .87);
    return g;
  };
  /* le recrutement : une personne choisie, des dossiers posés devant */
  O.embauche = a => {
    const g = G(boite(3.4, .08, 2.4, SA, 0, 0, 0, .04), pion(BL, -1.2, -.72, 1.12, .08), pion(BL, -.42, -.82, 1.12, .08), pion(BL, .42, -.82, 1.12, .08), pion(BL, 1.2, -.72, 1.12, .08), cyl(.56, .62, .16, mix(a, .5), 0, .08, .1, 60), pion(a, 0, .1, 1.62, .24));
    const cv = (x, z, r, c) => { const f = G(boite(.6, .03, .8, BL, 0, 0, 0, .01), cyl(.085, .085, .014, c, -.15, .03, -.24, 28), boite(.24, .014, .045, c, .12, .03, -.28, 0), boite(.18, .014, .045, GR, .09, .03, -.18, 0)); for (let k = 0; k < 4; k++) f.add(boite(k === 3 ? .28 : .44, .014, .04, GR, k === 3 ? -.08 : 0, .03, -.02 + k * .1, 0)); return at(rot(f, 0, r, 0), x, .08, z); };
    g.add(cv(-1.05, .55, .22, mix(a, .4)), cv(1.05, .55, -.22, mix(a, .4))); return g;
  };
  /* le contrat : une feuille signée, un stylo, un sceau */
  O.signature = a => {
    const f = G(boite(1.7, 2.05, .07, BL, 0, 0, 0, .03), boite(1.02, .13, .03, a, 0, 1.72, .035, .02));
    for (let k = 0; k < 5; k++) f.add(boite(k === 4 ? .78 : 1.3, .06, .02, GR, k === 4 ? -.26 : 0, 1.44 - k * .19, .035, .01));
    const P = [[-.58, .3], [-.46, .47], [-.36, .24], [-.24, .42], [-.14, .26], [0, .36], [.16, .29]].map(([x, y]) => new T.Vector3(x, y, .055)); f.add(om(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 60, .024, 8, false), mat(EN))));
    const sceau = cyl(.21, .21, .05, a, 0, 0, 0, 44); sceau.rotation.x = Math.PI / 2; sceau.position.set(.5, .38, .06); const s2 = cyl(.13, .13, .03, mix(a, .5), 0, 0, 0, 36); s2.rotation.x = Math.PI / 2; s2.position.set(.5, .38, .1); f.add(sceau, s2);
    const st = G(cyl(.07, .07, .95, a, 0, .2, 0, 24), cyl(.071, .071, .1, BL, 0, .42, 0, 24), cyl(.07, .016, .2, EN, 0, 0, 0, 24), cyl(.055, .07, .06, EN, 0, 1.15, 0, 24));
    return G(boite(3.3, .08, 2.2, SA, 0, 0, 0, .04), at(rot(f, -.24, 0, 0), -.3, .1, .1), rot(boite(.1, 1.7, .1, BOIS, -.3, 0, -1, .02), .2), at(rot(st, -.22, 0, -.42), .92, .08, .55), boite(.62, .13, .42, mix(a, .6), 1.05, .08, -.42, .03));
  };
  /* conduite du changement : la chrysalide et le papillon, la courbe, la loupe, le porte-voix, la boussole */
  O.papillon = a => {
    const plat = (r, c, x, y, z, sx, sy, sz) => { const m = bille(r, c, 0, 0, 0); m.scale.set(sx, sy, sz); m.position.set(x, y, z); return m; };
    const aile = s => { const g = G(plat(.62, a, s * .6, 0, -.3, 1, .09, .82), plat(.44, mix(a, .42), s * .46, -.01, .44, 1, .1, .86), plat(.2, BL, s * .74, .045, -.36, 1, .16, .8), plat(.11, BL, s * .5, .04, .5, 1, .2, .9), plat(.09, mix(a, .8), s * .98, .035, -.08, 1, .2, 1)); g.rotation.z = s * .5; return g; };
    const tige = (P, r, c) => om(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(q => new T.Vector3(...q))), 40, r, 10, false), mat(c)));
    const vol = G(aile(1), aile(-1), plat(.12, EN, 0, .02, .06, 1, 1, 3.5), bille(.135, EN, 0, -.1, -.46), tige([[.05, .06, -.52], [.14, .24, -.68], [.3, .34, -.78]], .02, EN), tige([[-.05, .06, -.52], [-.14, .24, -.68], [-.3, .34, -.78]], .02, EN), bille(.045, EN, .3, .3, -.78), bille(.045, EN, -.3, .3, -.78));
    const g = G(boite(3.3, .08, 2.3, SA, 0, 0, 0, .04), at(rot(vol, .5, Math.PI - .42, .1), .5, 1.42, .05), tige([[-1.28, .08, -.1], [-1.24, .8, -.1], [-1.02, 1.42, -.08], [-.62, 1.66, -.05]], .055, BOIS), plat(.2, VERT, -1.42, .82, .02, 1.2, .25, .7), plat(.17, VERT, -1.2, 1.32, -.36, .7, .25, 1.2), plat(.17, mix(a, .55), -.68, 1.3, -.05, 1, 1.75, 1), cyl(.02, .02, .1, EN, -.66, 1.56, -.05, 10));
    /* une fleur au sol, pour poser le vol */
    g.add(cyl(.03, .035, .38, VERT, .62, .08, .5, 14)); for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2; g.add(plat(.12, BL, .62 + Math.cos(t) * .17, .5, .5 + Math.sin(t) * .17, 1, .4, 1)); } g.add(bille(.1, 0xe7b05a, .62, .44, .5));
    return g;
  };
  O.vallee = a => {
    const H = [1.02, 1.34, 1.12, .74, .34, .5, .92, 1.36, 1.72], g = G(boite(3.5, .08, 1.9, SA, 0, 0, 0, .04)), X = k => -1.4 + k * .35;
    H.forEach((h, k) => g.add(boite(.28, h, .66, k === 4 ? EN : mix(a, k < 4 ? .72 : .5 - (k - 5) * .14), X(k), .08, 0, .04)));
    const P = H.map((h, k) => new T.Vector3(X(k), h + .3, 0)); g.add(om(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 120, .045, 12, false), mat(a)))); H.forEach((h, k) => g.add(bille(.085, k === 4 ? EN : BL, X(k), h + .215, 0)));
    g.add(pion(BL, X(4), .64, .85, .08), pion(a, X(8), .64, 1.05, .08), drapeau(a, .62, X(8), -.12, H[8] + .08)); return g;
  };
  O.loupe = a => {
    const g = G(boite(3.4, .08, 2.3, SA, 0, 0, 0, .04), pion(BL, -1.2, -.6, 1.25, .08), pion(BL, -.42, -.72, 1.25, .08), pion(a, .38, -.5, 1.7, .08), pion(BL, 1.24, -.66, 1.25, .08));
    const l = G(tore(.7, .085, EN), rot(cyl(.66, .66, .02, mix(a, .8), 0, -.01, 0, 60, {transparent: true, opacity: .34}), Math.PI / 2), cyl(.115, .09, .94, a, 0, -1.78, 0, 24), cyl(.08, .08, .16, EN, 0, -.9, 0, 20));
    g.add(at(rot(l, -.2, .12, .78), .3, 1.46, .5));
    /* la carte des acteurs, posée devant */
    const c = G(boite(1.15, .04, .72, BL, 0, 0, 0, .02), boite(.62, .014, .36, mix(a, .78), .2, .04, -.12, 0)); for (const [x, z, k] of [[.34, -.2, 1], [.06, -.06, .4], [-.34, .2, 0], [.06, .2, 0], [.38, .2, .6]]) c.add(cyl(.06, .06, .03, k ? mix(a, 1 - k) : GR, x, .05, z, 24));
    g.add(at(rot(c, 0, .16, 0), -.86, .08, .6)); return g;
  };
  O.megaphone = a => {
    const c = G(cyl(.17, .66, 1.12, a, 0, 0, 0, 56), cyl(.7, .7, .09, BL, 0, -.07, 0, 56), cyl(.55, .55, .02, mix(a, .62), 0, -.085, 0, 48), cyl(.2, .2, .34, BL, 0, 1.12, 0, 40), cyl(.14, .14, .1, EN, 0, 1.46, 0, 30)); c.rotation.z = Math.PI / 2; c.position.set(.42, 0, 0);
    const m = G(c, rot(boite(.17, .62, .2, EN, -.38, -.78, 0, .05), 0, 0, -.16)), g = G(boite(3.4, .08, 2.2, SA, 0, 0, 0, .04), at(rot(m, 0, .32, .16), -.42, 1.12, 0), boite(1.1, .26, .8, BL, -.72, .08, 0, .05), boite(1.12, .06, .82, mix(a, .5), -.72, .3, 0, .02));
    for (let k = 0; k < 3; k++) { const o = tore(.42 + k * .27, .045, mix(a, k * .26), 0, 0, 0, Math.PI * .5); o.rotation.z = -Math.PI * .25; const w = G(o); w.rotation.y = .3; w.position.set(.32 + k * .02, 1.3, -.06); g.add(w); }
    g.add(pion(BL, .62, .72, .8, .08), pion(mix(a, .5), 1.1, .5, .8, .08), pion(BL, 1.42, .82, .8, .08)); return g;
  };
  O.boussole = a => {
    const b = G(cyl(1, 1.02, .24, a, 0, 0, 0, 72), cyl(.86, .86, .03, BL, 0, .225, 0, 64)); for (let k = 0; k < 12; k++) { const t = k / 12 * Math.PI * 2, r = boite(k % 3 ? .035 : .06, .014, k % 3 ? .1 : .19, k % 3 ? GR : EN, 0, 0, 0, 0); r.rotation.y = -t; r.position.set(Math.sin(t) * .72, .262, -Math.cos(t) * .72); b.add(r); }
    const pointe = (c, s) => { const m = cyl(0, .17, .6, c, 0, 0, 0, 4, {flatShading: true}); m.scale.set(1, 1, .36); m.rotation.set(s > 0 ? -Math.PI / 2 : Math.PI / 2, 0, 0); m.position.set(0, .31, -s * .3); return m; };
    const aig = G(pointe(a, 1), pointe(GR, -1)); aig.rotation.y = -.62; b.add(aig, bille(.09, EN, 0, .27, 0)); const an = tore(.17, .05, EN); an.rotation.x = Math.PI / 2; an.position.set(0, .12, -1.16); b.add(an);
    const g = G(boite(3.3, .08, 2.3, SA, 0, 0, 0, .04), at(rot(b, .86, 0, 0), -.32, .92, -.12), rot(boite(1.15, .5, .5, BOIS, -.32, .08, -.4, .05), 0), boite(1.3, .1, .16, BOIS, -.32, .08, .72, .03));
    /* les quatre taux d'ICAP */
    [1.15, .92, .7, .52].forEach((h, k) => g.add(boite(.17, h, .3, mix(a, k * .2), .98 + (k % 2) * .24 + (k > 1 ? .46 : 0) - .1, .08, -.1, .02))); return g;
  };
  /* droit des sociétés : le siège, le puzzle des associés, la tirelire, les panneaux, l'urne */
  const JAUNE = 0xe0b04a, piece = (x, y, z, n = 1, r = .2) => { const L = []; for (let k = 0; k < n; k++) L.push(cyl(r, r, .06, k % 2 ? 0xcfa03f : JAUNE, x + (k % 2 ? .015 : 0), y + k * .066, z, 34)); return L; };
  O.siege = a => {
    const g = G(boite(3.3, .08, 2.3, SA, 0, 0, 0, .04), boite(1.5, 2.1, 1.15, BL, -.25, .08, -.25, .05), boite(1.62, .12, 1.27, a, -.25, 2.18, -.25, .04), boite(.95, 1.05, 1.0, mix(a, .84), .92, .08, -.18, .05), boite(1.03, .1, 1.08, mix(a, .3), .92, 1.13, -.18, .04));
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (y || x < 1 || x > 2) g.add(boite(.22, .27, .04, y === 2 && x === 1 ? a : mix(a, .72), -.79 + x * .36, .26 + y * .48, .335, .015));
    for (let y = 0; y < 4; y++) for (let z = 0; z < 2; z++) g.add(boite(.04, .27, .24, mix(a, .72), -1.01, .26 + y * .48, -.5 + z * .46, .015));
    g.add(boite(.5, .62, .05, a, -.25, .08, .34, .02), boite(.72, .07, .3, EN, -.25, .74, .45, .02), boite(.28, .3, .04, mix(a, .45), .72, .5, .33, .015), boite(.28, .3, .04, mix(a, .45), 1.12, .5, .33, .015), drapeau(a, .9, -.25, -.25, 2.28));
    g.add(pion(a, -1.18, .72, .78, .08), pion(mix(a, .5), -.62, .86, .7, .08), pion(BL, .55, .84, .7, .08), arbre(VERT, 1.38, .7, .85, .08)); return g;
  };
  O.puzzle = a => {
    const L = .92, tuile = (c, x, z, y, bosses) => { const g = G(boite(L - .03, .24, L - .03, c, 0, 0, 0, .05)); for (const [dx, dz, plein] of bosses) g.add(cyl(.17, .17, plein ? .24 : .245, plein ? c : SA, dx * (L / 2 + (plein ? .08 : -.09)), 0, dz * (L / 2 + (plein ? .08 : -.09)), 30)); return at(g, x, y, z); };
    const g = G(boite(3.3, .08, 2.4, SA, 0, 0, 0, .04), tuile(a, -.62, -.46, .08, [[1, 0, 1], [0, 1, 0]]), tuile(BL, -.62 + L, -.46, .08, [[0, 1, 1]]), tuile(mix(a, .62), -.62, -.46 + L, .08, [[0, -1, 1], [1, 0, 1]]));
    g.add(rot(tuile(mix(a, .32), .62, .74, .62, [[1, 0, 1]]), .16, -.2, -.14));
    g.add(pion(a, -.62, -.46, .66, .32), pion(BL, .3, -.46, .66, .32), pion(mix(a, .62), -.62, .46, .66, .32), pion(mix(a, .32), 1.34, -.62, .82, .08)); return g;
  };
  O.tirelire = a => {
    const C = mix(a, .42), F = mix(a, .2), corps = bille(.66, C, 0, 0, 0); corps.scale.set(1.26, 1, 1.02); corps.position.y = .86;
    const pig = G(corps); for (const [x, z] of [[-.42, -.3], [.38, -.3], [-.42, .3], [.38, .3]]) pig.add(cyl(.13, .12, .36, F, x, 0, z, 26));
    pig.add(rot(cyl(.24, .26, .2, F, .88, .7, 0, 34), 0, 0, -Math.PI / 2)); for (const z of [-.09, .09]) pig.add(bille(.035, EN, .985, .8 + 0, z)); for (const z of [-.3, .3]) { pig.add(bille(.06, EN, .7, 1.09, z * .7)); const o = cyl(.01, .15, .26, F, .4, 1.34, z, 4); o.rotation.set(z * .7, .4, -.3); pig.add(o); }
    const q = tore(.1, .03, F, -.86, .96, 0); q.rotation.y = Math.PI / 2; pig.add(q, boite(.42, .03, .09, EN, -.06, 1.5, 0, .01)); const p = cyl(.25, .25, .07, JAUNE, 0, 0, 0, 40); p.rotation.x = Math.PI / 2; p.position.set(-.06, 1.86, 0); pig.add(p);
    return G(boite(3.3, .08, 2.1, SA, 0, 0, 0, .04), at(rot(pig, 0, -.86, 0), -.34, .08, -.12), ...piece(1.12, .08, .5, 5), ...piece(.7, .08, .74, 3), ...piece(1.36, .08, -.02, 2));
  };
  O.panneaux = a => {
    const fleche = (c, w, y, s, r) => { const b = boite(.33, .33, .13, c, 0, 0, 0, .01); b.rotation.z = Math.PI / 4; b.position.set(s * w / 2, .235, 0); const L = []; for (let k = 0; k < 2; k++) L.push(boite(k ? w * .34 : w * .56, .05, .02, c === BL ? mix(a, .35) : BL, -s * (k ? .14 * w : .02) , .27 - k * .13, .075, .01)); return at(rot(G(boite(w, .47, .13, c, 0, 0, 0, .03), b, ...L), 0, r, 0), s * .26, y, 0); };
    return G(boite(3.3, .08, 2.1, SA, 0, 0, 0, .04), cyl(.075, .085, 2.5, BOIS, 0, .08, -.02, 24), bille(.12, a, 0, 2.55, -.02), fleche(a, 1.35, 1.92, 1, -.14), fleche(BL, 1.25, 1.36, -1, .16), fleche(mix(a, .5), 1.15, .8, 1, -.06), pion(a, -.92, .62, 1, .08), boite(.34, .02, .24, 0xffffff, .62, .08, .66, .01), boite(.34, .02, .24, 0xffffff, 1.06, .08, .5, .01), arbre(VERT, 1.3, -.55, .8, .08), arbre(VERT, -1.35, -.5, .7, .08));
  };
  O.urne = a => {
    const g = G(boite(3.3, .08, 2.1, SA, 0, 0, 0, .04), boite(1.3, .98, .96, mix(a, .8), 0, .08, -.16, .05), boite(1.42, .13, 1.08, a, 0, 1.06, -.16, .04), boite(.62, .02, .1, EN, 0, 1.185, -.16, .01));
    const b = G(boite(.5, .62, .03, 0xffffff, 0, 0, 0, .01), boite(.26, .045, .012, a, -.03, .42, .02, .005), boite(.3, .03, .012, GR, 0, .3, .02, .005)); g.add(at(rot(b, .04, .1, .07), 0, 1.02, -.16));
    const v = G(boite(.09, .26, .05, BL, 0, 0, 0, .02), boite(.09, .46, .05, BL, .18, .02, 0, .02)); v.children[0].rotation.z = .72; v.children[1].rotation.z = -.62; g.add(at(v, -.08, .34, .335));
    const vote = (c, x, z, e) => { const m = rot(boite(.09, .46, .09, c, 0, 0, 0, .04), 0, 0, -.32); return G(pion(c, x, z, e, .08), at(m, x + .2 * e, .62 * e + .08, z)); };
    g.add(vote(a, -1.24, .34, 1), vote(mix(a, .5), 1.08, .42, .95), pion(BL, -.72, .74, .82, .08), vote(BL, .46, .78, .82)); return g;
  };
  /* anglais des affaires : la cabine de Londres, la poire coupée en deux, l'enveloppe */
  const surface = (S, I, c, o = {}) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(S.flat()), 3)); g.setIndex(I); g.computeVertexNormals(); return om(new T.Mesh(g, mat(c, {side: T.DoubleSide, ...o}))); };
  const pion2 = (c, x, z, e) => pion(c, x, z, e, .08);
  O.cabine = a => {
    const RO = 0xb5382c, g = G(boite(3.3, .08, 2.3, SA, 0, 0, 0, .04)), c = G(boite(1.16, .12, 1.16, 0x8f2a21, 0, 0, 0, .03), boite(.92, 1.62, .92, 0xf6efe2, 0, .12, 0, .01, {emissive: 0x4a3a1c, roughness: .6}));
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.add(boite(.13, 1.66, .13, RO, x * .465, .12, z * .465, .02));
    for (let f = 0; f < 4; f++) { const p = new T.Group(); for (let k = 0; k < 6; k++) p.add(boite(.86, k ? .035 : .3, .05, RO, 0, k ? .12 + .3 + k * .222 : .12, .47, .01)); for (const x of [-.2, .2]) p.add(boite(.035, 1.4, .05, RO, x, .4, .47, .01)); p.rotation.y = f * Math.PI / 2; c.add(p); }
    c.add(boite(1.1, .3, 1.1, RO, 0, 1.78, 0, .04), boite(.78, .13, .03, BL, 0, 1.86, .555, .01), boite(.78, .13, .03, BL, 0, 1.86, -.555, .01), rot(boite(.03, .13, .78, BL, .555, 1.86, 0, .01), 0), boite(.96, .1, .96, RO, 0, 2.07, 0, .04));
    const d = bille(.5, RO, 0, 0, 0); d.scale.set(.92, .3, .92); d.position.set(0, 2.15, 0); c.add(d, boite(.05, .2, .06, 0xe2b45c, .3, .92, .5, .015));
    const bulle = G(boite(1.02, .66, .22, a, 0, .2, 0, .12), rot(boite(.22, .22, .2, a, -.24, .1, 0, .02), 0, 0, Math.PI / 4)); for (let k = -1; k < 2; k++) bulle.add(bille(.065, BL, k * .22, .465, .1));
    g.add(at(rot(c, 0, .38, 0), -.62, .08, -.12), at(rot(bulle, 0, -.12, 0), .92, 1.28, .1), pion2(BL, .62, .6, 1.15), pion2(mix(a, .45), 1.2, .36, 1.15)); return g;
  };
  O.poire = a => {
    const PEAU = 0x9fb95a, CHAIR = 0xfaf3dc, R = [[0, 0], [.2, .012], [.36, .06], [.48, .16], [.54, .3], [.545, .43], [.5, .57], [.41, .7], [.31, .82], [.24, .94], [.2, 1.06], [.17, 1.17], [.12, 1.26], [.05, 1.31], [0, 1.32]], n = 30;
    const demi = () => { const S = [], I = []; R.forEach(([r, y]) => { for (let k = 0; k <= n; k++) { const t = Math.PI + k / n * Math.PI; S.push([Math.cos(t) * r, y, Math.sin(t) * r]); } }); for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < n; k++) { const q = i * (n + 1) + k; I.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); }
      const plan = (e, z, c, dy = 0) => { const A = [], J = []; R.forEach(([r, y]) => { A.push([-r * e, .62 + (y - .62) * e + dy, z], [r * e, .62 + (y - .62) * e + dy, z]); }); for (let i = 0; i < R.length - 1; i++) J.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); return surface(A, J, c); };
      const g = G(surface(S, I, PEAU, {roughness: .6}), plan(1, .001, PEAU), plan(.93, .012, CHAIR), rot(cyl(.03, .035, .24, BOIS, 0, 1.28, -.02, 12), 0, 0, -.06)); for (const x of [-1, 1]) { const p = bille(.075, 0x5a4030, 0, 0, 0); p.scale.set(.55, 1.05, .35); p.rotation.z = x * .28; p.position.set(x * .085, .4, .03); g.add(p); } return g; };
    const g = G(boite(3.4, .08, 2.2, SA, 0, 0, 0, .04), at(rot(demi(), -.2, .3, .1), -.72, .12, -.12), at(rot(demi(), -.2, -.3, -.1), .72, .12, -.12), pion2(BL, -1.42, .8, .72), pion2(a, 1.42, .8, .72));
    for (let k = 0; k < 3; k++) g.add(cyl(.17, .17, .05, 0xe0b04a, -.2 + (k === 1 ? .02 : 0), .08 + k * .055, .74, 30)); for (let k = 0; k < 3; k++) g.add(cyl(.17, .17, .05, 0xe0b04a, .2 - (k === 1 ? .02 : 0), .08 + k * .055, .74, 30)); return g;
  };
  O.enveloppe = a => {
    const barre = (x1, y1, x2, y2, z, e, c) => { const L = Math.hypot(x2 - x1, y2 - y1), m = boite(L, e, .03, c, 0, 0, 0, .01); m.position.set((x1 + x2) / 2, (y1 + y2) / 2, z); m.rotation.z = Math.atan2(y2 - y1, x2 - x1); return m; };
    const v = G(boite(2.1, 1.3, .16, BL, 0, 0, 0, .06), barre(-.98, 1.22, 0, .52, .085, .055, a), barre(.98, 1.22, 0, .52, .085, .055, a), barre(-.98, .08, -.3, .7, .083, .03, GR), barre(.98, .08, .3, .7, .083, .03, GR));
    const lettre = G(boite(1.7, 1.2, .04, mix(a, .82), 0, .72, -.1, .02)); for (let k = 0; k < 3; k++) lettre.add(boite(k === 2 ? .7 : 1.24, .05, .02, mix(a, .3), k === 2 ? -.27 : 0, 1.72 - k * .15, -.07, .01));
    const badge = G(cyl(.24, .24, .1, a, 0, 0, 0, 40), boite(.05, .03, .16, BL, 0, .1, -.05, .01), boite(.05, .03, .05, BL, 0, .1, .1, .01)); badge.rotation.x = Math.PI / 2;
    const av = surface([[0, 0, .62], [-.42, .06, -.36], [0, 0, -.28], [.42, .06, -.36], [0, -.2, -.34]], [0, 1, 2, 0, 2, 3, 0, 2, 4], BL, {flatShading: true}), av2 = surface([[0, -.005, .6], [-.02, -.01, -.28], [0, -.22, -.34]], [0, 1, 2], a, {flatShading: true}), avion = G(av, av2);
    const g = G(boite(3.4, .08, 2.2, SA, 0, 0, 0, .04), at(rot(G(v, lettre, at(badge, .98, 1.24, .06)), -.16, .24, 0), -.42, .1, -.05), at(rot(avion, -.42, 1.05, -.25), 1.22, 1.52, .2)); [[.98, .96, .52], [.82, .72, .72], [1.0, 1.18, .36]].forEach(([x, y, z]) => g.add(bille(.035, mix(a, .4), x, y, z)));
    g.add(pion2(mix(a, .5), 1.28, .5, 1)); return g;
  };
  /* montgolfière : une sphère dont le bas se resserre, en fuseaux de deux couleurs */
  O.montgolfiere = (a, b = BL) => {
    let s = new T.SphereGeometry(1, 48, 40); const p = s.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { const u = Math.asin(Math.min(1, -y)) / (Math.PI / 2), r = Math.hypot(p.getX(i), p.getZ(i)) || 1e-6, n = .2 + .8 * Math.pow(Math.cos(u * Math.PI / 2), 1.25), k = n / r; if (u < .999) p.setXYZ(i, p.getX(i) * k, -1.42 * u, p.getZ(i) * k); else p.setXYZ(i, 0, -1.42, 0); } }
    s = s.toNonIndexed(); s.computeVertexNormals(); const q = s.attributes.position, col = new Float32Array(q.count * 3), A = new T.Color(a), B = new T.Color(b), C2 = new T.Color(a).lerp(new T.Color(0xffffff), .45);
    for (let i = 0; i < q.count; i += 3) { const x = (q.getX(i) + q.getX(i + 1) + q.getX(i + 2)) / 3, z = (q.getZ(i) + q.getZ(i + 1) + q.getZ(i + 2)) / 3, y = Math.min(q.getY(i), q.getY(i + 1), q.getY(i + 2)); const f = Math.floor((Math.atan2(z, x) / (Math.PI * 2) + .5) * 12); const c = y > .8 || y < -1.12 ? A : f % 2 ? B : A; void C2; for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3); }
    /* normales lisses : on garde celles de la forme, pas celles des facettes */
    const N = s.attributes.normal; for (let i = 0; i < q.count; i++) { const v = new T.Vector3(q.getX(i), Math.max(q.getY(i), q.getY(i) * .45), q.getZ(i)).normalize(); N.setXYZ(i, v.x, v.y, v.z); }
    s.setAttribute('color', new T.BufferAttribute(col, 3)); const e = om(new T.Mesh(s, new T.MeshStandardMaterial({vertexColors: true, roughness: .78}))); e.position.y = 2.25;
    const g = G(e, boite(.36, .28, .36, BOIS, 0, 0, 0, .05), boite(.4, .05, .4, a, 0, .26, 0, .02), cyl(.05, .07, .1, EN, 0, .56, 0, 14)); for (const x of [-.15, .15]) for (const z of [-.15, .15]) g.add(cyl(.011, .011, .58, EN, x, .28, z, 6)); return g;
  };
  return {O, G, fondre, at, rot, ech, om, mat, mix, boite, cyl, bille, tore, pion, pile, arbre, drapeau, C: {BL, SA, GR, EN, BOIS, VERT}};
}
