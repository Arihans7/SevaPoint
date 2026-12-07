// Home hero, 3D version: application forms fan out on the counter and the top one gets the centre's stamp.
// Port of webpage/hero3d.js, with three.js from npm (its own lazy chunk) and a small built-in timeline instead of GSAP.
// Loaded only when canUse3D(readDevice()) is true (see HeroArt.jsx).
import {
  BoxGeometry, CanvasTexture, CylinderGeometry, DirectionalLight, DoubleSide, Group, HemisphereLight, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, Scene,
  ShadowMaterial, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';

const clamp01 = (t) => Math.min(1, Math.max(0, t));
const ease = {
  out3: (t) => 1 - (1 - t) ** 4,
  inOut2: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - ((-2 * t + 2) ** 3) / 2),
  in2: (t) => t ** 3,
  out2: (t) => 1 - (1 - t) ** 3,
};
const lerp = (a, b, t) => a + (b - a) * t;

/** Colours from tokens.css, so the scene follows the palette. */
function palette() {
  const css = getComputedStyle(document.documentElement);
  const get = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  return { brand: get('--brand', '#1f658d'), brandDark: get('--brand-dark', '#174e6d'), ink: get('--ink', '#233044'), muted: get('--muted', '#64748b'), line: get('--line', '#dce3ec'), soft: get('--brand-soft-2', '#d6e4f5') };
}

function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

function drawForm(title, variant, colors, city, rand, small) {
  const W = small ? 768 : 1024; const H = Math.round(W * 1.414); const k = W / 1024;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.scale(k, k);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 1448);
  for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(35,48,68,${rand() * 0.035})`; g.fillRect(rand() * 1024, rand() * 1448, 2, 2); }
  g.fillStyle = colors.brand; g.fillRect(72, 70, 880, 8);
  g.fillStyle = colors.muted; g.font = '500 30px "IBM Plex Sans", sans-serif'; g.fillText('Application form', 72, 140);
  g.fillStyle = colors.ink; g.font = '800 58px "Schibsted Grotesk", sans-serif';
  let line = ''; let y = 214;
  for (const word of title.split(' ')) { const t = line ? `${line} ${word}` : word; if (g.measureText(t).width > 640 && line) { g.fillText(line, 72, y); line = word; y += 66; } else line = t; }
  g.fillText(line, 72, y);
  g.setLineDash([12, 9]); g.strokeStyle = colors.soft; g.lineWidth = 3; g.strokeRect(772, 112, 180, 222); g.setLineDash([]);
  g.fillStyle = colors.muted; g.font = '500 26px "IBM Plex Sans", sans-serif'; g.textAlign = 'center'; g.fillText('Photo', 862, 232); g.textAlign = 'left';
  const labels = ['Full name of applicant', "Father's or husband's name", 'Date of birth', 'Address', 'Taluka and district', 'Mobile number', 'Purpose of application'];
  let fy = 420;
  labels.forEach((label, i) => {
    g.fillStyle = colors.muted; g.font = '500 25px "IBM Plex Sans", sans-serif'; g.fillText(label, 72, fy);
    g.strokeStyle = colors.line; g.lineWidth = 2; g.beginPath(); g.moveTo(72, fy + 52); g.lineTo(952, fy + 52); g.stroke();
    if ((i + variant) % 6 !== 5) {
      g.fillStyle = colors.brandDark;
      let x = 80; const end = 220 + rand() * 520;
      while (x < end) { const w = 30 + rand() * 90; roundRect(g, x, fy + 20, Math.min(w, end - x), 16, 8); g.fill(); x += w + 14; }
    }
    fy += 104;
  });
  g.font = '500 25px "IBM Plex Sans", sans-serif';
  ['Documents attached', 'Fee paid', 'Information is true'].forEach((t, i) => {
    const x = 72 + i * 300; const yy = fy + 18;
    g.strokeStyle = colors.soft; g.lineWidth = 3; g.strokeRect(x, yy - 26, 32, 32);
    if (i !== 1 || variant % 2) { g.strokeStyle = colors.brand; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 6, yy - 10); g.lineTo(x + 14, yy - 2); g.lineTo(x + 28, yy - 20); g.stroke(); }
    g.fillStyle = colors.muted; g.fillText(t, x + 46, yy);
  });
  const sy = 1448 - 150;
  g.strokeStyle = colors.brandDark; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(90, sy - 30);
  g.bezierCurveTo(130, sy - 90, 160, sy + 10, 200, sy - 40); g.bezierCurveTo(230, sy - 80, 250, sy - 10, 290, sy - 35); g.bezierCurveTo(320, sy - 50, 340, sy - 20, 380, sy - 30); g.stroke();
  g.strokeStyle = colors.line; g.lineWidth = 2; g.beginPath(); g.moveTo(72, sy); g.lineTo(440, sy); g.stroke();
  g.fillStyle = colors.muted; g.font = '500 24px "IBM Plex Sans", sans-serif'; g.fillText('Signature of applicant', 72, sy + 40);
  g.font = '500 22px "IBM Plex Sans", sans-serif'; g.fillText(`Prepared at SevaPoint Digital Service Centre, ${city}`, 72, 1448 - 50);
  return c;
}

function drawStamp(colors, city, rand) {
  const S = 512; const c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d');
  g.translate(S / 2, S / 2); g.rotate(-0.12);
  g.strokeStyle = colors.brand; g.fillStyle = colors.brand;
  g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 232, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 150, 0, Math.PI * 2); g.stroke();
  const text = `SEVAPOINT • ${city.toUpperCase()} • SERVICE CENTRE • `;
  g.font = '800 40px "Schibsted Grotesk", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const r = 190; const total = [...text].reduce((s, ch) => s + g.measureText(ch).width + 3, 0); const scale = (Math.PI * 2 * r) / total;
  let a = -Math.PI / 2;
  for (const ch of text) { const w = (g.measureText(ch).width + 3) * scale; a += w / 2 / r; g.save(); g.rotate(a + Math.PI / 2); g.fillText(ch, 0, -r); g.restore(); a += w / 2 / r; }
  g.font = '800 58px "Schibsted Grotesk", sans-serif'; g.fillText('CHECKED', 0, -14);
  const day = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  g.font = '700 30px "IBM Plex Sans", sans-serif'; g.fillText(day, 0, 46);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.25 + rand() * 0.6})`; g.beginPath(); g.arc(rand() * S, rand() * S, rand() * 3.2, 0, Math.PI * 2); g.fill(); }
  return c;
}

