/* Scènes du parcours et du Master. T : classes de Three.js ; E : outils du moteur du site. */
import {atelier} from './objets.js';
import {escalier} from './escalier.js';
export function scenes(T, E) {
  const {lumiere, sol, viseur, clamp, lerp, sortie, doux, part, fige} = E;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const saut = x => { x = clamp(x, 0, 1); const s = 1.7; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
  const accent = t => new T.Color(getComputedStyle(t).getPropertyValue('--dom').trim() || '#6d3f74').getHex();
  /* survol et clic, communs à l'escalier et aux huit tours */
  const pointer = (i, t, cibles, sur, vers) => {
    const R = new T.Raycaster(), p = new T.Vector2(), tip = t.querySelector('.tip'); let actif = null;
    const viser = e => { const r = i.canvas.getBoundingClientRect(); p.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); R.setFromCamera(p, i.camera); const h = R.intersectObjects(cibles, false)[0]; return h ? h.object.userData.m : null; };
    const poser = m => { if (m === actif) return; if (actif) sur(actif, false); actif = m; if (m) sur(m, true); i.canvas.classList.toggle('hot', !!m); if (tip) { tip.hidden = !m; if (m) { tip.textContent = ''; const b = document.createElement('b'); b.textContent = m.d.nom; tip.append(b, document.createTextNode(m.d.info || '')); } } i.kick(); };
    i.canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') poser(viser(e)); });
    i.canvas.addEventListener('pointerleave', () => poser(null));
    i.canvas.addEventListener('click', e => { const m = viser(e); if (m && m.d.url) vers(m.d.url); });
    const q = V(0, 0, 0); return () => { if (actif && tip) { q.copy(actif.haut()).project(i.camera); tip.style.left = ((q.x + 1) / 2 * 100).toFixed(2) + '%'; tip.style.top = ((1 - q.y) / 2 * 100).toFixed(2) + '%'; } };
  };
  const aller = u => { if (u[0] === '#') { const e = document.querySelector(u); if (e) { e.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); history.replaceState(null, '', u); return; } } location.href = u; };
  const boiteInvisible = (w, h, d, x, y, z, m) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({visible: false})); b.position.set(x, y + h / 2, z); b.userData.m = m; return b; };

  /* ---------- l'escalier : BUT 1, 2, 3 en bas, Master 1 et 2 en haut, la montgolfière là où j'en suis ---------- */
  const tour = (i, t, e) => {
    const cam = i.camera = new T.PerspectiveCamera(24, 1, .1, 200), regle = viseur(i, cam, V(-4.6, 9.3, 17.8), V(.15, 3.15, 0), {yaw: .2, pitch: .05, scroll: .14});
    lumiere(i, {size: 9.5, pos: [-6, 14, 9], sun: e.nuit ? 1.75 : 1.35, sky: e.nuit ? 1.75 : 1.95}); sol(i, -.165, e.nuit ? .32 : .13);
    const S = escalier(atelier(T)), marches = S.marches, b = S.ballon; i.content = S.g; i.scene.add(S.g);
    const D = new Map(e.etages.map(x => [x.k, x])), cibles = [];
    for (const m of marches) {
      m.d = D.get(m.k); m.lift = 0; m.vers = 0; m.haut = () => V(m.x, m.h + 1.5 + m.lift, m.z);
      const c = boiteInvisible(2.5, m.h + 1.6, 2.4, m.x, 0, m.z, m); i.scene.add(c); cibles.push(c);
      m.L = i.label(m.d.nom, m.d.an || '', 'etq ' + (m.k[0] === 'm' ? 'em' : 'eg') + (m.k === 'm1' ? ' ici' : ''), 'c', m.d.court || ''); m.L.pos.set(m.x, m.y, m.z + 1.14); m.L.show = 0;
    }
    const suivre = pointer(i, t, cibles, (m, o) => { m.vers = o ? .13 : 0; m.L.el.classList.toggle('on', o); }, aller);
    const fin = b.position.clone(), chemin = new T.CatmullRomCurve3([...marches.slice(0, 3).map(m => V(m.x + .5, m.h + 1.9, m.z + .2)), V(3.7, 4.2, .2), fin]);
    i.update = (k, dt) => {
      regle(); const f = fige || k > 100;
      marches.forEach((m, n) => {
        const s = f ? 1 : sortie(part(k, .1 + n * .26, 1 + n * .26)), p = f ? 1 : saut(part(k, .7 + n * .26, 1.4 + n * .26)), H = m.h - .14;
        m.lift += (m.vers - m.lift) * Math.min(1, (dt || 1) * 12); m.corps.scale.y = Math.max(.001, s); m.corps.position.y = H * s / 2; m.dessus.position.y = (m.h - .16) * s + .08 + m.lift; m.pose.position.y = m.y0 * s + m.lift; m.pose.scale.setScalar(Math.max(.001, p)); m.L.show = s > .92 ? 1 : 0;
      });
      S.vols.scale.y = f ? 1 : Math.max(.001, sortie(part(k, 1.5, 2.5)));
      const q = f ? 1 : doux(part(k, 1.3, 4.8)); b.position.copy(chemin.getPoint(q)); b.position.y += Math.sin((f ? 0 : k) * 1.15) * .07 * q; b.rotation.y = f ? .3 : .3 + k * .14; b.visible = f || k > .9; b.scale.setScalar(.92 * (f ? 1 : saut(part(k, .9, 1.6)) || .001));
      suivre(); return !fige;
    };
  };

  /* ---------- une île d'objets : les matières d'un semestre, les années de la licence, les huit blocs du Master, ou un seul objet à faire tourner ---------- */
  const ile = (i, t, e) => {
    const n = e.items.length, seul = n === 1, col = e.col || n, rangs = Math.ceil(n / col), pal = e.paliers || 0, cam = i.camera = new T.PerspectiveCamera(24, 1, .1, 200);
    const W = e.large || 2.5, D = e.prof || 1.95, PX = W + (e.jeu || .32), PZ = D + (e.jeu || .32), hb = pal ? pal * .15 + .04 : .34, saute = e.saute === undefined ? 1.7 : e.saute;
    const regle = viseur(i, cam, seul ? V(-3.4, 5.2, 14) : V(-3.6, rangs > 1 ? 10.6 : 8.2, 16), V(0, seul ? 1.1 : rangs > 1 ? 1.5 : .9, 0), {yaw: seul ? .3 : .2, pitch: .05, scroll: .12});
    lumiere(i, {size: Math.max(4.5, col * PX * .72), pos: [-6, 14, 9], sun: 1.35, sky: 1.95}); sol(i, 0, .13);
    const A = atelier(T), a = accent(t), g = i.content = A.G(), cibles = [], S = e.s || .64; i.scene.add(g);
    const poses = e.items.map((d, k) => {
      const c = k % col, r = Math.floor(k / col), dansRang = Math.min(col, n - r * col), base = (rangs - 1 - r) * saute + (e.monte ? k * e.monte : 0), A1 = d.c || a;
      const m = {d, k, x: (c - (dansRang - 1) / 2) * PX, z: (r - (rangs - 1) / 2) * PZ, base, h: base + hb, lift: 0, vers: 0}; m.haut = () => V(m.x, m.h + 1.75 * S / .64 + m.lift, m.z);
      const s = A.G(); if (base) s.add(A.boite(W, base, D, A.C.BL, 0, 0, 0, .05));
      if (pal) for (let p = 0; p < pal; p++) s.add(A.boite(W - p * .1, .14, D - p * .1, p < (d.n || 0) ? A1 : 0xffffff, 0, base + p * .15, 0, .04)); else s.add(A.boite(W, hb - .12, D, A.C.BL, 0, base, 0, .04), A.boite(W + .08, .14, D + .08, d.t ? A.mix(A1, d.t) : A1, 0, m.h - .14, 0, .05));
      m.socle = A.fondre(s); m.objet = A.G(A.fondre(A.G(A.ech(A.O[d.o](A1), S * (d.s || 1))))); m.objet.position.y = m.h; m.g = A.G(m.socle, m.objet); m.g.position.set(m.x, 0, m.z); g.add(m.g);
      const cb = boiteInvisible(W, m.h + 1.6, D, m.x, 0, m.z, m); i.scene.add(cb); cibles.push(cb);
      if (d.nom && !seul) { m.L = i.label(d.eti || d.nom, d.sub || '', 'etq ' + (d.cls || ''), 'c', d.court || ''); m.L.pos.set(m.x, m.base + (r < rangs - 1 ? -.16 : base ? -.06 : hb * .2), m.z + D / 2 + .03); m.L.show = 0; }
      return m;
    });
    let ang = 0, but = 0, pris = null; const suivre = seul ? () => {} : pointer(i, t, cibles, (m, o) => { m.vers = o ? .16 : 0; if (m.L) m.L.el.classList.toggle('on', o); }, aller);
    if (seul && !fige) { const cv = i.canvas; cv.classList.add('prise'); cv.addEventListener('pointerdown', q => { pris = {x: q.clientX, a: but}; cv.setPointerCapture(q.pointerId); }); cv.addEventListener('pointermove', q => { if (pris) { but = pris.a + (q.clientX - pris.x) * .011; i.kick(); } }); const lache = () => { pris = null; }; cv.addEventListener('pointerup', lache); cv.addEventListener('pointercancel', lache); }
    i.update = (k, dt) => {
      regle(); const f = fige || k > 100; let bouge = false;
      for (const m of poses) {
        const u = f ? 1 : saut(part(k, .1 + m.k * .13, .8 + m.k * .13)), p = f ? 1 : saut(part(k, .45 + m.k * .13, 1.15 + m.k * .13)); m.lift += (m.vers - m.lift) * Math.min(1, (dt || 1) * 12); if (Math.abs(m.vers - m.lift) > .002 || (!f && k < 1.4 + m.k * .13)) bouge = true;
        m.socle.scale.set(1, Math.max(.001, u), 1); m.objet.scale.setScalar(Math.max(.001, p)); m.objet.position.y = m.h + m.lift; if (m.L) m.L.show = u > .9 ? 1 : 0;
      }
      if (seul) { ang += (but - ang) * Math.min(1, (dt || 1) * 9); poses[0].objet.rotation.y = f ? 0 : ang + Math.sin(k * .55) * .42 * part(k, 1, 2.5); bouge = true; }
      suivre(); return !fige && bouge;
    };
  };

  /* ---------- management commercial : cent clients dans une tribune ---------- */
  const nps = (i, t, e) => {
    const cam = i.camera = new T.PerspectiveCamera(26, 1, .1, 200), regle = viseur(i, cam, V(-4.4, 7.6, 14), V(0, 1.5, 0), {yaw: .2, pitch: .05});
    lumiere(i, {size: 8, pos: [-6, 14, 9], sun: 1.3, sky: 1.95}); sol(i, -.12, .12);
    const A = atelier(T), a = accent(t), g = i.content = A.G(), P = .66, R = 10; i.scene.add(g);
    const blocs = e.groupes.map((x, n) => ({...x, c: [0xa59d93, 0xffffff, a][n], col: Math.ceil(x.n / R)})), W = blocs.reduce((s, b) => s + b.col, 0) * P + (blocs.length - 1) * .62;
    g.add(A.boite(W + 1, .12, R * .62 + 1, A.C.SA, 0, -.12, 0, .06));
    let x = -W / 2; const places = [];
    for (const b of blocs) {
      const w = b.col * P; for (let r = 0; r < R; r++) if (r) g.add(A.boite(w + .1, r * .3, .62, r % 2 ? 0xffffff : 0xf0ede6, x + w / 2, 0, R * .31 - .31 - r * .62, .02));
      let n = 0; for (let r = 0; r < R && n < b.n; r++) for (let c = 0; c < b.col && n < b.n; c++, n++) places.push({x: x + P * (c + .5), y: r * .3, z: R * .31 - .31 - r * .62, c: b.c, r, q: x + c * P, fan: b.fan});
      const L = i.label(b.nom, b.n + ' clients', b.fan ? 'k' : '', 'b', b.court); L.pos.set(x + w / 2, 0, R * .31 + .42); b.L = L; x += w + .62;
    }
    const s = .64, corps = new T.CylinderGeometry(.13 * s, .3 * s, .72 * s, 22), tete = new T.SphereGeometry(.21 * s, 20, 14); corps.translate(0, .36 * s, 0); tete.translate(0, .87 * s, 0);
    const M = [corps, tete].map(q => { const m = new T.InstancedMesh(q, A.mat(0xffffff), places.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; places.forEach((p, k) => m.setColorAt(k, new T.Color(p.c))); g.add(m); return m; });
    const score = i.label(e.score, e.calcul, 'k grand', 't'); score.pos.set(0, R * .3 + 1.5, -R * .31); score.show = 0;
    const O = new T.Object3D();
    i.update = k => {
      regle(); const f = fige || k > 100;
      places.forEach((p, n) => { const u = f ? 1 : saut(part(k, .2 + p.r * .13 + (p.q + 5) * .05, .75 + p.r * .13 + (p.q + 5) * .05)); const ola = p.fan && !f && k > 3 ? Math.max(0, Math.sin(k * 2.1 - p.q * 1.5)) ** 6 * .26 : 0; O.position.set(p.x, p.y + ola, p.z); O.scale.setScalar(Math.max(.001, u)); O.updateMatrix(); for (const m of M) m.setMatrixAt(n, O.matrix); });
      for (const m of M) m.instanceMatrix.needsUpdate = true; score.show = f || k > 2.8 ? 1 : 0; return !fige;
    };
  };

  /* ---------- comptabilité financière : une balance qui finit toujours droite ---------- */
  const bilan = (i, t, e) => {
    const cam = i.camera = new T.PerspectiveCamera(26, 1, .1, 200), regle = viseur(i, cam, V(-1.5, 4.6, 16), V(0, 2.6, 0), {yaw: .2, pitch: .05});
    lumiere(i, {size: 8, pos: [-6, 14, 9], sun: 1.3, sky: 1.95}); sol(i, 0, .12);
    const A = atelier(T), a = accent(t), g = i.content = A.G(), U = 4.3 / e.total, bras = A.G(); i.scene.add(g);
    g.add(A.boite(9, .12, 3, A.C.SA, 0, 0, 0, .06), A.cyl(.1, .72, 1, a, 0, .12, 0, 48)); bras.position.y = 1.16; bras.add(A.boite(7.9, .15, 1.9, 0xffffff, 0, 0, 0, .06), A.cyl(.14, .14, 2, A.mix(a, .3), 0, 0, 0, 24)); bras.children[1].rotation.x = Math.PI / 2; bras.children[1].position.set(0, .02, 0); g.add(bras);
    const L = []; let ordre = 0;
    for (const [cote, sx] of [['actif', -1], ['passif', 1]]) { let y = .15; e[cote].forEach((b, n) => { const h = b.v * U, m = A.boite(2.1, h - .03, 1.55, b.c === 1 ? a : b.c ? A.mix(a, b.c) : 0xffffff, sx * 2.55, 0, 0, .05); bras.add(m); const l = i.label(b.nom, b.t + ' M€', b.c === 1 ? 'k' : '', sx < 0 ? 'r' : 'l', b.court); l.obj = bras; l.pos.set(sx * 3.72, y + h / 2, .4); l.show = 0; L.push({m, h, y, v: b.v, sx, n, l, d: 0}); y += h; });
      /* écart minimal entre deux étiquettes d'un même plateau */
      const E1 = L.filter(q => q.sx === sx), ecart = .92; for (let p = 0; p < 30; p++) for (let q = 1; q < E1.length; q++) { const d = ecart - (E1[q].l.pos.y - E1[q - 1].l.pos.y); if (d > 0) { E1[q].l.pos.y += d / 2; E1[q - 1].l.pos.y -= d / 2; } } }
    /* un bloc à gauche, un bloc à droite */
    [...L].sort((p, q) => p.n - q.n || p.sx - q.sx).forEach(b => { b.t0 = .3 + ordre++ * .42; });
    const eg = i.label(e.egal, e.sous, 'k grand', 't'); eg.pos.set(0, 1.16 + 4.3 + .95, 0); eg.show = 0; let ang = 0, der = 0;
    i.update = (k, dt) => {
      regle(); const f = fige || k > 100; let d = 0;
      for (const b of L) { const u = f ? 1 : part(k, b.t0, b.t0 + .5); b.m.visible = u > 0; b.m.position.y = b.y + b.h / 2 + (1 - u * u) * 3.4; b.l.show = u >= 1 ? 1 : 0; d += (u >= 1 ? 1 : 0) * b.v * b.sx; }
      const but = f ? 0 : clamp(-d / e.total * .42, -.16, .16); if (f) ang = 0; else { der += ((but - ang) * 34 - der * 4.6) * Math.min(.04, dt || .016); ang += der * Math.min(.04, dt || .016); } bras.rotation.z = ang; eg.show = f || k > ordre * .42 + 1.5 ? 1 : 0; return !fige && k < ordre * .42 + 5;
    };
  };

  /* ---------- comptabilité de gestion : douze mois qui grimpent jusqu'au seuil ---------- */
  const seuil = (i, t, e) => {
    const cam = i.camera = new T.PerspectiveCamera(26, 1, .1, 200), regle = viseur(i, cam, V(-4.8, 5.6, 14), V(0, 1.9, 0), {yaw: .2, pitch: .05});
    lumiere(i, {size: 8, pos: [-6, 14, 9], sun: 1.3, sky: 1.95}); sol(i, 0, .12);
    const A = atelier(T), a = accent(t), g = i.content = A.G(), max = e.cumul[e.cumul.length - 1], U = 4.2 / max, S = e.seuil * U, P = .76, n = e.cumul.length, X = k => (k - (n - 1) / 2) * P; i.scene.add(g);
    g.add(A.boite(n * P + 1, .12, 2.3, A.C.SA, 0, 0, 0, .06)); const cols = e.cumul.map((v, k) => { const h = v * U, bas = Math.min(h, S), b = A.boite(.56, 1, .9, 0xffffff, X(k), .12, 0, .04), c = h > S ? A.boite(.56, 1, .9, a, X(k), .12, 0, .04) : A.boite(.56, .07, .9, A.mix(a, .72), X(k), .12, 0, .02); g.add(b, c); const l = i.label(e.mois[k], '', 'flat minor', 'b'); l.pos.set(X(k), .1, 1.36); return {h, bas, b, c, haut: h > S}; });
    const nappe = A.boite(n * P + .9, .035, 1.9, a, 0, .12 + S, 0, 0, {transparent: true, opacity: .3}); nappe.castShadow = false; g.add(nappe);
    const passe = e.cumul.findIndex(v => v >= e.seuil), Ls = i.label(e.titre, e.montant, 'k', 'tl', e.court); Ls.pos.set(X(0) - P * .6, .12 + S + .12, .95); const Lp = i.label(e.franchi, e.quand, 'k hot', 'r', e.quandCourt); Lp.pos.set(X(passe) - .3, 0, 0); Lp.show = 0;
    i.update = k => {
      regle(); const f = fige || k > 100; nappe.scale.x = f ? 1 : Math.max(.001, sortie(part(k, .1, 1)));
      cols.forEach((c, m) => { const u = f ? 1 : sortie(part(k, .8 + m * .24, 1.5 + m * .24)), h = c.h * u, bas = Math.max(.002, Math.min(h, S)); c.b.scale.y = bas; c.b.position.y = .12 + bas / 2; if (c.haut) { const r = Math.max(0, h - S); c.c.visible = r > .004; c.c.scale.y = Math.max(.002, r); c.c.position.y = .12 + S + r / 2 + .02; } else { c.c.visible = u > .02; c.c.position.y = .12 + h + .03; } if (m === passe) { Lp.pos.y = .12 + h + .5; Lp.show = f || h > S ? 1 : 0; } });
      return !fige && k < .8 + n * .24 + 1.2;
    };
  };

  return {tour, ile, nps, bilan, seuil};
}
