import {
  WebGLRenderer, Scene, PerspectiveCamera, InstancedMesh, MeshStandardMaterial,
  AmbientLight, DirectionalLight, PointLight, Object3D, Color, Group, Fog,
  Shape, ExtrudeGeometry, Raycaster, Vector2, Vector3, Matrix4,
} from "three";
import { gsap } from "../lib/core.js";

/**
 * Balões de mensagem em 3D, a assinatura "caos → ordem" em WebGL.
 *
 * Cada balão tem um lugar em três formações e uma posição espalhada (caos):
 *   0. parede: grade de conversas (hero)
 *   1. anel: órbita lenta (manifesto)
 *   2. esfera: todas as conversas num só lugar, girando (chamada final)
 * `state.form` (0 a 2) mistura as formações, `state.chaos` espalha tudo e `state.bg` pinta o fundo de índigo.
 * Uma mola puxa cada balão para o alvo; o mouse empurra para longe.
 * A cor vem do quanto o balão está fora do lugar: no lugar é a cor da formação, fora dele é coral.
 */
const CORAL = new Color(0xff5a36);
const NIGHT = new Color(0x060912);
const INDIGO = new Color(0x4f46e5);
const INCOMING = [0x334155, 0x3b4a63, 0x2b3648];
const OUTGOING = [0x4f46e5, 0x6366f1, 0x818cf8];
const LENGTHS = [1.5, 2.3, 3.1];
/** Retângulo arredondado com um canto "seco": a silhueta de um balão de conversa. */
function bubbleGeometry(len, mirrored) {
  const h = 0.6, r = 0.23, t = 0.06;
  const w = len;
  const s = new Shape();
  const bl = mirrored ? r : t;
  const br = mirrored ? t : r;
  s.moveTo(bl, 0);
  s.lineTo(w - br, 0);
  s.quadraticCurveTo(w, 0, w, br);
  s.lineTo(w, h - r);
  s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(r, h);
  s.quadraticCurveTo(0, h, 0, h - r);
  s.lineTo(0, bl);
  s.quadraticCurveTo(0, 0, bl, 0);
  const g = new ExtrudeGeometry(s, {
    depth: 0.1, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 2, curveSegments: 5,
  });
  g.center();
  return g;
}

/** Gerador pseudoaleatório com semente, para o desenho ser sempre o mesmo. */
function rng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pause = () => new Promise((r) => setTimeout(r, 0));
const mix = (a, b, t) => a + (b - a) * t;

