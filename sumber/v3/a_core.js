import DATA from '../sched.json';
import TEACH from '../teachers.json';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// ---------- sekolah yang dimainkan: SMAIT IQRA' (warga sekolah) atau Sekolah Umum (demo terbuka) ----------
const SCHOOL_ID = (() => {
  let s = new URLSearchParams(location.search).get('s');
  try { if (!s) s = localStorage.getItem('hds-sekolah'); localStorage.setItem('hds-sekolah', s === 'umum' ? 'umum' : 'iqra'); } catch (e) { /* abaikan */ }
  return s === 'umum' ? 'umum' : 'iqra';
})();
const SCHOOL = SCHOOL_ID === 'umum'
  ? { id: 'umum', nama: 'SMA Nusantara', sub: 'Sekolah Umum · versi demo', demo: true }
  : { id: 'iqra', nama: "SMAIT IQRA'", sub: 'Kota Bengkulu', demo: false };
// versi demo: semua nama guru diganti nama fiktif (jenis kelamin tetap)
if (SCHOOL.demo) {
  const LA = ['Ahmad', 'Budi', 'Fauzan', 'Hasan', 'Irfan', 'Jamal', 'Kamil', 'Luthfi', 'Munir', 'Nasir', 'Rahman', 'Salim', 'Taufik', 'Wahyu', 'Yahya', 'Zainal', 'Arif', 'Bayu', 'Dimas', 'Fajar', 'Hendra', 'Iqbal', 'Joko', 'Rizal', 'Sofyan', 'Teguh', 'Umar', 'Yusril', 'Zaki', 'Anwar', 'Darman', 'Galih'];
  const PR = ['Aminah', 'Bariroh', 'Fitri', 'Hafsah', 'Indah', 'Jamilah', 'Khoirun', 'Laila', 'Maryam', 'Nur', 'Rahmah', 'Saidah', 'Tari', 'Ulfa', 'Wardah', 'Yuni', 'Zahro', 'Anisa', 'Dewi', 'Eka', 'Fatma', 'Halimah', 'Intan', 'Kartika', 'Lestari', 'Mila', 'Ratna', 'Sari', 'Tsuraya', 'Wulan', 'Yasmin', 'Zulfa'];
  let a = 0, b = 0;
  Object.keys(TEACH).forEach((k) => { const t = TEACH[k]; t.p = t.g === 'P' ? 'Ustadzah ' + PR[b++ % PR.length] : 'Ustadz ' + LA[a++ % LA.length]; });
}

// ---------- konversi koordinat denah (piksel) ke dunia 3D ----------
// mode guru: main.html?guru=1#n=<nama>&jk=L|P (dibuka dari Panel Guru)
const GURU = (() => { try { const q = new URLSearchParams(location.search); if (q.get('guru') !== '1') return null; const h = new URLSearchParams(location.hash.slice(1)); return { nama: h.get('n') || '', jk: h.get('jk') === 'P' ? 'P' : 'L' }; } catch (e) { return null; } })();
const P = (x, z) => [x, z]; // koordinat dunia langsung (1 unit ≈ 1 meter)

// ---------- renderer & scene ----------
const MOBILE0 = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance' });   // mencegah lantai berkedip (z-fighting)
const MOBILE = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 700;
const PR_MAX = Math.min(window.devicePixelRatio || 1, 2.5);          // HD: ikuti kerapatan layar (maks 2.5)
let pixelRatio = Math.min(PR_MAX, 2);
renderer.setPixelRatio(pixelRatio);
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.getElementById('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfe3f5);
scene.fog = new THREE.Fog(0xbfe3f5, 140, 320);

const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.3, 600);
const CAM_OFF = new THREE.Vector3();
const CAMS = [['Dekat', 0.42], ['Sedang', 0.72], ['Jauh', 1.3], ['Atas (denah)', 0]];
let camIdx = 1;
function setCam(){ const portrait = innerWidth < innerHeight; const k = CAMS[camIdx][1]; if (k === 0) CAM_OFF.set(0, portrait ? 105 : 80, portrait ? 9 : 7); else CAM_OFF.set(0, (portrait ? 42 : 30) * k, (portrait ? 22 : 16) * k); camera.fov = portrait ? 62 : 52; camera.far = 600; camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
setCam();

scene.add(new THREE.HemisphereLight(0xffffff, 0xcbbf9f, 1.75));
const sun = new THREE.DirectionalLight(0xffefd6, 2.0);
sun.position.set(-45, 78, 58);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
renderer.shadowMap.autoUpdate = false;   // bayangan diperbarui tiap 2 frame (hemat)
Object.assign(sun.shadow.camera, { left: -115, right: 115, top: 85, bottom: -85, near: 1, far: 260 });
sun.shadow.bias = -0.0005;
scene.add(sun, sun.target);

const matCache = {};
const mat = (c) => (matCache[c] ||= new THREE.MeshLambertMaterial({ color: c }));
const colliders = []; // {x1,z1,x2,z2} kotak, atau {cx,cz,r} lingkaran
// ---------- pintu yang membuka/menutup otomatis ----------
const DOORS = [];
const glassMat = new THREE.MeshLambertMaterial({ color: 0xf3e6cf, transparent: true, opacity: 0.28, depthWrite: false });
function addDoor(parent, hx, z, w, h, dir, color = 0x9b6b3c, swing = 1) {
  const pivot = new THREE.Object3D(); pivot.position.set(hx, 0, z); parent.add(pivot);
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), new THREE.MeshLambertMaterial({ color, transparent: true, opacity: 0.85 }));
  leaf.position.set(dir * w / 2, h / 2, 0); pivot.add(leaf);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(0xe0c060)); knob.position.set(dir * (w - 0.15), 1.05, 0.06); pivot.add(knob);
  const d = { pivot, parent, lx: hx + dir * w / 2, lz: z, open: 0, want: dir * 1.35 * swing }; DOORS.push(d); return d;
}
const _dv = new THREE.Vector3();
function updateDoors(dt, who) {
  for (const d of DOORS) {
    _dv.set(d.lx, 0, d.lz); d.parent.localToWorld(_dv);
    const near = Math.hypot(who.position.x - _dv.x, who.position.z - _dv.z) < 2.3;
    const target = near ? 1 : 0; d.open += (target - d.open) * Math.min(1, dt * 7);
    d.pivot.rotation.y = d.want * d.open;
  }
}

// ---------- label melayang ----------
const sceneLabels = [];
function label(text, x, y, z, size = 1.6, accent = false) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  const fs = 56;
  const font = `800 ${fs}px Nunito, system-ui, sans-serif`;
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width + fs * 1.1);
  const h = Math.ceil(fs * 1.7);
  c.width = w; c.height = h;
  ctx.font = font;
  ctx.fillStyle = accent ? '#ffd84d' : '#ffffff';
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 6;
  const r = 22;
  ctx.beginPath();
  ctx.roundRect(3, 3, w - 6, h - 6, r);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 3);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  size *= 1.4;
  sp.scale.set((w / h) * size, size, 1);
  sp.position.set(x, y, z);
  sp.renderOrder = 5;
  scene.add(sp); sceneLabels.push(sp);
  return sp;
}