/**
 * Mounts the 3D counter scene inside `container` (above the CSS paper stack) and returns a cleanup
 * that stops rendering and frees the renderer, geometries, materials and textures.
 * Rendering pauses while the hero is off screen or the tab is hidden.
 */
export function mountStampScene(container, { city = 'Amravati' } = {}) {
  let disposed = false;
  let teardown = () => {};

  (async () => {
    if (document.fonts?.ready) await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
    if (disposed) return;
    teardown = build(container, city);
    if (disposed) teardown();
  })().catch((error) => {
    console.warn('3D hero unavailable, showing the flat version.', error);
    teardown();
  });

  return () => { disposed = true; teardown(); };
}

function build(container, city) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = container.clientWidth < 700;
  const colors = palette();
  let seed = 7;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const disposables = [];
  const keep = (thing) => { disposables.push(thing); return thing; };

  const renderer = new WebGLRenderer({ antialias: !small, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = NeutralToneMapping;
  container.prepend(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 60);
  const lookAt = new Vector3(0.2, 0, -0.05);

  scene.add(new HemisphereLight(0xffffff, colors.soft, 1.7));
  const sun = new DirectionalLight(0xffffff, 2.4);
  sun.position.set(-3.2, 7, 3.5); sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 });
  scene.add(sun);

  const ground = new Mesh(keep(new PlaneGeometry(40, 40)), keep(new ShadowMaterial({ color: colors.brandDark, opacity: 0.2 })));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const desk = new Group(); scene.add(desk);
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const titles = ['Scholarship application', 'PAN Card application', 'Caste Certificate application', 'Income Certificate application'];
  const fan = [{ x: -1.05, z: 0.25, r: 0.34 }, { x: -0.38, z: -0.05, r: 0.15 }, { x: 0.3, z: 0.1, r: -0.05 }, { x: 0.95, z: 0.3, r: -0.2 }];
  const sheetGeometry = keep(new PlaneGeometry(2.1, 2.97));
  const sheets = titles.map((title, i) => {
    const tex = keep(new CanvasTexture(drawForm(title, i, colors, city, rand, small)));
    tex.colorSpace = SRGBColorSpace; tex.anisotropy = aniso;
    const mesh = new Mesh(sheetGeometry, keep(new MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0, side: DoubleSide })));
    mesh.rotation.x = -Math.PI / 2; mesh.castShadow = true; mesh.receiveShadow = true;
    const sheet = new Group(); sheet.add(mesh);
    sheet.position.set(fan[i].x, 0.004 + i * 0.012, fan[i].z); sheet.rotation.y = fan[i].r;
    desk.add(sheet);
    return sheet;
  });
  const top = sheets[sheets.length - 1];

  const stampTex = keep(new CanvasTexture(drawStamp(colors, city, rand))); stampTex.colorSpace = SRGBColorSpace; stampTex.anisotropy = aniso;
  const imprintMat = keep(new MeshBasicMaterial({ map: stampTex, transparent: true, opacity: 0, depthWrite: false }));
  const imprint = new Mesh(keep(new PlaneGeometry(0.92, 0.92)), imprintMat);
  imprint.rotation.x = -Math.PI / 2; imprint.position.set(0.42, 0.003, 0.88);
  top.add(imprint);

  const tool = new Group();
  const wood = keep(new MeshStandardMaterial({ color: 0xb4875a, roughness: 0.55 }));
  const body = new Mesh(keep(new BoxGeometry(0.98, 0.2, 0.98)), keep(new MeshStandardMaterial({ color: colors.brandDark, roughness: 0.45 }))); body.position.y = 0.14;
  const pad = new Mesh(keep(new BoxGeometry(0.94, 0.04, 0.94)), keep(new MeshStandardMaterial({ color: colors.brand, roughness: 0.8 }))); pad.position.y = 0.02;
  const neck = new Mesh(keep(new CylinderGeometry(0.11, 0.17, 0.42, 32)), wood); neck.position.y = 0.45;
  const knob = new Mesh(keep(new SphereGeometry(0.21, 32, 16)), wood); knob.position.y = 0.76; knob.scale.y = 0.85;
  [body, pad, neck, knob].forEach(m => { m.castShadow = true; tool.add(m); });
  desk.add(tool);

  desk.updateMatrixWorld(true);
  const target = imprint.getWorldPosition(new Vector3());
  const rest = new Vector3(1.55, 0, -2.05);
  tool.rotation.y = top.rotation.y;

  const basePos = new Vector3();
  const render = () => renderer.render(scene, camera);
  const resize = () => {
    const w = container.clientWidth; const h = container.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const dist = Math.max(1, 1.45 / camera.aspect) * (camera.aspect < 0.9 ? 1.05 : 1);
    basePos.set(0.2 * dist, 5.4 * dist, 3.9 * dist);
    camera.updateProjectionMatrix();
    camera.position.copy(basePos); camera.lookAt(lookAt);
    render();
  };
  const ro = new ResizeObserver(resize); ro.observe(container); resize();

  const finalState = () => {
    sheets.forEach((s, i) => { s.position.set(fan[i].x, 0.004 + i * 0.012, fan[i].z); s.rotation.y = fan[i].r; });
    imprintMat.opacity = 0.9; imprint.scale.set(1, 1, 1);
    tool.position.copy(rest); tool.rotation.set(0, top.rotation.y + 0.35, 0); tool.scale.set(1, 1, 1);
  };

  const cleanupBase = () => {
    ro.disconnect();
    renderer.setAnimationLoop(null);
    disposables.forEach(d => d.dispose());
    renderer.dispose();
    renderer.domElement.remove();
    container.classList.remove('is-3d');
  };

  if (reduced) {
    finalState(); render();
    container.classList.add('is-3d');
    return cleanupBase;
  }

  // One orchestrated moment: the forms land, the stamp comes down, lifts and is set aside.
  const toolStart = new Vector3(target.x + 1.6, 2.6, target.z - 1.4);
  const sheetStart = sheets.map((s, i) => ({ x: 0.15 + i * 0.03, y: s.position.y + 0.6, z: 0.55 - i * 0.02, r: 0.04 * i }));
  const segments = [];
  const seg = (start, dur, easing, apply) => segments.push({ start, dur, easing, apply });
  sheets.forEach((s, i) => seg(0.25 + i * 0.09, 1.0, ease.out3, (p) => {
    const from = sheetStart[i];
    s.position.set(lerp(from.x, fan[i].x, p), lerp(from.y, 0.004 + i * 0.012, p), lerp(from.z, fan[i].z, p));
    s.rotation.y = lerp(from.r, fan[i].r, p);
  }));
  seg(1.25, 0.7, ease.inOut2, p => tool.position.set(lerp(toolStart.x, target.x, p), lerp(toolStart.y, 0.75, p), lerp(toolStart.z, target.z, p)));
  seg(1.95, 0.18, ease.in2, p => { tool.position.y = lerp(0.75, 0, p); });
  seg(2.09, 0.16, t => t, p => { tool.scale.y = 1 - 0.07 * Math.sin(p * Math.PI); });
  seg(2.13, 0.25, ease.out2, p => { imprintMat.opacity = 0.9; const k = lerp(1.06, 1, p); imprint.scale.set(k, k, 1); });
  seg(2.37, 0.45, ease.out2, p => { tool.position.y = lerp(0, 0.85, p); });
  seg(2.82, 0.7, ease.inOut2, p => { tool.position.x = lerp(target.x, rest.x, p); tool.position.z = lerp(target.z, rest.z, p); tool.rotation.y = lerp(top.rotation.y, top.rotation.y + 0.35, p); });
  seg(3.42, 0.35, ease.in2, p => { tool.position.y = lerp(0.85, 0, p); });
  const timelineEnd = 3.8;
  sheets.forEach((s, i) => { const f = sheetStart[i]; s.position.set(f.x, f.y, f.z); s.rotation.y = f.r; });
  tool.position.copy(toolStart);

  const hero = container.closest('section') || container;
  const pointer = { x: 0, y: 0 }; const eased = { x: 0, y: 0 };
  const onPointer = (e) => { pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = e.clientY / innerHeight * 2 - 1; };
  addEventListener('pointermove', onPointer, { passive: true });

  let elapsed = 0; let last = performance.now();
  const loop = () => {
    const now = performance.now();
    elapsed += Math.min(0.1, (now - last) / 1000); last = now;
    if (elapsed <= timelineEnd + 0.1) segments.forEach(({ start, dur, easing, apply }) => { if (elapsed >= start) apply(easing(clamp01((elapsed - start) / dur))); });
    eased.x += (pointer.x - eased.x) * 0.05; eased.y += (pointer.y - eased.y) * 0.05;
    camera.position.set(basePos.x + eased.x * 0.55 + Math.sin(elapsed * 0.35) * 0.06, basePos.y - eased.y * 0.35, basePos.z + Math.cos(elapsed * 0.3) * 0.05);
    camera.lookAt(lookAt);
    const rect = hero.getBoundingClientRect();
    const scroll = clamp01(-rect.top / Math.max(1, rect.height));
    desk.rotation.y = scroll * 0.22; desk.position.z = scroll * 0.5;
    render();
  };

  let onScreen = true; let running = false;
  const update = () => {
    const should = onScreen && document.visibilityState === 'visible';
    if (should && !running) { last = performance.now(); renderer.setAnimationLoop(loop); running = true; }
    if (!should && running) { renderer.setAnimationLoop(null); running = false; }
  };
  const io = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; update(); });
  io.observe(container);
  document.addEventListener('visibilitychange', update);
  update();
  container.classList.add('is-3d');

  return () => {
    io.disconnect();
    document.removeEventListener('visibilitychange', update);
    removeEventListener('pointermove', onPointer);
    cleanupBase();
  };
}