/** Assíncrona: a montagem é dividida em tarefas curtas para não travar a página. */
export async function createSwarm(canvas, { mobile = false } = {}) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75));
  renderer.setClearColor(INDIGO, 0);

  await pause();
  const scene = new Scene();
  scene.fog = new Fog(0x060912, 12, 30);
  const camera = new PerspectiveCamera(34, 1, 0.1, 80);
  scene.add(new AmbientLight(0xffffff, 1.5));
  const key = new DirectionalLight(0xffffff, 2.6);
  key.position.set(-5, 7, 9);
  scene.add(key);
  const rim = new PointLight(0x818cf8, 120, 40);
  rim.position.set(8, -3, 6);
  scene.add(rim);

  const wall = new Group();
  scene.add(wall);
  // Posição e rotação do conjunto em cada formação: [x, y, rotX, rotY, rotZ]
  const POSES = mobile
    ? [[0.4, 2.2, 0.1, -0.22, -0.04], [0, 1.5, 0.05, 0, 0], [0, 0, 0.12, 0, 0]]
    : [[3.2, 0.6, 0.1, -0.32, -0.05], [0, 0, 0, 0, 0], [0, 0, 0.14, 0, 0]];

  // ---------- Formação 0: parede ----------
  const cols = mobile ? 3 : 6;
  const rows = mobile ? 16 : 13;
  const colW = mobile ? 3.5 : 3.9;
  const rowH = 0.9;
  const rand = rng(7);
  const items = [];
  const buckets = new Map();

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const li = Math.floor(rand() * LENGTHS.length);
      const out = rand() < 0.3;
      const len = LENGTHS[li];
      const colX = (c - (cols - 1) / 2) * colW;
      const hx = out ? colX + colW / 2 - 0.25 - len / 2 : colX - colW / 2 + 0.25 + len / 2;
      const hy = ((rows - 1) / 2 - r) * rowH;
      const palette = out ? OUTGOING : INCOMING;
      const keyName = li + (out ? "o" : "i");
      if (!buckets.has(keyName)) buckets.set(keyName, { len, out, list: [] });
      const it = {
        len,
        hx, hy,
        ringA: 0, ringY: (rand() - 0.5) * 1.1,
        sphA: 0, sphP: 0,
        cx: (rand() - 0.5) * 30, cy: (rand() - 0.5) * 17, cz: (rand() - 0.6) * 16,
        crx: (rand() - 0.5) * 3, cry: (rand() - 0.5) * 3, crz: (rand() - 0.5) * 2.4,
        x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0, vrx: 0, vry: 0, vrz: 0,
        s: 1, heat: 1, delay: rand(), phase: rand() * 6.28,
        base: new Color(palette[Math.floor(rand() * palette.length)]),
      };
      it.x = it.cx; it.y = it.cy; it.z = it.cz;
      it.rx = it.crx; it.ry = it.cry; it.rz = it.crz;
      buckets.get(keyName).list.push(it);
      items.push(it);
    }
  }

  // ---------- Formação 1: anel ----------
  const RING = mobile ? 4.1 : 7.2;
  const TILT = 0.36;
  const order = items.map((_, i) => i).sort(() => rand() - 0.5);
  order.forEach((idx, n) => { items[idx].ringA = (n / items.length) * Math.PI * 2; });

  // ---------- Formação 2: esfera ----------
  // Pontos bem distribuídos na esfera (espiral de Fibonacci); ela gira devagar no próprio eixo
  const SPHERE = mobile ? 3.3 : 4.3;
  const BUBBLE_SCALE = mobile ? 0.5 : 0.6;
  order.forEach((idx, n) => {
    items[idx].sphP = Math.acos(1 - (2 * (n + 0.5)) / items.length);
    items[idx].sphA = Math.PI * (1 + Math.sqrt(5)) * n;
  });

  const material = new MeshStandardMaterial({ roughness: 0.42, metalness: 0.08 });
  const meshes = [];
  for (const b of buckets.values()) {
    await pause();
    const mesh = new InstancedMesh(bubbleGeometry(b.len, b.out), material, b.list.length);
    mesh.frustumCulled = false;
    b.list.forEach((it, i) => { it.mesh = mesh; it.index = i; mesh.setColorAt(i, CORAL); });
    wall.add(mesh);
    meshes.push(mesh);
  }

  // ---------- Ponteiro ----------
  const ray = new Raycaster();
  const ndc = new Vector2(0, 0);
  const inv = new Matrix4();
  const o = new Vector3();
  const d = new Vector3();
  const pointer = { active: false, power: 0 };

  const onMove = (e) => {
    ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
    ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
    pointer.active = true;
    pointer.power = 1;
  };
  const onLeave = () => { pointer.active = false; };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);

  // ---------- Tamanho ----------
  const fit = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const minWidth = mobile ? 9.5 : 15;
    camera.position.z = Math.max(16, minWidth / (2 * tan * camera.aspect));
    scene.fog.near = camera.position.z - 3;
    scene.fog.far = camera.position.z + 15;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(fit);
  ro.observe(canvas);
  fit();

  // ---------- Simulação ----------
  const state = { chaos: 1, form: 0, bg: 0 };
  const dummy = new Object3D();
  const color = new Color();
  const fogColor = new Color();
  const K = 26, DAMP = 6.2, KR = 20, DR = 7, RADIUS = 2.7;
  let time = 0;
  let running = true;
  const pose = POSES[0].slice();
  let lookX = 0, lookY = 0;

  const step = (_, deltaMs) => {
    if (!running) return;
    const dt = Math.min(0.033, (deltaMs || 16.7) / 1000);
    time += dt;

    const f = Math.min(2, Math.max(0, state.form));
    const seg = f <= 1 ? 0 : 1;      // 0: parede→anel, 1: anel→esfera
    const u = f - seg;                // mistura dentro do trecho
    const wLogo = seg === 1 ? u : 0;

    // conjunto: posição e rotação da formação, mais uma inclinação leve seguindo o mouse
    const A = POSES[seg], B = POSES[seg + 1];
    const ease = Math.min(1, dt * 4);
    for (let i = 0; i < 5; i++) pose[i] += (mix(A[i], B[i], u) - pose[i]) * ease;
    lookX += (-ndc.y * 0.05 - lookX) * Math.min(1, dt * 3);
    lookY += (ndc.x * 0.07 - lookY) * Math.min(1, dt * 3);
    wall.position.set(pose[0], pose[1], 0);
    wall.rotation.set(pose[2] + lookX, pose[3] + lookY, pose[4]);
    wall.updateMatrixWorld();

    // fundo: transparente sobre a página ou índigo na chamada final
    renderer.setClearColor(INDIGO, state.bg);
    scene.fog.color.copy(fogColor.copy(NIGHT).lerp(INDIGO, state.bg));

    // ponto do mouse no plano do conjunto (coordenadas locais)
    let px = 0, py = 0, hasPointer = false;
    pointer.power *= 0.94;
    if (pointer.active && pointer.power > 0.02) {
      ray.setFromCamera(ndc, camera);
      inv.copy(wall.matrixWorld).invert();
      o.copy(ray.ray.origin).applyMatrix4(inv);
      d.copy(ray.ray.direction).transformDirection(inv);
      if (Math.abs(d.z) > 1e-4) {
        const t = -o.z / d.z;
        px = o.x + d.x * t;
        py = o.y + d.y * t;
        hasPointer = t > 0;
      }
    }

    const chaos = state.chaos;
    const spin = time * 0.11;
    const sinT = Math.sin(TILT), cosT = Math.cos(TILT);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];

      // lugar do balão no anel (gira devagar)
      const a = it.ringA + spin;
      const rz0 = Math.sin(a) * RING;
      const rgx = Math.cos(a) * RING;
      const rgy = it.ringY - rz0 * sinT;
      const rgz = rz0 * cosT;

      // lugar na formação atual
      let hx, hy, hz, hry, hrz;
      if (seg === 0) {
        hx = mix(it.hx, rgx, u); hy = mix(it.hy, rgy, u); hz = mix(0, rgz, u);
        hry = mix(0, -a + Math.PI / 2, u); hrz = 0;
      } else {
        // lugar do balão na esfera (gira no próprio eixo), de frente para fora
        const b = it.sphA + time * 0.17;
        const sr = Math.sin(it.sphP) * SPHERE;
        hx = mix(rgx, Math.cos(b) * sr, u); hy = mix(rgy, Math.cos(it.sphP) * SPHERE, u); hz = mix(rgz, Math.sin(b) * sr, u);
        const ringRy = Math.atan2(Math.sin(-a + Math.PI / 2), Math.cos(-a + Math.PI / 2));
        const sphRy = Math.atan2(Math.sin(-b + Math.PI / 2), Math.cos(-b + Math.PI / 2));
        hry = u >= 1 ? sphRy : mix(ringRy, sphRy, u); hrz = 0;
      }
      // os ângulos crescem sem parar; mantém a rotação no intervalo curto
      hry = Math.atan2(Math.sin(hry), Math.cos(hry));

      const c = Math.min(1, Math.max(0, chaos * 1.7 - it.delay * 0.7));
      const tx = hx + (it.cx - hx) * c;
      const ty = hy + (it.cy - hy) * c;
      const tz = hz + (it.cz - hz) * c + Math.sin(time * 0.9 + it.phase) * 0.07;

      it.vx += ((tx - it.x) * K - it.vx * DAMP) * dt;
      it.vy += ((ty - it.y) * K - it.vy * DAMP) * dt;
      it.vz += ((tz - it.z) * K - it.vz * DAMP) * dt;

      if (hasPointer) {
        const dx = it.x - px, dy = it.y - py;
        const dist = Math.sqrt(dx * dx + dy * dy) || 0.001;
        if (dist < RADIUS) {
          const push = (1 - dist / RADIUS) ** 2 * 150 * pointer.power * dt;
          it.vx += (dx / dist) * push;
          it.vy += (dy / dist) * push;
          it.vz += push * 0.75;
          it.vrz += (it.delay - 0.5) * push * 2.2;
          it.vrx += (it.phase - 3.14) * push * 0.35;
        }
      }
      it.x += it.vx * dt; it.y += it.vy * dt; it.z += it.vz * dt;

      // rotação: pelo caminho mais curto até o alvo
      const tRy = mix(hry, it.cry, c);
      let dry = tRy - it.ry;
      dry = Math.atan2(Math.sin(dry), Math.cos(dry));
      it.vrx += ((it.crx * c - it.rx) * KR - it.vrx * DR) * dt;
      it.vry += (dry * KR - it.vry * DR) * dt;
      it.vrz += ((mix(hrz, it.crz, c) - it.rz) * KR - it.vrz * DR) * dt;
      it.rx += it.vrx * dt; it.ry += it.vry * dt; it.rz += it.vrz * dt;

      it.s += (mix(1, BUBBLE_SCALE, wLogo) - it.s) * Math.min(1, dt * 5);

      const ox = it.x - hx, oy = it.y - hy, oz = it.z - hz;
      const off = Math.min(1, Math.max(0, Math.sqrt(ox * ox + oy * oy + oz * oz) - 0.35) / 1.6);
      it.heat += (off - it.heat) * Math.min(1, dt * 7);

      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(it.rx, it.ry, it.rz);
      dummy.scale.setScalar(it.s);
      dummy.updateMatrix();
      it.mesh.setMatrixAt(it.index, dummy.matrix);
      color.copy(it.base);
      it.mesh.setColorAt(it.index, color.lerp(CORAL, it.heat * (1 - state.bg * 0.55)));
    }
    for (const m of meshes) {
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor.needsUpdate = true;
    }
    renderer.render(scene, camera);
  };

  // Os shaders compilam em paralelo; a simulação começa quando estiverem prontos
  let disposed = false;
  const ready = renderer.compileAsync(scene, camera).catch(() => {}).then(() => {
    if (!disposed) gsap.ticker.add(step);
  });

  return {
    state,
    ready,
    /** Liga e desliga a simulação (desligada quando o 3D está coberto por outras seções). */
    setActive(on) { running = on; },
    destroy() {
      disposed = true;
      gsap.ticker.remove(step);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      meshes.forEach((m) => m.geometry.dispose());
      material.dispose();
      renderer.dispose();
    },
  };
}
