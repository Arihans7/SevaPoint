// SevaPoint design preview: Three.js hero. Application forms fan out on the counter and the top one gets the centre's stamp.
// Loads three.js as an ES module from the CDN. If WebGL or the module is unavailable, the CSS paper stack stays.
{
  const host = document.getElementById('hero-art');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasWebGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();

  // ---------- canvas textures ----------
  let seed = 7;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  function drawForm(title, variant) {
    const W = 1024, H = 1448;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    // paper grain
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(40,30,90,${rand() * 0.035})`; g.fillRect(rand() * W, rand() * H, 2, 2); }
    g.fillStyle = '#4a33b0'; g.fillRect(72, 70, 880, 8);
    g.fillStyle = '#6b6880'; g.font = '500 30px "IBM Plex Sans", sans-serif'; g.fillText('Application form', 72, 140);
    g.fillStyle = '#16152a'; g.font = '800 58px "Schibsted Grotesk", sans-serif';
    const words = title.split(' '); let line = '', y = 214;
    for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > 640 && line) { g.fillText(line, 72, y); line = w; y += 66; } else line = t; }
    g.fillText(line, 72, y);
    // photo box
    g.setLineDash([12, 9]); g.strokeStyle = '#b9b4d6'; g.lineWidth = 3; g.strokeRect(772, 112, 180, 222); g.setLineDash([]);
    g.fillStyle = '#a7a3c2'; g.font = '500 26px "IBM Plex Sans", sans-serif'; g.textAlign = 'center'; g.fillText('Photo', 862, 232); g.textAlign = 'left';
    // fields with "written" values
    const labels = ['Full name of applicant', "Father's or husband's name", 'Date of birth', 'Address', 'Taluka and district', 'Mobile number', 'Purpose of application'];
    let fy = 420;
    labels.forEach((label, i) => {
      g.fillStyle = '#6b6880'; g.font = '500 25px "IBM Plex Sans", sans-serif'; g.fillText(label, 72, fy);
      g.strokeStyle = '#dcd9ea'; g.lineWidth = 2; g.beginPath(); g.moveTo(72, fy + 52); g.lineTo(952, fy + 52); g.stroke();
      if ((i + variant) % 6 !== 5) {
        g.fillStyle = '#2b2a5a';
        let x = 80; const end = 220 + rand() * 520;
        while (x < end) { const w = 30 + rand() * 90; roundRect(g, x, fy + 20, Math.min(w, end - x), 16, 8); g.fill(); x += w + 14; }
      }
      fy += 104;
    });
    // checkboxes
    g.font = '500 25px "IBM Plex Sans", sans-serif';
    ['Documents attached', 'Fee paid', 'Information is true'].forEach((t, i) => {
      const x = 72 + i * 300, yy = fy + 18;
      g.strokeStyle = '#8f88c4'; g.lineWidth = 3; g.strokeRect(x, yy - 26, 32, 32);
      if (i !== 1 || variant % 2) { g.strokeStyle = '#4a33b0'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 6, yy - 10); g.lineTo(x + 14, yy - 2); g.lineTo(x + 28, yy - 20); g.stroke(); }
      g.fillStyle = '#4a4866'; g.fillText(t, x + 46, yy);
    });
    // signature
    const sy = H - 150;
    g.strokeStyle = '#2b2a5a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(90, sy - 30);
    g.bezierCurveTo(130, sy - 90, 160, sy + 10, 200, sy - 40); g.bezierCurveTo(230, sy - 80, 250, sy - 10, 290, sy - 35); g.bezierCurveTo(320, sy - 50, 340, sy - 20, 380, sy - 30); g.stroke();
    g.strokeStyle = '#dcd9ea'; g.lineWidth = 2; g.beginPath(); g.moveTo(72, sy); g.lineTo(440, sy); g.stroke();
    g.fillStyle = '#6b6880'; g.font = '500 24px "IBM Plex Sans", sans-serif'; g.fillText('Signature of applicant', 72, sy + 40);
    g.fillStyle = '#a7a3c2'; g.font = '500 22px "IBM Plex Sans", sans-serif'; g.fillText('Prepared at SevaPoint Digital Service Centre, Amravati', 72, H - 50);
    return c;
  }

  function drawStamp() {
    const S = 512, c = document.createElement('canvas'); c.width = S; c.height = S;
    const g = c.getContext('2d'); const ink = '#4a33b0';
    g.translate(S / 2, S / 2); g.rotate(-0.12);
    g.strokeStyle = ink; g.fillStyle = ink;
    g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 232, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 150, 0, Math.PI * 2); g.stroke();
    // text round the ring
    const text = 'SEVAPOINT • AMRAVATI • SERVICE CENTRE • ';
    g.font = '800 40px "Schibsted Grotesk", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const r = 190; const total = [...text].reduce((s, ch) => s + g.measureText(ch).width + 3, 0); const scale = (Math.PI * 2 * r) / total;
    let a = -Math.PI / 2;
    for (const ch of text) { const w = (g.measureText(ch).width + 3) * scale; a += w / 2 / r; g.save(); g.rotate(a + Math.PI / 2); g.fillText(ch, 0, -r); g.restore(); a += w / 2 / r; }
    g.font = '800 58px "Schibsted Grotesk", sans-serif'; g.fillText('CHECKED', 0, -14);
    const d = new Date(); const day = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
    g.font = '700 30px "IBM Plex Sans", sans-serif'; g.fillText(day, 0, 46);
    // uneven ink
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.25 + rand() * 0.6})`; g.beginPath(); g.arc(rand() * S, rand() * S, rand() * 3.2, 0, Math.PI * 2); g.fill(); }
    return c;
  }

  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  // ---------- scene ----------
  async function start() {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.module.js');
    if (document.fonts?.ready) await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.NeutralToneMapping;
    host.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    const lookAt = new THREE.Vector3(0.2, 0, -0.05);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc6f4, 1.7));
    const sun = new THREE.DirectionalLight(0xffffff, 2.4);
    sun.position.set(-3.2, 7, 3.5); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0004;
    Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 });
    scene.add(sun);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: 0x2a1d78, opacity: 0.2 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    const desk = new THREE.Group(); scene.add(desk);
    const aniso = renderer.capabilities.getMaxAnisotropy();
    const titles = ['Scholarship application', 'PAN Card application', 'Caste Certificate application', 'Income Certificate application'];
    const fan = [
      { x: -1.05, z: 0.25, r: 0.34 },
      { x: -0.38, z: -0.05, r: 0.15 },
      { x: 0.3, z: 0.1, r: -0.05 },
      { x: 0.95, z: 0.3, r: -0.2 },
    ];
    const sheets = titles.map((t, i) => {
      const tex = new THREE.CanvasTexture(drawForm(t, i));
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = aniso;
      const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.97), mat);
      mesh.rotation.x = -Math.PI / 2; mesh.castShadow = true; mesh.receiveShadow = true;
      const sheet = new THREE.Group(); sheet.add(mesh);
      sheet.position.set(fan[i].x, 0.004 + i * 0.012, fan[i].z); sheet.rotation.y = fan[i].r;
      desk.add(sheet);
      return sheet;
    });
    const top = sheets[sheets.length - 1];

    // stamp imprint, on the top form near its lower right
    const stampTex = new THREE.CanvasTexture(drawStamp()); stampTex.colorSpace = THREE.SRGBColorSpace; stampTex.anisotropy = aniso;
    const imprintMat = new THREE.MeshBasicMaterial({ map: stampTex, transparent: true, opacity: 0, depthWrite: false });
    const imprint = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.92), imprintMat);
    imprint.rotation.x = -Math.PI / 2; imprint.position.set(0.42, 0.003, 0.88);
    top.add(imprint);

    // rubber stamp tool
    const tool = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0xb4875a, roughness: 0.55 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.2, 0.98), new THREE.MeshStandardMaterial({ color: 0x2b1f6e, roughness: 0.45 }));
    body.position.y = 0.14;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.04, 0.94), new THREE.MeshStandardMaterial({ color: 0x4a33b0, roughness: 0.8 }));
    pad.position.y = 0.02;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 0.42, 32), wood); neck.position.y = 0.45;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.21, 32, 16), wood); knob.position.y = 0.76; knob.scale.y = 0.85;
    [body, pad, neck, knob].forEach(m => { m.castShadow = true; tool.add(m); });
    desk.add(tool);

    // final positions
    desk.updateMatrixWorld(true);
    const target = imprint.getWorldPosition(new THREE.Vector3());
    const rest = new THREE.Vector3(1.55, 0, -2.05);
    tool.rotation.y = top.rotation.y;

    // size and camera framing
    const basePos = new THREE.Vector3();
    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const dist = Math.max(1, 1.45 / camera.aspect) * (camera.aspect < 0.9 ? 1.05 : 1);
      basePos.set(0.2 * dist, 5.4 * dist, 3.9 * dist);
      camera.updateProjectionMatrix();
      if (reduced) { camera.position.copy(basePos); camera.lookAt(lookAt); renderer.render(scene, camera); }
    };
    const ro = new ResizeObserver(resize); ro.observe(host); resize();
    camera.position.copy(basePos); camera.lookAt(lookAt);

    const finalState = () => {
      imprintMat.opacity = 0.9;
      tool.position.copy(rest); tool.rotation.set(0, top.rotation.y + 0.35, 0);
    };

    if (reduced || !window.gsap) {
      finalState(); renderer.render(scene, camera);
      host.classList.add('is-3d');
      return;
    }

    // --- one orchestrated moment: the forms land, the stamp comes down, lifts and is set aside ---
    sheets.forEach((s, i) => { s.userData.to = { x: s.position.x, z: s.position.z, r: s.rotation.y }; s.position.set(0.15 + i * 0.03, s.position.y + 0.6, 0.55 - i * 0.02); s.rotation.y = 0.04 * i; });
    tool.position.set(target.x + 1.6, 2.6, target.z - 1.4);
    const tl = gsap.timeline({ delay: 0.25 });
    sheets.forEach((s, i) => {
      tl.to(s.position, { x: s.userData.to.x, z: s.userData.to.z, y: 0.004 + i * 0.012, duration: 1.0, ease: 'power3.out' }, i * 0.09)
        .to(s.rotation, { y: s.userData.to.r, duration: 1.0, ease: 'power3.out' }, i * 0.09);
    });
    tl.to(tool.position, { x: target.x, z: target.z, y: 0.75, duration: 0.7, ease: 'power2.inOut' }, 1.0)
      .to(tool.position, { y: 0.0, duration: 0.18, ease: 'power2.in' })
      .to(tool.scale, { y: 0.93, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.out' }, '<0.14')
      .set(imprintMat, { opacity: 0.9 }, '<0.04')
      .fromTo(imprint.scale, { x: 1.06, y: 1.06 }, { x: 1, y: 1, duration: 0.25, ease: 'power2.out' }, '<')
      .to(tool.position, { y: 0.85, duration: 0.45, ease: 'power2.out' }, '+=0.12')
      .to(tool.position, { x: rest.x, z: rest.z, duration: 0.7, ease: 'power2.inOut' })
      .to(tool.rotation, { y: top.rotation.y + 0.35, duration: 0.7, ease: 'power2.inOut' }, '<')
      .to(tool.position, { y: 0, duration: 0.35, ease: 'power2.in' }, '-=0.1');

    // scroll: the desk turns a little as the hero leaves
    const scroll = { p: 0 };
    if (window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      gsap.to(scroll, { p: 1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.5 } });
    }

    // pointer: the camera leans toward the pointer
    const pointer = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
    addEventListener('pointermove', e => { pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

    const timer = new THREE.Timer(); timer.connect(document);
    const loop = () => {
      timer.update();
      const t = timer.getElapsed();
      eased.x += (pointer.x - eased.x) * 0.05; eased.y += (pointer.y - eased.y) * 0.05;
      camera.position.set(basePos.x + eased.x * 0.55 + Math.sin(t * 0.35) * 0.06, basePos.y - eased.y * 0.35, basePos.z + Math.cos(t * 0.3) * 0.05);
      camera.lookAt(lookAt);
      desk.rotation.y = scroll.p * 0.22;
      desk.position.z = scroll.p * 0.5;
      renderer.render(scene, camera);
    };

    // only render while the hero is on screen
    let running = false;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) { renderer.setAnimationLoop(loop); running = true; }
      else if (!entry.isIntersecting && running) { renderer.setAnimationLoop(null); running = false; }
    });
    io.observe(host);
    loop();
    host.classList.add('is-3d');
  }

  if (host && hasWebGL) start().catch(err => console.warn('3D hero unavailable, showing the flat version.', err));
}
