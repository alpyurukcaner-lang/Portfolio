import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {atelier} from './objets.js';
import {escalier} from './escalier.js';
import {missions} from './objets2.js';
window.composer = (A) => escalier(A).g;
const T = {...THREE, RoundedBoxGeometry};
const A = atelier(T);
missions(A, T);
let R;
window.rendre = (nom, a, {w = 1500, h = 1000, fond = null, dir = [-3.4, 3.1, 7.6], marge = 1.1, args = [], ombre = .16} = {}) => {
  if (!R) { R = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true, alpha: true}); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.outputColorSpace = THREE.SRGBColorSpace; document.body.append(R.domElement); }
  R.setPixelRatio(1); R.setSize(w, h);
  const s = new THREE.Scene(); if (fond !== null) s.background = new THREE.Color(fond); else R.setClearColor(0xffffff, 0);
  const o = Array.isArray(nom) ? nom : null, g = o ? window.composer(A, a, ...args) : A.O[nom](a, ...args); s.add(g);
  s.add(new THREE.HemisphereLight(0xffffff, 0xe6e2d8, 2.0)); const L = new THREE.DirectionalLight(0xffffff, 1.35); L.position.set(-5, 11, 7); L.castShadow = true; L.shadow.mapSize.set(4096, 4096); const c = L.shadow.camera; c.left = -7; c.right = 7; c.top = 7; c.bottom = -7; c.near = .5; c.far = 60; L.shadow.bias = -3e-4; L.shadow.normalBias = .02; L.shadow.radius = 5; s.add(L, L.target);
  const F = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({color: 0x3b3c40, opacity: ombre})); F.rotation.x = -Math.PI / 2; F.position.y = -.002; F.receiveShadow = true; s.add(F);
  const B = new THREE.Box3().setFromObject(g), C = B.getCenter(new THREE.Vector3()), cam = new THREE.PerspectiveCamera(24, w / h, .1, 200), d = new THREE.Vector3(...dir).normalize();
  const P = []; for (const x of [B.min.x, B.max.x]) for (const y of [B.min.y, B.max.y]) for (const z of [B.min.z, B.max.z]) P.push(new THREE.Vector3(x, y, z));
  let lo = 2, hi = 90; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; cam.position.copy(C).addScaledVector(d, m); cam.lookAt(C); cam.updateMatrixWorld(); const ok = P.every(p => { const q = p.clone().project(cam); return Math.abs(q.x) * marge < 1 && Math.abs(q.y) * marge < 1; }); if (ok) hi = m; else lo = m; }
  cam.position.copy(C).addScaledVector(d, hi); cam.lookAt(C);
  /* recentrage à l'écran */
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9; cam.updateMatrixWorld(); for (const p of P) { const q = p.clone().project(cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
  cam.setViewOffset(w, h, (x0 + x1) / 4 * w, -(y0 + y1) / 4 * h, w, h); cam.updateProjectionMatrix();
  R.render(s, cam); return R.domElement.toDataURL('image/png');
};
window.noms = Object.keys(A.O);
