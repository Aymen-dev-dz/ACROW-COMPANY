import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/**
 * ACROW DZ — Catalog-Faithful WebGL 3D Engineering Showroom (#produits)
 * Every single one of the 20 ACROW systems matches its real catalog cover hardware,
 * colors, structural geometry, and site context.
 */
(function initAcrow3D() {
  const mount = document.getElementById('acrow3dCanvasWrap');
  if (!mount) return;

  const statusBadge = document.getElementById('acrow3dModelName');
  const partLabel = document.getElementById('acrow3dPartBadge');
  const btnAuto = document.getElementById('acrow3dAutoBtn');
  const btnExplode = document.getElementById('acrow3dExplodeBtn');
  const btnWire = document.getElementById('acrow3dWireBtn');
  const btnReset = document.getElementById('acrow3dResetBtn');
  const btnExpand = document.getElementById('acrow3dExpandBtn');
  const btnVariant = document.getElementById('acrow3dVariantBtn');
  const stageBox = document.getElementById('acrow3dStage');

  let renderer, scene, camera, controls, modelRoot;
  let autoRotate = true;
  let wireframeMode = false;
  let variFormMode = 'circular'; // 'circular' (tank) | 'wall' (L-corner)
  let targetExplode = 0;
  let currentExplode = 0;
  let currentCatalogId = 1;
  let currentCatalogTitle = 'ACROW General Product Range';
  let isVisible = true;

  // ==============================================================
  // PROCEDURAL REALISTIC TEXTURES
  // ==============================================================
  function makeCanvasTex(size, drawFn, repeatX = 1, repeatY = 1) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    drawFn(ctx, size);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const plyTex = makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#4a2e1f';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(20,10,5,0.16)' : 'rgba(130,88,58,0.10)';
      ctx.fillRect(Math.random() * s, Math.random() * s, Math.random() * 48 + 8, 2);
    }
    ctx.save();
    ctx.translate(s / 2, s / 2);
    ctx.rotate(-0.35);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('ACROW', -42, 6);
    ctx.restore();
  });

  const timberTex = makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(180, 120, 4, 0.16)' : 'rgba(253, 224, 71, 0.14)';
      ctx.fillRect(0, Math.random() * s, s, Math.random() * 3 + 1);
    }
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('ACROW P20', 48, 138);
  });

  const galvTex = makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i++) {
      const shade = 175 + Math.floor(Math.random() * 55);
      ctx.fillStyle = `rgba(${shade}, ${shade + 5}, ${shade + 12}, 0.45)`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * s, Math.random() * s);
      ctx.lineTo(Math.random() * s, Math.random() * s);
      ctx.lineTo(Math.random() * s, Math.random() * s);
      ctx.fill();
    }
  }, 2, 2);

  const concreteTex = makeCanvasTex(512, (ctx, s) => {
    ctx.fillStyle = '#c4cad2';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 2400; i++) {
      const v = 165 + Math.floor(Math.random() * 48);
      ctx.fillStyle = `rgba(${v}, ${v + 2}, ${v + 5}, 0.22)`;
      ctx.fillRect(Math.random() * s, Math.random() * s, Math.random() * 5 + 1, Math.random() * 5 + 1);
    }
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, s, s);
  }, 3, 3);

  const blueprintTex = makeCanvasTex(1024, (ctx, s) => {
    ctx.clearRect(0, 0, s, s);
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.24)';
    ctx.lineWidth = 1.5;
    // Grid lines
    const step = 128;
    for (let i = step; i < s; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 40);
      ctx.lineTo(i, s - 40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(40, i);
      ctx.lineTo(s - 40, i);
      ctx.stroke();
    }
    // Axis circles A, B, C and 1, 2, 3
    const letters = ['A', 'B', 'C', 'D'];
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    letters.forEach((ch, idx) => {
      const x = 256 + idx * 170;
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, s - 56, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(30, 41, 59, 0.65)';
      ctx.fillText(ch, x, s - 55);
    });
    // Dimension lines
    ctx.font = '600 18px monospace';
    ctx.fillStyle = 'rgba(30, 41, 59, 0.55)';
    ctx.fillText('5600', 340, s - 96);
    ctx.fillText('6000', 510, s - 96);
    ctx.fillText('3600', 680, s - 96);
  });

  const mats = {
    red: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.42, roughness: 0.34 }),
    cobalt: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.45, roughness: 0.34 }),
    navy: new THREE.MeshStandardMaterial({ color: 0x1b154a, metalness: 0.50, roughness: 0.34 }),
    yellowAlu: new THREE.MeshStandardMaterial({ color: 0xf5c400, metalness: 0.38, roughness: 0.32 }),
    galv: new THREE.MeshStandardMaterial({ map: galvTex, color: 0xdbe4ee, metalness: 0.85, roughness: 0.28 }),
    alu: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.84, roughness: 0.24 }),
    ply: new THREE.MeshStandardMaterial({ map: plyTex, roughness: 0.68, metalness: 0.05 }),
    timber: new THREE.MeshStandardMaterial({ map: timberTex, roughness: 0.55, metalness: 0.04 }),
    rebar: new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.72, roughness: 0.52 }),
    concrete: new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.88, metalness: 0.04 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.68, roughness: 0.36 }),
    orangeMesh: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6, metalness: 0.1, wireframe: true })
  };

  function tagExplode(obj, x = 0, y = 0, z = 0) {
    obj.userData.basePos = obj.position.clone();
    obj.userData.explodeOffset = new THREE.Vector3(x, y, z);
    return obj;
  }

  function box(w, h, d, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  function cyl(rt, rb, h, mat, seg = 18) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  function buildStrutBetween(p1, p2, radius, mat) {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const mesh = cyl(radius, radius, len, mat);
    mesh.position.copy(p1).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return mesh;
  }

  function buildProp(height = 2.6, outerMat = mats.galv, innerMat = mats.galv, hasTripod = false, forkhead = false, headMat = mats.red) {
    const g = new THREE.Group();
    const base = box(0.16, 0.016, 0.16, outerMat);
    base.position.y = 0.008;
    g.add(base);

    const outerH = height * 0.56;
    const outer = cyl(0.032, 0.032, outerH, outerMat);
    outer.position.y = outerH / 2 + 0.016;
    g.add(outer);

    const sleeve = cyl(0.044, 0.044, 0.18, mats.galv);
    sleeve.position.y = outerH + 0.02;
    g.add(sleeve);

    const collar = cyl(0.056, 0.056, 0.04, mats.dark);
    collar.position.y = outerH + 0.01;
    g.add(collar);

    const h1 = cyl(0.008, 0.008, 0.16, mats.galv);
    h1.rotation.z = Math.PI / 2;
    h1.position.set(0.08, outerH + 0.01, 0);
    g.add(h1);

    const pin = box(0.12, 0.012, 0.012, mats.galv);
    pin.position.set(0, outerH + 0.08, 0);
    g.add(pin);

    const innerH = height * 0.46;
    const inner = cyl(0.024, 0.024, innerH, innerMat);
    inner.position.y = outerH + innerH / 2 - 0.04;
    g.add(inner);

    for (let py = outerH + 0.14; py < height - 0.12; py += 0.12) {
      const hole = cyl(0.006, 0.006, 0.052, mats.dark, 8);
      hole.rotation.z = Math.PI / 2;
      hole.position.y = py;
      g.add(hole);
    }

    const topPlate = box(0.16, 0.016, 0.16, outerMat);
    topPlate.position.y = height;
    g.add(topPlate);

    if (forkhead) {
      [[-0.06, -0.06], [0.06, -0.06], [-0.06, 0.06], [0.06, 0.06]].forEach(([fx, fz]) => {
        const prong = box(0.02, 0.09, 0.02, headMat);
        prong.position.set(fx, height + 0.05, fz);
        g.add(prong);
      });
    }

    if (hasTripod) {
      const collarTripod = cyl(0.048, 0.048, 0.08, mats.galv);
      collarTripod.position.y = 0.56;
      g.add(collarTripod);
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 + 0.4;
        const leg = cyl(0.016, 0.016, 0.68, mats.galv);
        leg.position.set(Math.cos(a) * 0.22, 0.28, Math.sin(a) * 0.22);
        leg.rotation.z = Math.cos(a) * 0.55;
        leg.rotation.x = -Math.sin(a) * 0.55;
        g.add(leg);
      }
    }
    return g;
  }

  function buildH20(length = 2.6) {
    const g = new THREE.Group();
    const web = box(length, 0.136, 0.028, mats.timber);
    const topF = box(length, 0.034, 0.082, mats.timber);
    topF.position.y = 0.084;
    const botF = box(length, 0.034, 0.082, mats.timber);
    botF.position.y = -0.084;
    [-length / 2 + 0.02, length / 2 - 0.02].forEach((ex) => {
      const cap = box(0.04, 0.205, 0.085, mats.dark);
      cap.position.x = ex;
      g.add(cap);
    });
    g.add(web, topF, botF);
    return g;
  }

  function buildPanel(w = 1.2, h = 2.4, frameMat = mats.red, faceMat = mats.ply, ribCount = 5) {
    const g = new THREE.Group();
    const depth = 0.10;
    const th = 0.048;

    const left = box(th, h, depth, frameMat);
    left.position.x = -w / 2 + th / 2;
    const right = box(th, h, depth, frameMat);
    right.position.x = w / 2 - th / 2;
    const top = box(w, th, depth, frameMat);
    top.position.y = h / 2 - th / 2;
    const bot = box(w, th, depth, frameMat);
    bot.position.y = -h / 2 + th / 2;
    g.add(left, right, top, bot);

    for (let i = 1; i < ribCount; i++) {
      const ry = -h / 2 + (i * h) / ribCount;
      const rib = box(w - th * 2, 0.034, depth * 0.85, frameMat);
      rib.position.y = ry;
      g.add(rib);
    }

    const face = box(w - 0.02, h - 0.02, 0.022, faceMat);
    face.position.z = depth / 2 - 0.011;
    g.add(face);
    return g;
  }

  function buildRebarCage(w = 0.5, d = 0.5, h = 3.2, count = 8) {
    const g = new THREE.Group();
    for (let i = 0; i < count; i++) {
      const a = (i * Math.PI * 2) / count;
      const bar = cyl(0.011, 0.011, h, mats.rebar, 8);
      bar.position.set(Math.cos(a) * (w / 2), h / 2, Math.sin(a) * (d / 2));
      g.add(bar);
    }
    for (let sy = 0.35; sy < h - 0.1; sy += 0.35) {
      const stirrup = new THREE.Mesh(
        new THREE.TorusGeometry(Math.max(w, d) * 0.52, 0.007, 6, count === 12 ? 20 : 4),
        mats.rebar
      );
      stirrup.rotation.x = Math.PI / 2;
      if (count !== 12) stirrup.rotation.z = Math.PI / 4;
      stirrup.position.y = sy;
      g.add(stirrup);
    }
    return g;
  }

  function addConcretePad(root, w = 4.0, d = 3.2) {
    const pad = box(w, 0.14, d, mats.concrete);
    pad.position.y = -0.07;
    root.add(pad);
  }

  // ==============================================================
  // ALL 20 CATALOG-FAITHFUL ASSEMBLIES
  // ==============================================================
  function createAssembly(catalogId) {
    const root = new THREE.Group();

    // 2. ACROW AluDeck (Yellow Perforated Aluminum Beams & Panels + Silver Tripod Props + Center Shoring Bay)
    if (catalogId === 2) {
      addConcretePad(root, 4.2, 3.2);
      const deckGroup = new THREE.Group();
      [[-0.82, -0.58], [0.82, -0.58], [-0.82, 0.58]].forEach(([px, pz]) => {
        const p = buildPanel(1.56, 1.10, mats.yellowAlu, mats.ply, 3);
        p.rotation.x = -Math.PI / 2;
        p.position.set(px, 2.42, pz);
        deckGroup.add(p);
      });
      tagExplode(deckGroup, 0, 0.85, 0);
      root.add(deckGroup);

      const beamGroup = new THREE.Group();
      [-1.12, 0, 1.12].forEach((bz) => {
        const beam = box(3.55, 0.14, 0.08, mats.yellowAlu);
        beam.position.set(0.12, 2.27, bz);
        beamGroup.add(beam);
        for (let hx = -1.45; hx <= 1.65; hx += 0.24) {
          const hole = cyl(0.026, 0.026, 0.086, mats.dark, 10);
          hole.rotation.x = Math.PI / 2;
          hole.position.set(hx, 2.27, bz);
          beamGroup.add(hole);
        }
      });
      tagExplode(beamGroup, 0, 0.42, 0);
      root.add(beamGroup);

      [[-1.5, -1.12, true], [0.1, -1.12, false], [1.7, -1.12, true],
       [-1.5, 1.12, true], [0.1, 1.12, false], [1.7, 1.12, true]].forEach(([px, pz, tri]) => {
        const prop = buildProp(2.16, mats.galv, mats.galv, tri, false);
        prop.position.set(px, 0, pz);
        const dh = box(0.14, 0.14, 0.14, mats.yellowAlu);
        dh.position.y = 2.18;
        prop.add(dh);
        tagExplode(prop, px * 0.18, -0.05, pz * 0.18);
        root.add(prop);
      });

      const bay = new THREE.Group();
      [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]].forEach(([bx, bz]) => {
        const leg = cyl(0.026, 0.026, 2.15, mats.galv);
        leg.position.set(bx, 1.075, bz);
        bay.add(leg);
      });
      [0.45, 1.75].forEach((ly) => {
        const l1 = box(0.9, 0.03, 0.03, mats.galv); l1.position.set(0, ly, 0.45);
        const l2 = box(0.9, 0.03, 0.03, mats.galv); l2.position.set(0, ly, -0.45);
        const l3 = box(0.03, 0.03, 0.9, mats.galv); l3.position.set(-0.45, ly, 0);
        const l4 = box(0.03, 0.03, 0.9, mats.galv); l4.position.set(0.45, ly, 0);
        bay.add(l1, l2, l3, l4);
      });
      const diag = box(1.55, 0.028, 0.028, mats.galv);
      diag.position.set(0, 1.1, 0.45);
      diag.rotation.z = 0.96;
      bay.add(diag);
      tagExplode(bay, 0, -0.25, 0);
      root.add(bay);
      return { root, part: 'Poutres alu jaunes perforées + Tête tombante + Étais trépieds' };
    }

    // 3. ACROW Flex Slab (Double Yellow P20 Beams + Silver Props + Concrete Wall)
    if (catalogId === 3) {
      addConcretePad(root, 4.0, 3.2);
      const wall = box(0.24, 2.55, 2.7, mats.concrete);
      wall.position.set(-1.65, 1.275, 0);
      tagExplode(wall, -0.5, 0, 0);
      root.add(wall);

      const ply = box(3.1, 0.028, 2.45, mats.ply);
      ply.position.set(0.05, 2.54, 0);
      tagExplode(ply, 0, 0.85, 0);
      root.add(ply);

      const sec = new THREE.Group();
      for (let z = -1.0; z <= 1.01; z += 0.50) {
        const b = buildH20(3.1);
        b.position.set(0.05, 2.42, z);
        sec.add(b);
      }
      tagExplode(sec, 0, 0.5, 0);
      root.add(sec);

      const pri = new THREE.Group();
      [-1.05, 0.1, 1.25].forEach((px) => {
        const bp = buildH20(2.55);
        bp.rotation.y = Math.PI / 2;
        bp.position.set(px, 2.21, 0);
        pri.add(bp);
      });
      tagExplode(pri, 0, 0.22, 0);
      root.add(pri);

      [[-1.05, -0.9], [0.1, -0.9], [1.25, -0.9], [-1.05, 0.9], [0.1, 0.9], [1.25, 0.9]].forEach(([px, pz], idx) => {
        const prop = buildProp(2.08, mats.galv, mats.galv, idx === 2 || idx === 3, true);
        prop.position.set(px, 0, pz);
        tagExplode(prop, px * 0.16, 0, pz * 0.16);
        root.add(prop);
      });
      return { root, part: 'Poutrelles ACROW P20 jaunes + Fourches + Étais galvanisés' };
    }

    // 4. ACROW ECO-Form Panel (Exact Stepped L-Corner Red Steel Frames + Silver Corner Clamps)
    if (catalogId === 4) {
      addConcretePad(root, 4.0, 3.4);
      // Right wing (tall 2.4m panels)
      const rightWall = new THREE.Group();
      [-0.5, 0.5, 1.5].forEach((px) => {
        const p = buildPanel(0.96, 2.45, mats.red, mats.ply, 7);
        p.position.set(px, 1.225, -0.55);
        rightWall.add(p);
      });
      tagExplode(rightWall, 0.45, 0, -0.45);
      root.add(rightWall);

      // Left stepped corner wing (2.45m -> 1.65m -> 1.05m like acrow-eco-form-cover.webp)
      const leftWall = new THREE.Group();
      const steps = [[0.0, 2.45], [0.85, 1.65], [1.65, 1.05]];
      steps.forEach(([lz, lh]) => {
        const p = buildPanel(0.82, lh, mats.red, mats.ply, Math.max(3, Math.round(lh * 2.8)));
        p.rotation.y = Math.PI / 2;
        p.position.set(-1.02, lh / 2, lz - 0.1);
        leftWall.add(p);
      });
      // Silver locking corner clamps
      [0.35, 1.2, 2.05].forEach((cy) => {
        const clamp = box(0.14, 0.08, 0.14, mats.galv);
        clamp.position.set(-1.02, cy, -0.55);
        leftWall.add(clamp);
      });
      tagExplode(leftWall, -0.55, 0, 0.35);
      root.add(leftWall);

      return { root, part: 'Angle L étagé rouge ECO-Form + Peau ACROW + Clames argent' };
    }

    // 5. ACROW Big Steel Panel (Cobalt Blue Flared Bridge Pier-Cap Steel Shutters + Top Catwalk + Guardrails!)
    if (catalogId === 5) {
      addConcretePad(root, 4.2, 3.4);
      const pierGroup = new THREE.Group();
      // Flared pier lower & upper flared trapezoidal panels in Cobalt Blue
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.65, 1.35, 4), mats.cobalt);
      lower.rotation.y = Math.PI / 4;
      lower.position.y = 0.675;
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 0.85, 1.35, 4), mats.cobalt);
      upper.rotation.y = Math.PI / 4;
      upper.position.y = 2.025;
      pierGroup.add(lower, upper);

      // Vertical heavy steel soldiers & horizontal rib flanges around pier
      [-0.75, 0, 0.75].forEach((sx) => {
        const rib = box(0.09, 2.65, 0.14, mats.navy);
        rib.position.set(sx, 1.35, 0.82);
        rib.rotation.x = -0.22;
        pierGroup.add(rib);
      });
      tagExplode(pierGroup, 0, 0, 0);
      root.add(pierGroup);

      // Top timber working deck + safety handrails
      const catwalk = new THREE.Group();
      const deck = box(2.6, 0.06, 2.6, mats.timber);
      deck.position.y = 2.72;
      catwalk.add(deck);
      [[-1.25, -1.25], [1.25, -1.25], [-1.25, 1.25], [1.25, 1.25]].forEach(([gx, gz]) => {
        const post = cyl(0.025, 0.025, 0.85, mats.galv);
        post.position.set(gx, 3.15, gz);
        catwalk.add(post);
      });
      [3.15, 3.55].forEach((ry) => {
        const r1 = box(2.5, 0.03, 0.03, mats.galv); r1.position.set(0, ry, 1.25);
        const r2 = box(2.5, 0.03, 0.03, mats.galv); r2.position.set(0, ry, -1.25);
        const r3 = box(0.03, 0.03, 2.5, mats.galv); r3.position.set(1.25, ry, 0);
        const r4 = box(0.03, 0.03, 2.5, mats.galv); r4.position.set(-1.25, ry, 0);
        catwalk.add(r1, r2, r3, r4);
      });
      tagExplode(catwalk, 0, 0.75, 0);
      root.add(catwalk);

      // Inclined raking props supporting flared shutter
      [[-1.3, 0], [1.3, 0], [0, -1.3], [0, 1.3]].forEach(([px, pz]) => {
        const strut = cyl(0.028, 0.028, 2.7, mats.red);
        strut.position.set(px * 0.85, 1.25, pz * 0.85);
        strut.rotation.z = px > 0 ? 0.35 : px < 0 ? -0.35 : 0;
        strut.rotation.x = pz > 0 ? -0.35 : pz < 0 ? 0.35 : 0;
        tagExplode(strut, px * 0.45, 0, pz * 0.45);
        root.add(strut);
      });

      return { root, part: 'Méga-coffrage évasé de pile bleu + Passerelle + Étais lourds' };
    }

    // 6. ACROW Tech-Form System (Twin Tall Red Multi-Ribbed Columns/Piers + Blue Alignment Clamps + Red Props + Rebar!)
    if (catalogId === 6) {
      addConcretePad(root, 4.2, 3.4);
      [-0.95, 0.95].forEach((cx, idx) => {
        const colGroup = new THREE.Group();
        const cage = buildRebarCage(0.45, 0.45, 3.35, 8);
        cage.position.set(cx, 0, 0);
        colGroup.add(cage);

        const pF = buildPanel(0.92, 2.85, mats.red, mats.ply, 11);
        pF.position.set(cx, 1.425, -0.36);
        const pB = buildPanel(0.92, 2.85, mats.red, mats.ply, 11);
        pB.rotation.y = Math.PI;
        pB.position.set(cx, 1.425, 0.36);
        const pL = buildPanel(0.72, 2.85, mats.red, mats.ply, 11);
        pL.rotation.y = -Math.PI / 2;
        pL.position.set(cx - 0.46, 1.425, 0);
        const pR = buildPanel(0.72, 2.85, mats.red, mats.ply, 11);
        pR.rotation.y = Math.PI / 2;
        pR.position.set(cx + 0.46, 1.425, 0);
        colGroup.add(pF, pB, pL, pR);

        // Blue vertical alignment clamps (seen clearly on acrow-tech-form-cover.webp)
        [0.75, 2.15].forEach((cy) => {
          const clamp = box(0.12, 0.34, 0.08, mats.cobalt);
          clamp.position.set(cx + 0.38, cy, -0.42);
          colGroup.add(clamp);
        });

        // Red raking struts
        const strut = cyl(0.026, 0.026, 2.55, mats.red);
        strut.position.set(cx + (idx === 0 ? -0.62 : 0.62), 1.05, -0.82);
        strut.rotation.x = -0.45;
        strut.rotation.z = idx === 0 ? -0.35 : 0.35;
        colGroup.add(strut);

        tagExplode(colGroup, idx === 0 ? -0.55 : 0.55, 0, 0);
        root.add(colGroup);
      });
      return { root, part: 'Piles rouges nervurées Tech-Form + Clames bleues + Armatures' };
    }

    // 7. ACROW H-20 & Soldier Wall
    if (catalogId === 7) {
      addConcretePad(root, 4.2, 3.0);
      const core = box(2.8, 2.2, 0.28, mats.concrete);
      core.position.y = 1.1;
      root.add(core);
      const cage = buildRebarCage(2.4, 0.16, 3.25, 12);
      tagExplode(cage, 0, 0.45, 0);
      root.add(cage);

      const ply = box(3.0, 2.55, 0.03, mats.ply);
      ply.position.set(0, 1.275, -0.18);
      tagExplode(ply, 0, 0, -0.35);
      root.add(ply);

      const h20Row = new THREE.Group();
      for (let x = -1.35; x <= 1.36; x += 0.27) {
        const b = buildH20(2.6);
        b.rotation.z = Math.PI / 2;
        b.position.set(x, 1.3, -0.30);
        h20Row.add(b);
      }
      tagExplode(h20Row, 0, 0, -0.65);
      root.add(h20Row);

      const walers = new THREE.Group();
      [0.45, 1.30, 2.15].forEach((wy) => {
        const w = box(3.2, 0.11, 0.10, mats.cobalt);
        w.position.set(0, wy, -0.45);
        walers.add(w);
      });
      tagExplode(walers, 0, 0, -0.95);
      root.add(walers);

      const deck = box(3.2, 0.04, 0.65, mats.ply);
      deck.position.set(0, 2.52, -0.68);
      const meshFence = box(3.2, 0.85, 0.03, mats.orangeMesh);
      meshFence.position.set(0, 2.95, -0.98);
      tagExplode(deck, 0, 0.55, -0.4);
      root.add(deck, meshFence);
      return { root, part: 'Poutrelles H20 jaunes + Filières bleues + Passerelle & ferraillage' };
    }

    // 8. ACROW One-Side Shutter
    if (catalogId === 8) {
      addConcretePad(root, 4.2, 3.6);
      const wallFace = box(3.1, 2.65, 0.032, mats.ply);
      wallFace.position.set(0, 1.325, 0.72);
      tagExplode(wallFace, 0, 0, 0.55);
      root.add(wallFace);

      const h20s = new THREE.Group();
      for (let x = -1.35; x <= 1.36; x += 0.34) {
        const b = buildH20(2.65);
        b.rotation.z = Math.PI / 2;
        b.position.set(x, 1.325, 0.60);
        h20s.add(b);
      }
      tagExplode(h20s, 0, 0, 0.25);
      root.add(h20s);

      [0.55, 1.45, 2.25].forEach((wy) => {
        const w = box(3.2, 0.08, 0.08, mats.galv);
        w.position.set(0, wy, 0.45);
        root.add(w);
      });

      [-1.15, -0.38, 0.38, 1.15].forEach((ax) => {
        const aFrame = new THREE.Group();
        const base = box(0.11, 0.11, 1.75, mats.cobalt); base.position.set(ax, 0.055, -0.45);
        const vert = box(0.11, 2.58, 0.11, mats.cobalt); vert.position.set(ax, 1.29, 0.35);
        const diag = box(0.10, 2.95, 0.10, mats.cobalt); diag.position.set(ax, 1.25, -0.45); diag.rotation.x = 0.56;
        const mid = box(0.08, 0.08, 1.05, mats.cobalt); mid.position.set(ax, 1.05, -0.15);
        const anchor = cyl(0.026, 0.026, 2.25, mats.red); anchor.position.set(ax + 0.12, 1.0, -0.65); anchor.rotation.x = 0.55;
        aFrame.add(base, vert, diag, mid, anchor);
        tagExplode(aFrame, ax * 0.2, 0, -0.55);
        root.add(aFrame);
      });
      return { root, part: '4 Chevalets triangulaires bleus + H20 jaunes + Tirants rouges' };
    }

    // 9. ACROW V.M.C Column
    if (catalogId === 9) {
      addConcretePad(root, 3.4, 3.4);
      const cage = buildRebarCage(0.46, 0.46, 3.45, 8);
      root.add(cage);

      const h = 2.75;
      [
        { pos: [-0.14, h / 2, -0.38], rot: 0, exp: [0, 0, -0.6] },
        { pos: [0.38, h / 2, -0.14], rot: Math.PI / 2, exp: [0.6, 0, 0] },
        { pos: [0.14, h / 2, 0.38], rot: Math.PI, exp: [0, 0, 0.6] },
        { pos: [-0.38, h / 2, 0.14], rot: -Math.PI / 2, exp: [-0.6, 0, 0] }
      ].forEach((o) => {
        const panel = buildPanel(1.05, h, mats.cobalt, mats.ply, 9);
        panel.rotation.y = o.rot;
        panel.position.set(...o.pos);
        [0.45, 1.35, 2.25].forEach((cy) => {
          const clamp = box(0.14, 0.07, 0.14, mats.red);
          clamp.position.set(0.46, cy - h / 2, 0.02);
          panel.add(clamp);
        });
        tagExplode(panel, ...o.exp);
        root.add(panel);
      });

      [[-0.85, -0.85], [0.85, 0.85]].forEach(([sx, sz]) => {
        const strut = cyl(0.025, 0.025, 2.35, mats.red);
        strut.position.set(sx * 0.72, 1.0, sz * 0.72);
        strut.rotation.z = sx > 0 ? 0.45 : -0.45;
        strut.rotation.x = sz > 0 ? -0.45 : 0.45;
        tagExplode(strut, sx * 0.5, 0, sz * 0.5);
        root.add(strut);
      });
      return { root, part: '4 Panneaux moulin bleus + Clames rouges + Armatures acier' };
    }

    // 10. ACROW Circular Column
    if (catalogId === 10) {
      addConcretePad(root, 3.6, 3.6);
      const cage = buildRebarCage(0.55, 0.55, 3.45, 12);
      root.add(cage);

      const h = 2.75;
      const r = 0.44;
      [-1, 1].forEach((side) => {
        const shellGroup = new THREE.Group();
        const geo = new THREE.CylinderGeometry(r, r, h, 28, 1, true, side === 1 ? -Math.PI / 2 : Math.PI / 2, Math.PI);
        const m = mats.cobalt.clone();
        m.side = THREE.DoubleSide;
        const shell = new THREE.Mesh(geo, m);
        shell.position.y = h / 2;
        shell.castShadow = true;
        shellGroup.add(shell);

        [0.25, 0.85, 1.45, 2.05, 2.60].forEach((ry) => {
          const ringGeo = new THREE.TorusGeometry(r + 0.032, 0.022, 8, 28, Math.PI);
          const ring = new THREE.Mesh(ringGeo, mats.cobalt);
          ring.rotation.x = Math.PI / 2;
          ring.rotation.z = side === 1 ? -Math.PI / 2 : Math.PI / 2;
          ring.position.y = ry;
          shellGroup.add(ring);
        });

        [-r, r].forEach((fz) => {
          const flange = box(0.09, h, 0.028, mats.navy);
          flange.position.set(side * 0.02, h / 2, fz);
          shellGroup.add(flange);
        });

        tagExplode(shellGroup, side * 0.6, 0, 0);
        root.add(shellGroup);
      });

      const plat = box(1.35, 0.04, 1.35, mats.cobalt);
      plat.position.y = h + 0.02;
      const guard = box(1.35, 0.035, 0.035, mats.cobalt);
      guard.position.set(0, h + 0.72, 0.65);
      tagExplode(plat, 0, 0.65, 0);
      root.add(plat, guard);

      [-0.9, 0.9].forEach((sx) => {
        const strut = cyl(0.026, 0.026, 2.45, mats.red);
        strut.position.set(sx * 0.72, 1.05, 0);
        strut.rotation.z = sx > 0 ? 0.48 : -0.48;
        tagExplode(strut, sx * 0.45, 0, 0);
        root.add(strut);
      });
      return { root, part: 'Demi-coquilles cylindriques bleues + Passerelle + Étais rouges' };
    }

    // 11. ACROW Cup-Lock Scaffolding (Exact Match to acrow-cup-lock-system-cover.webp: Silver Posts + RED Diagonal Braces + RED Lattice Trusses!)
    if (catalogId === 11) {
      addConcretePad(root, 4.2, 3.2);
      const xs = [-1.25, 0, 1.25];
      const zs = [-0.75, 0.75];
      const h = 2.35;

      xs.forEach((x) => {
        zs.forEach((z) => {
          const leg = new THREE.Group();
          const post = cyl(0.032, 0.032, h, mats.galv);
          post.position.set(x, h / 2, z);
          const base = box(0.16, 0.024, 0.16, mats.galv);
          base.position.set(x, 0.012, z);
          leg.add(post, base);
          [0.45, 1.35, 2.15].forEach((cy) => {
            const cup = cyl(0.062, 0.052, 0.05, mats.galv);
            cup.position.set(x, cy, z);
            leg.add(cup);
          });
          // Red U-head jack at top
          const head = box(0.15, 0.03, 0.15, mats.red);
          head.position.set(x, h + 0.02, z);
          leg.add(head);
          tagExplode(leg, x * 0.2, 0, z * 0.2);
          root.add(leg);
        });
      });

      const ledgers = new THREE.Group();
      [0.45, 1.35, 2.15].forEach((y) => {
        zs.forEach((z) => {
          const lx = box(2.5, 0.034, 0.034, mats.galv);
          lx.position.set(0, y, z);
          ledgers.add(lx);
        });
        xs.forEach((x) => {
          const lz = box(0.034, 0.034, 1.5, mats.galv);
          lz.position.set(x, y, 0);
          ledgers.add(lz);
        });
      });
      // Red diagonal tubular braces (prominent in acrow-cup-lock-system-cover.webp)
      [-0.62, 0.62].forEach((bx, idx) => {
        const diag = cyl(0.024, 0.024, 1.85, mats.red);
        diag.position.set(bx, 1.25, 0.75);
        diag.rotation.z = idx === 0 ? 0.68 : -0.68;
        ledgers.add(diag);
      });
      tagExplode(ledgers, 0, 0.28, 0);
      root.add(ledgers);

      // Red steel lattice truss beams + dark plywood deck
      const deckGroup = new THREE.Group();
      [-0.75, 0.75].forEach((z) => {
        const trussBeam = box(2.8, 0.14, 0.08, mats.red);
        trussBeam.position.set(0, h + 0.10, z);
        deckGroup.add(trussBeam);
      });
      const deck = box(2.85, 0.032, 1.75, mats.ply);
      deck.position.set(0, h + 0.20, 0);
      deckGroup.add(deck);
      tagExplode(deckGroup, 0, 0.65, 0);
      root.add(deckGroup);
      return { root, part: 'Montants Cup-Lock argent + Diagonales & Poutres treillis rouges' };
    }

    // 12. ACROW Ring-Lock Shoring (High-Detail Match to acrow-ring-lock-system-cover.webp: Screw Jacks, Rosette Nodes, Wedge Heads, Node-to-Node Braces, Concrete Pier, P20 Beams, Guardrails & Ribbed Blue Pier-Cap)
    if (catalogId === 12) {
      addConcretePad(root, 5.2, 4.0);

      // Central Concrete Bridge Pier Column rising inside the Ring-Lock shoring grid
      const pierCore = box(0.95, 2.35, 0.75, mats.concrete);
      pierCore.position.set(0, 1.175, 0);
      root.add(pierCore);

      const xs = [-1.65, -0.75, 0.75, 1.65];
      const zs = [-1.05, 0, 1.05];
      const tiers = [0.34, 0.96, 1.58, 2.18];
      const postH = 2.12;

      // Active grid coordinates (skipping center (0,0) occupied by concrete pier)
      const activeNodes = [];
      xs.forEach((x) => {
        zs.forEach((z) => {
          if (Math.abs(x) < 0.8 && z === 0) return;
          activeNodes.push([x, z]);
        });
      });

      // 1. Vertical Standards with Threaded Base Screw Jacks, Collar Nuts, 4 Rosette Discs & Top U-Heads
      const standardsGroup = new THREE.Group();
      activeNodes.forEach(([x, z]) => {
        const leg = new THREE.Group();
        // Base plate
        const base = box(0.15, 0.02, 0.15, mats.galv);
        base.position.set(x, 0.01, z);
        // Threaded screw spindle + forged wing collar nut
        const spindle = cyl(0.020, 0.020, 0.24, mats.galv, 10);
        spindle.position.set(x, 0.13, z);
        const wingNut = cyl(0.044, 0.044, 0.032, mats.dark, 12);
        wingNut.position.set(x, 0.14, z);
        // Vertical galvanized standard tube
        const post = cyl(0.028, 0.028, postH, mats.galv, 12);
        post.position.set(x, 0.20 + postH / 2, z);
        leg.add(base, spindle, wingNut, post);

        // 4 Ring-Lock Rosette Discs
        tiers.forEach((ry) => {
          const disc = cyl(0.068, 0.068, 0.016, mats.galv, 16);
          disc.position.set(x, ry, z);
          const hub = cyl(0.036, 0.036, 0.028, mats.dark, 12);
          hub.position.set(x, ry, z);
          leg.add(disc, hub);
        });

        // Top U-Head Jack cradling H20 beams
        const uStem = cyl(0.020, 0.020, 0.16, mats.galv, 10);
        uStem.position.set(x, 2.34, z);
        const uBase = box(0.14, 0.022, 0.14, mats.galv);
        uBase.position.set(x, 2.41, z);
        const uL = box(0.02, 0.09, 0.14, mats.galv); uL.position.set(x - 0.06, 2.455, z);
        const uR = box(0.02, 0.09, 0.14, mats.galv); uR.position.set(x + 0.06, 2.455, z);
        leg.add(uStem, uBase, uL, uR);

        tagExplode(leg, x * 0.18, 0, z * 0.18);
        standardsGroup.add(leg);
      });
      root.add(standardsGroup);

      // 2. Horizontal Ledgers & Transoms + Wedge-Lock Coupler Heads + Exact Node-to-Node Diagonal Braces
      const bracingGroup = new THREE.Group();
      function addLedger(p1, p2) {
        const bar = buildStrutBetween(p1, p2, 0.021, mats.galv);
        bracingGroup.add(bar);
        // Cast wedge-lock heads & vertical locking pins at both ends
        [0.05, 0.95].forEach((t) => {
          const pt = new THREE.Vector3().lerpVectors(p1, p2, t);
          const head = box(0.048, 0.048, 0.048, mats.dark);
          head.position.copy(pt);
          const pin = box(0.016, 0.075, 0.016, mats.galv);
          pin.position.set(pt.x, pt.y + 0.01, pt.z);
          bracingGroup.add(head, pin);
        });
      }

      tiers.forEach((y) => {
        // Longitudinal ledgers along Z = -1.05, +1.05 (all 3 spans) and Z = 0 (outer bays only)
        for (let i = 0; i < xs.length - 1; i++) {
          [-1.05, 1.05].forEach((z) => {
            addLedger(new THREE.Vector3(xs[i], y, z), new THREE.Vector3(xs[i + 1], y, z));
          });
          if (i !== 1) {
            addLedger(new THREE.Vector3(xs[i], y, 0), new THREE.Vector3(xs[i + 1], y, 0));
          }
        }
        // Transverse transoms along X = -1.65, -0.75, 0.75, 1.65
        xs.forEach((x) => {
          if (Math.abs(x) > 0.8) {
            for (let j = 0; j < zs.length - 1; j++) {
              addLedger(new THREE.Vector3(x, y, zs[j]), new THREE.Vector3(x, y, zs[j + 1]));
            }
          } else {
            addLedger(new THREE.Vector3(x, y, -1.05), new THREE.Vector3(x, y, 1.05));
          }
        });
      });

      // Exact Node-to-Node Diagonal Braces on Front, Back, Left & Right Perimeter Bays
      for (let t = 0; t < tiers.length - 1; t++) {
        const y0 = tiers[t];
        const y1 = tiers[t + 1];
        [-1.05, 1.05].forEach((z) => {
          const dLeft = buildStrutBetween(new THREE.Vector3(xs[0], y0, z), new THREE.Vector3(xs[1], y1, z), 0.018, mats.galv);
          const dMid = buildStrutBetween(new THREE.Vector3(xs[1], y1, z), new THREE.Vector3(xs[2], y0, z), 0.018, mats.galv);
          const dRight = buildStrutBetween(new THREE.Vector3(xs[2], y0, z), new THREE.Vector3(xs[3], y1, z), 0.018, mats.galv);
          bracingGroup.add(dLeft, dMid, dRight);
        });
        [-1.65, 1.65].forEach((x) => {
          const ds1 = buildStrutBetween(new THREE.Vector3(x, y0, zs[0]), new THREE.Vector3(x, y1, zs[1]), 0.018, mats.galv);
          const ds2 = buildStrutBetween(new THREE.Vector3(x, y1, zs[1]), new THREE.Vector3(x, y0, zs[2]), 0.018, mats.galv);
          bracingGroup.add(ds1, ds2);
        });
      }
      tagExplode(bracingGroup, 0, 0.25, 0);
      root.add(bracingGroup);

      // 3. Double Yellow ACROW P20 Beams + Working Platform Planks + Perimeter Timber Guardrails
      const deckGroup = new THREE.Group();
      // Longitudinal primary P20 beams sitting inside U-heads
      zs.forEach((z) => {
        const p20 = buildH20(3.8);
        p20.position.set(0, 2.50, z);
        deckGroup.add(p20);
      });
      // Transverse secondary P20 beams
      for (let x = -1.65; x <= 1.66; x += 0.55) {
        const p20s = buildH20(2.8);
        p20s.rotation.y = Math.PI / 2;
        p20s.position.set(x, 2.70, 0);
        deckGroup.add(p20s);
      }
      // Side working platform planks (cantilevered outside the pier cap)
      [-1.18, 1.18].forEach((pz) => {
        const plank = box(3.9, 0.04, 0.42, mats.timber);
        plank.position.set(0, 2.81, pz);
        deckGroup.add(plank);
      });
      [-1.75, 1.75].forEach((px) => {
        const sidePlank = box(0.42, 0.04, 2.78, mats.timber);
        sidePlank.position.set(px, 2.81, 0);
        deckGroup.add(sidePlank);
      });
      // Guardrail posts + horizontal timber safety rails around working deck
      const railXs = [-1.92, -0.96, 0, 0.96, 1.92];
      [-1.36, 1.36].forEach((rz) => {
        railXs.forEach((rx) => {
          const post = cyl(0.018, 0.018, 0.85, mats.galv, 8);
          post.position.set(rx, 3.23, rz);
          deckGroup.add(post);
        });
        [3.22, 3.60].forEach((ry) => {
          const rail = box(3.88, 0.045, 0.025, mats.timber);
          rail.position.set(0, ry, rz);
          deckGroup.add(rail);
        });
      });
      tagExplode(deckGroup, 0, 0.45, 0);
      root.add(deckGroup);

      // 4. Detailed Cobalt-Blue Flared Bridge Pier-Cap Steel Formwork + Vertical Ribs + Red Diagonal Struts
      const capGroup = new THREE.Group();
      const capY = 2.84;
      const capH = 0.88;
      // Flared trapezoidal steel body in Cobalt Blue
      const capGeo = new THREE.CylinderGeometry(1.42, 0.88, capH, 4, 1);
      const capBody = new THREE.Mesh(capGeo, mats.cobalt);
      capBody.rotation.y = Math.PI / 4;
      capBody.scale.set(1.22, 1, 0.86);
      capBody.position.y = capY + capH / 2;
      capBody.castShadow = true;
      capGroup.add(capBody);

      // Horizontal steel stiffening flange rings around pier cap
      [0.18, 0.52, 0.82].forEach((fy) => {
        const scaleAtY = 0.88 + (fy / capH) * (1.42 - 0.88);
        const rFlange = new THREE.Mesh(new THREE.CylinderGeometry(scaleAtY + 0.04, scaleAtY + 0.04, 0.045, 4), mats.navy);
        rFlange.rotation.y = Math.PI / 4;
        rFlange.scale.set(1.22, 1, 0.86);
        rFlange.position.y = capY + fy;
        capGroup.add(rFlange);
      });

      // Vertical steel rib stiffeners & 6 flush Red Push-Pull Braces (buildStrutBetween)
      [-0.85, 0, 0.85].forEach((rx) => {
        [-1, 1].forEach((sideZ) => {
          const pTop = new THREE.Vector3(rx, capY + 0.72, sideZ * 0.78);
          const pBot = new THREE.Vector3(rx, capY + 0.02, sideZ * 1.16);
          const strut = buildStrutBetween(pTop, pBot, 0.022, mats.red);
          const shoe = box(0.08, 0.02, 0.08, mats.dark);
          shoe.position.set(pBot.x, capY + 0.01, pBot.z);
          capGroup.add(strut, shoe);
        });
      });

      tagExplode(capGroup, 0, 0.85, 0);
      root.add(capGroup);

      return { root, part: 'Vérins + Rosaces + Clavettes + Diagonales + P20 + Garde-corps + Chevêtre' };
    }

    // 13. ACROW Combishore System
    if (catalogId === 13) {
      addConcretePad(root, 4.4, 3.2);
      const xs = [-1.45, -0.48, 0.48, 1.45];
      const zs = [-0.72, 0.72];
      const h = 2.65;

      xs.forEach((x) => {
        zs.forEach((z) => {
          const leg = new THREE.Group();
          const plate = box(0.18, 0.024, 0.18, mats.galv); plate.position.set(x, 0.012, z);
          const tube = cyl(0.042, 0.042, h, mats.galv); tube.position.set(x, h / 2 + 0.02, z);
          const uBase = box(0.18, 0.025, 0.18, mats.galv); uBase.position.set(x, h + 0.12, z);
          leg.add(plate, tube, uBase);
          [[-0.06, -0.06], [0.06, -0.06], [-0.06, 0.06], [0.06, 0.06]].forEach(([px, pz]) => {
            const prong = box(0.022, 0.12, 0.022, mats.galv);
            prong.position.set(x + px, h + 0.19, z + pz);
            leg.add(prong);
          });
          tagExplode(leg, x * 0.18, 0, z * 0.25);
          root.add(leg);
        });
      });

      const frameGroup = new THREE.Group();
      [0.35, 1.45, 2.48].forEach((ly) => {
        zs.forEach((z) => { const lx = box(2.9, 0.036, 0.036, mats.galv); lx.position.set(0, ly, z); frameGroup.add(lx); });
        xs.forEach((x) => { const lz = box(0.036, 0.036, 1.44, mats.galv); lz.position.set(x, ly, 0); frameGroup.add(lz); });
      });
      [-0.96, 0, 0.96].forEach((bx) => {
        [0.9, 1.96].forEach((by) => {
          zs.forEach((z) => {
            const d1 = box(1.32, 0.026, 0.026, mats.galv);
            d1.position.set(bx, by, z);
            d1.rotation.z = 0.78;
            frameGroup.add(d1);
          });
        });
      });
      tagExplode(frameGroup, 0, 0.35, 0);
      root.add(frameGroup);
      return { root, part: 'Tour galvanisée 3 travées (200 kN/pied) + Têtes en U + Croisillons' };
    }

    // 14. ACROW Shorbrace Table Form (Exact Match to acrow-shorebrace-table-form-cover.webp: Red Frames + Blue X-Braces + Double Yellow H20 + Concrete Columns!)
    if (catalogId === 14) {
      addConcretePad(root, 4.4, 3.4);
      // Concrete columns framing the bay
      [[-1.85, -1.1], [1.85, -1.1]].forEach(([cx, cz]) => {
        const col = box(0.32, 2.75, 0.32, mats.concrete);
        col.position.set(cx, 1.375, cz);
        root.add(col);
      });

      const deck = box(3.4, 0.04, 2.3, mats.ply);
      deck.position.y = 2.55;
      tagExplode(deck, 0, 0.85, 0);
      root.add(deck);

      const beams = new THREE.Group();
      for (let z = -0.95; z <= 0.96; z += 0.55) {
        const h20 = buildH20(3.3);
        h20.position.set(0, 2.42, z);
        beams.add(h20);
      }
      [-1.15, 0, 1.15].forEach((px) => {
        const pB = buildH20(2.35);
        pB.rotation.y = Math.PI / 2;
        pB.position.set(px, 2.22, 0);
        beams.add(pB);
      });
      tagExplode(beams, 0, 0.45, 0);
      root.add(beams);

      // Red braced shoring legs + Blue X-braces
      [[-1.15, -0.85], [1.15, -0.85], [-1.15, 0.85], [1.15, 0.85]].forEach(([x, z]) => {
        const prop = buildProp(2.10, mats.red, mats.galv, false, true, mats.cobalt);
        prop.position.set(x, 0, z);
        tagExplode(prop, x * 0.2, 0, z * 0.2);
        root.add(prop);
      });

      const xBrace = new THREE.Group();
      [-0.85, 0.85].forEach((z) => {
        const x1 = box(2.55, 0.032, 0.032, mats.cobalt); x1.position.set(0, 1.1, z); x1.rotation.z = 0.55;
        const x2 = box(2.55, 0.032, 0.032, mats.cobalt); x2.position.set(0, 1.1, z); x2.rotation.z = -0.55;
        xBrace.add(x1, x2);
      });
      tagExplode(xBrace, 0, 0, 0.55);
      root.add(xBrace);
      return { root, part: 'Tables rouges Shorebrace + Croisillons bleus + Double lit H20' };
    }

    // 15. ACROW Bridge Table Form (Exact Match to acrow-bridge-table-form-cover.webp: Concrete Box-Girder Bridge + Cantilevered Yellow H20 + Red Side Brackets!)
    if (catalogId === 15) {
      addConcretePad(root, 4.6, 3.4);
      // Shoring tower below
      [[-1.1, -0.75], [1.1, -0.75], [-1.1, 0.75], [1.1, 0.75]].forEach(([x, z]) => {
        const leg = cyl(0.045, 0.045, 1.75, mats.red);
        leg.position.set(x, 0.875, z);
        tagExplode(leg, x * 0.15, -0.1, z * 0.15);
        root.add(leg);
      });

      // Yellow cantilevered H-20 timber beams & red wing brackets
      const carriage = new THREE.Group();
      for (let x = -1.5; x <= 1.51; x += 0.6) {
        const h20 = buildH20(2.8);
        h20.rotation.y = Math.PI / 2;
        h20.position.set(x, 1.92, 0);
        carriage.add(h20);

        [-1.15, 1.15].forEach((wz) => {
          const wingArm = box(0.06, 0.72, 0.08, mats.red);
          wingArm.position.set(x, 2.25, wz * 1.08);
          wingArm.rotation.x = wz > 0 ? 0.55 : -0.55;
          carriage.add(wingArm);
        });
      }
      tagExplode(carriage, 0, -0.35, 0);
      root.add(carriage);

      // Concrete Box-Girder Bridge Deck above
      const bridgeDeck = new THREE.Group();
      const boxCore = box(3.4, 0.52, 1.7, mats.concrete);
      boxCore.position.y = 2.34;
      const topSlab = box(3.4, 0.18, 2.85, mats.concrete);
      topSlab.position.y = 2.66;
      bridgeDeck.add(boxCore, topSlab);
      tagExplode(bridgeDeck, 0, 0.72, 0);
      root.add(bridgeDeck);

      return { root, part: 'Tablier pont caisson + Consoles rouges & H20 en porte-à-faux' };
    }

    // 16. ACROW Prop Table Form (Exact Match to acrow-prop-table-form-cover.webp: Red Props + Blue Forkheads + Double Yellow H20!)
    if (catalogId === 16) {
      addConcretePad(root, 4.2, 3.2);
      const ply = box(3.2, 0.032, 2.3, mats.ply);
      ply.position.y = 2.52;
      tagExplode(ply, 0, 0.85, 0);
      root.add(ply);

      const beams = new THREE.Group();
      for (let z = -0.92; z <= 0.93; z += 0.46) {
        const h20 = buildH20(3.15);
        h20.position.set(0, 2.40, z);
        beams.add(h20);
      }
      [-1.15, 1.15].forEach((px) => {
        const pri = buildH20(2.35);
        pri.rotation.y = Math.PI / 2;
        pri.position.set(px, 2.20, 0);
        beams.add(pri);
      });
      tagExplode(beams, 0, 0.45, 0);
      root.add(beams);

      [[-1.15, -0.85], [1.15, -0.85], [-1.15, 0.85], [1.15, 0.85]].forEach(([px, pz]) => {
        const prop = buildProp(2.08, mats.red, mats.galv, false, true, mats.cobalt);
        prop.position.set(px, 0, pz);
        tagExplode(prop, px * 0.2, 0, pz * 0.2);
        root.add(prop);
      });
      return { root, part: 'Tables prémontées + Étais rouges + Têtes fourches bleues + H20' };
    }

    // 17. ACROW Heavy Frame System (Exact Match to acrow-frame-system-cover.webp: Yellow Modular Shoring Frames + Multi-Level Slabs!)
    if (catalogId === 17) {
      addConcretePad(root, 4.4, 3.2);
      const xs = [-1.25, 0, 1.25];
      const zs = [-0.75, 0.75];

      // 2-tier Yellow Steel Shoring Frames
      [0, 1.35].forEach((tierY) => {
        const tier = new THREE.Group();
        xs.forEach((x) => {
          zs.forEach((z) => {
            const post = cyl(0.036, 0.036, 1.30, mats.yellowAlu);
            post.position.set(x, tierY + 0.65, z);
            tier.add(post);
          });
          const topBar = box(0.05, 0.05, 1.5, mats.yellowAlu);
          topBar.position.set(x, tierY + 1.28, 0);
          const midBar = box(0.04, 0.04, 1.5, mats.yellowAlu);
          midBar.position.set(x, tierY + 0.65, 0);
          tier.add(topBar, midBar);
        });
        // Galvanized cross-bracing
        [-0.62, 0.62].forEach((bx) => {
          zs.forEach((z) => {
            const x1 = box(1.38, 0.028, 0.028, mats.galv); x1.position.set(bx, tierY + 0.65, z); x1.rotation.z = 0.72;
            const x2 = box(1.38, 0.028, 0.028, mats.galv); x2.position.set(bx, tierY + 0.65, z); x2.rotation.z = -0.72;
            tier.add(x1, x2);
          });
        });
        tagExplode(tier, 0, tierY * 0.35, 0);
        root.add(tier);
      });

      const topSlab = box(3.2, 0.14, 2.0, mats.concrete);
      topSlab.position.y = 2.78;
      tagExplode(topSlab, 0, 0.75, 0);
      root.add(topSlab);
      return { root, part: 'Cadres porteurs jaunes 2 niveaux + Croisillons galvanisés + Dalle' };
    }

    // 18. ACROW Vari-Form System — Circular Tank ('circular') OR L-Corner Wall ('wall')
    if (catalogId === 18) {
      if (variFormMode === 'circular') {
        addConcretePad(root, 5.4, 5.4);

        const rPlywood = 1.82;
        const rRed = 1.72;
        const rWaler = 1.64;
        const h = 2.15;

        // 1. Outer Dense Cylindrical Rebar Mesh Wall
        const rebarGroup = new THREE.Group();
        const rRebar = 1.94;
        const vCount = 48;
        for (let i = 0; i < vCount; i++) {
          const a = (i * Math.PI * 2) / vCount;
          const bar = cyl(0.008, 0.008, h + 0.12, mats.rebar, 6);
          bar.position.set(Math.cos(a) * rRebar, (h + 0.12) / 2, Math.sin(a) * rRebar);
          rebarGroup.add(bar);
        }
        for (let ry = 0.18; ry <= h; ry += 0.22) {
          const hoop = new THREE.Mesh(new THREE.TorusGeometry(rRebar, 0.007, 6, 48), mats.rebar);
          hoop.rotation.x = Math.PI / 2;
          hoop.position.y = ry;
          rebarGroup.add(hoop);
        }
        tagExplode(rebarGroup, 0, 0.55, 0);
        root.add(rebarGroup);

        // 2. Phenolic Plywood Circular Inner Wall Shell
        const plyMat = mats.ply.clone();
        plyMat.side = THREE.DoubleSide;
        const shell = new THREE.Mesh(new THREE.CylinderGeometry(rPlywood, rPlywood, h, 40, 1, true), plyMat);
        shell.position.y = h / 2;
        shell.castShadow = true;
        shell.receiveShadow = true;
        tagExplode(shell, 0, 0.35, 0);
        root.add(shell);

        // 3. Ring of 32 Vertical RED Steel Channels facing inward + 3 Horizontal Galvanized Ring Walers
        const soldiersGroup = new THREE.Group();
        const chCount = 32;
        for (let i = 0; i < chCount; i++) {
          const a = (i * Math.PI * 2) / chCount;
          const ch = box(0.055, h + 0.14, 0.09, mats.red);
          ch.position.set(Math.cos(a) * rRed, (h + 0.14) / 2, Math.sin(a) * rRed);
          ch.rotation.y = -a + Math.PI / 2;
          soldiersGroup.add(ch);
        }
        [0.42, 1.12, 1.82].forEach((wy) => {
          const waler = new THREE.Mesh(new THREE.TorusGeometry(rWaler, 0.022, 8, 48), mats.galv);
          waler.rotation.x = Math.PI / 2;
          waler.position.y = wy;
          soldiersGroup.add(waler);
        });
        tagExplode(soldiersGroup, 0, 0.15, 0);
        root.add(soldiersGroup);

        // 4. 16 Radial BLUE + Silver Telescopic Raking Props anchored down to concrete slab
        const propsGroup = new THREE.Group();
        const propCount = 16;
        for (let i = 0; i < propCount; i++) {
          const a = (i * Math.PI * 2) / propCount;
          const pWall = new THREE.Vector3(Math.cos(a) * rWaler, 1.74, Math.sin(a) * rWaler);
          const pFloor = new THREE.Vector3(Math.cos(a) * 0.96, 0.02, Math.sin(a) * 0.96);
          const pMid = new THREE.Vector3().lerpVectors(pWall, pFloor, 0.66);
          const upper = buildStrutBetween(pWall, pMid, 0.020, mats.cobalt);
          const lower = buildStrutBetween(pMid, pFloor, 0.015, mats.galv);
          const shoe = box(0.09, 0.02, 0.09, mats.dark);
          shoe.position.set(pFloor.x, 0.01, pFloor.z);
          propsGroup.add(upper, lower, shoe);
        }
        tagExplode(propsGroup, 0, -0.15, 0);
        root.add(propsGroup);

        // 5. Top Circular Timber Pouring Walkway + Red Guardrail Posts + Timber Handrails
        const walkwayGroup = new THREE.Group();
        const walkY = 1.98;
        const segs = 16;
        for (let i = 0; i < segs; i++) {
          const a = (i * Math.PI * 2) / segs;
          const nextA = ((i + 1) * Math.PI * 2) / segs;
          const midA = (a + nextA) / 2;
          const rWalk = 1.54;
          const segLen = 2 * rWalk * Math.sin(Math.PI / segs) + 0.08;
          const plank = box(segLen, 0.036, 0.34, mats.timber);
          plank.position.set(Math.cos(midA) * rWalk, walkY, Math.sin(midA) * rWalk);
          plank.rotation.y = -midA + Math.PI / 2;
          walkwayGroup.add(plank);

          // Red bracket + vertical guardrail post + timber rail
          const post = box(0.032, 0.72, 0.032, mats.red);
          post.position.set(Math.cos(a) * 1.38, walkY + 0.34, Math.sin(a) * 1.38);
          const railTop = box(segLen * 0.92, 0.045, 0.025, mats.timber);
          railTop.position.set(Math.cos(midA) * 1.38, walkY + 0.62, Math.sin(midA) * 1.38);
          railTop.rotation.y = -midA + Math.PI / 2;
          walkwayGroup.add(post, railTop);
        }
        tagExplode(walkwayGroup, 0, 0.65, 0);
        root.add(walkwayGroup);

        // Timber planks stacked neatly in center of floor slab (from photo)
        for (let t = 0; t < 4; t++) {
          const tp = box(0.95, 0.04, 0.14, mats.timber);
          tp.position.set(0, 0.02 + t * 0.045, 0);
          tp.rotation.y = 0.25;
          root.add(tp);
        }

        return { root, part: 'Réservoir circulaire : Profilés rouges + 3 cerces + Étais bleus + Ferraillage' };
      }

      addConcretePad(root, 5.8, 4.6);

      const h = 2.85;
      const wMain = 2.6;
      const wReturn = 1.75;

      function buildVariFormBay(width) {
        const bay = new THREE.Group();

        // 1. Blue vertical backing panels
        const blueBack = new THREE.Group();
        const strips = Math.round(width / 0.22);
        const stripW = width / strips;
        for (let i = 0; i < strips; i++) {
          const sx = -width / 2 + stripW / 2 + i * stripW;
          const strip = box(stripW - 0.014, h, 0.036, mats.cobalt);
          strip.position.set(sx, h / 2, 0.04);
          blueBack.add(strip);
        }
        const contactFace = box(width, h, 0.018, mats.ply);
        contactFace.position.set(0, h / 2, 0.068);
        blueBack.add(contactFace);
        tagExplode(blueBack, 0, 0, 0.45);
        bay.add(blueBack);

        // 2. Dense row of tall RED vertical steel channels + top lifting eyes + silver tie-rod nuts
        const redSoldiers = new THREE.Group();
        const chCount = Math.round(width / 0.19) + 1;
        for (let i = 0; i < chCount; i++) {
          const cx = -width / 2 + 0.05 + (i * (width - 0.10)) / Math.max(1, chCount - 1);
          const ch = box(0.065, h + 0.16, 0.11, mats.red);
          ch.position.set(cx, (h + 0.16) / 2, -0.04);
          redSoldiers.add(ch);
          if (i % 3 === 0) {
            const eye = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 8, 14), mats.galv);
            eye.position.set(cx, h + 0.20, -0.04);
            redSoldiers.add(eye);
          }
        }
        [0.45, 1.15, 1.85, 2.45].forEach((hy) => {
          const bar = box(width + 0.04, 0.042, 0.042, mats.red);
          bar.position.set(0, hy, -0.085);
          redSoldiers.add(bar);
          for (let tx = -width / 2 + 0.22; tx <= width / 2 - 0.18; tx += 0.46) {
            const nut = cyl(0.028, 0.028, 0.04, mats.galv, 10);
            nut.rotation.x = Math.PI / 2;
            nut.position.set(tx, hy, -0.115);
            redSoldiers.add(nut);
          }
        });
        tagExplode(redSoldiers, 0, 0, -0.35);
        bay.add(redSoldiers);

        // 3. Upper Cantilevered Red Brackets + Double Timber Planks + Silver Galvanized Guardrails
        const catwalk = new THREE.Group();
        const plankY = 2.40;
        const bracketCount = Math.max(3, Math.round(width / 0.55) + 1);
        for (let i = 0; i < bracketCount; i++) {
          const bx = -width / 2 + 0.12 + (i * (width - 0.24)) / Math.max(1, bracketCount - 1);
          const arm = box(0.045, 0.05, 0.70, mats.red);
          arm.position.set(bx, plankY - 0.03, -0.41);
          const knee = buildStrutBetween(
            new THREE.Vector3(bx, plankY - 0.46, -0.09),
            new THREE.Vector3(bx, plankY - 0.03, -0.60),
            0.020,
            mats.red
          );
          const post = cyl(0.017, 0.017, 0.96, mats.galv, 10);
          post.position.set(bx, plankY + 0.45, -0.74);
          catwalk.add(arm, knee, post);
        }
        [-0.26, -0.52].forEach((pz) => {
          const plank = box(width + 0.10, 0.038, 0.24, mats.timber);
          plank.position.set(0, plankY + 0.016, pz);
          catwalk.add(plank);
        });
        [plankY + 0.46, plankY + 0.88].forEach((ry) => {
          const rail = cyl(0.014, 0.014, width + 0.12, mats.galv, 10);
          rail.rotation.z = Math.PI / 2;
          rail.position.set(0, ry, -0.74);
          catwalk.add(rail);
        });
        tagExplode(catwalk, 0, 0.55, -0.45);
        bay.add(catwalk);

        // 4. Dense array of long RED + silver telescopic raking props + red footplates
        const propsGroup = new THREE.Group();
        const propCount = Math.max(3, Math.round(width / 0.33));
        for (let i = 0; i < propCount; i++) {
          const px = -width / 2 + 0.16 + (i * (width - 0.32)) / Math.max(1, propCount - 1);
          const pWall = new THREE.Vector3(px, 2.00, -0.09);
          const pFloor = new THREE.Vector3(px, 0.02, -1.42);
          const pMid = new THREE.Vector3().lerpVectors(pWall, pFloor, 0.72);
          const upper = buildStrutBetween(pWall, pMid, 0.024, mats.red);
          const collar = buildStrutBetween(
            pMid.clone().lerp(pWall, 0.05),
            pMid.clone().lerp(pFloor, 0.05),
            0.032,
            mats.galv
          );
          const lower = buildStrutBetween(pMid, pFloor, 0.017, mats.galv);
          const shoe = box(0.11, 0.026, 0.15, mats.red);
          shoe.position.set(px, 0.013, -1.42);
          const kicker = buildStrutBetween(
            new THREE.Vector3(px, 0.24, -0.09),
            new THREE.Vector3(px, 0.02, -0.78),
            0.016,
            mats.red
          );
          const kShoe = box(0.09, 0.02, 0.11, mats.red);
          kShoe.position.set(px, 0.01, -0.78);
          propsGroup.add(upper, collar, lower, shoe, kicker, kShoe);
        }
        tagExplode(propsGroup, 0, 0, -0.75);
        bay.add(propsGroup);

        return bay;
      }

      // Main back Vari-Form wall + Left L-return wall
      const mainBay = buildVariFormBay(wMain);
      mainBay.rotation.y = Math.PI;
      mainBay.position.set(0.25, 0, -0.68);
      root.add(mainBay);

      const returnBay = buildVariFormBay(wReturn);
      returnBay.rotation.y = Math.PI / 2;
      returnBay.position.set(-1.12, 0, 0.26);
      root.add(returnBay);

      // Leaning Silver Aluminum Access Ladder on the left wall
      const ladder = new THREE.Group();
      const lBase = new THREE.Vector3(-1.82, 0, 0.95);
      const lTop = new THREE.Vector3(-1.26, 2.38, 0.95);
      [-0.18, 0.18].forEach((lz) => {
        const rail = buildStrutBetween(
          new THREE.Vector3(lBase.x, lBase.y, lBase.z + lz),
          new THREE.Vector3(lTop.x, lTop.y, lTop.z + lz),
          0.016,
          mats.alu
        );
        ladder.add(rail);
      });
      for (let r = 1; r <= 8; r++) {
        const t = r / 9;
        const p = new THREE.Vector3().lerpVectors(lBase, lTop, t);
        const rung = cyl(0.010, 0.010, 0.36, mats.alu, 8);
        rung.rotation.x = Math.PI / 2;
        rung.position.copy(p);
        ladder.add(rung);
      }
      root.add(ladder);

      // Vertical Steel Rebar Wall Grid on the right (matching reference image)
      const rebarWall = new THREE.Group();
      for (let rx = 1.62; rx <= 2.48; rx += 0.14) {
        const vBar = cyl(0.008, 0.008, 2.75, mats.rebar, 8);
        vBar.position.set(rx, 1.375, -0.68);
        rebarWall.add(vBar);
      }
      for (let ry = 0.22; ry <= 2.65; ry += 0.22) {
        const hBar = cyl(0.007, 0.007, 0.92, mats.rebar, 8);
        hBar.rotation.z = Math.PI / 2;
        hBar.position.set(2.05, ry, -0.68);
        rebarWall.add(hBar);
      }
      root.add(rebarWall);

      // Foreground Rebar Columns + Stack of Yellow H20 Beams + Bundled Red Props on Concrete Pad
      const fgRebar1 = buildRebarCage(0.28, 0.28, 2.45, 8);
      fgRebar1.position.set(1.55, 0, 1.25);
      const fgRebar2 = buildRebarCage(0.26, 0.26, 2.05, 8);
      fgRebar2.position.set(0.65, 0, 1.05);
      root.add(fgRebar1, fgRebar2);

      // Yellow H20 beam stack on slab
      for (let s = 0; s < 3; s++) {
        for (let b = 0; b < 3; b++) {
          const hb = box(0.95, 0.06, 0.08, mats.timber);
          hb.position.set(2.05, 0.03 + s * 0.065, 1.35 + b * 0.09);
          root.add(hb);
        }
      }
      // Red prop tubes stacked on slab
      for (let p = 0; p < 4; p++) {
        const rt = cyl(0.026, 0.026, 1.05, mats.red, 10);
        rt.rotation.z = Math.PI / 2;
        rt.position.set(1.95, 0.026, 1.78 + p * 0.065);
        root.add(rt);
      }

      return { root, part: 'Profilés U rouges + Dos bleu + Passerelle + Échelle + Étais + Armatures' };
    }

    // 19. ACROW Alu-Prop (4 Cobalt Blue Outer Legs + Braced Frame + Silver Threaded Inner Tubes)
    if (catalogId === 19) {
      addConcretePad(root, 3.0, 3.0);
      [[-0.68, -0.68], [0.68, -0.68], [-0.68, 0.68], [0.68, 0.68]].forEach(([x, z]) => {
        const p = buildProp(2.75, mats.cobalt, mats.galv, false, false);
        p.position.set(x, 0, z);
        tagExplode(p, x * 0.28, 0, z * 0.28);
        root.add(p);
      });

      const frame = new THREE.Group();
      [0.32, 1.18].forEach((y) => {
        [-0.68, 0.68].forEach((z) => { const bx = box(1.36, 0.036, 0.036, mats.cobalt); bx.position.set(0, y, z); frame.add(bx); });
        [-0.68, 0.68].forEach((x) => { const bz = box(0.036, 0.036, 1.36, mats.cobalt); bz.position.set(x, y, 0); frame.add(bz); });
      });
      [-0.68, 0.68].forEach((z) => {
        const d1 = box(1.55, 0.03, 0.03, mats.cobalt); d1.position.set(0, 0.75, z); d1.rotation.z = 0.55;
        frame.add(d1);
      });
      tagExplode(frame, 0, 0.35, 0);
      root.add(frame);
      return { root, part: '4 Étais Alu-Prop bleus + Tubes filetés + Cadres de liaison' };
    }

    // 20. ACROW European Steel Prop
    if (catalogId === 20) {
      addConcretePad(root, 3.2, 2.6);
      const beam = buildH20(2.4);
      beam.position.set(0, 2.75, 0);
      tagExplode(beam, 0, 0.65, 0);
      root.add(beam);

      [-0.75, 0.75].forEach((px, idx) => {
        const prop = buildProp(2.60, idx === 0 ? mats.red : mats.galv, mats.galv, idx === 0, true);
        prop.position.set(px, 0, 0);
        tagExplode(prop, px * 0.3, 0, 0);
        root.add(prop);
      });
      return { root, part: 'Étais télescopiques EN 1065 + Trépied + Poutrelle P20' };
    }

    // 1. General Product Range (Complete ACROW Portfolio Showcase)
    addConcretePad(root, 4.4, 3.4);
    const slab = buildPanel(1.8, 1.5, mats.yellowAlu, mats.ply, 4);
    slab.rotation.x = -Math.PI / 2;
    slab.position.set(-0.7, 2.38, 0.25);
    tagExplode(slab, -0.4, 0.7, 0);
    root.add(slab);

    [[-1.35, -0.35], [-0.05, -0.35], [-1.35, 0.85], [-0.05, 0.85]].forEach(([px, pz], i) => {
      const p = buildProp(2.26, mats.galv, mats.galv, i === 0, true);
      p.position.set(px, 0, pz);
      tagExplode(p, 0, -0.05, 0);
      root.add(p);
    });

    const wall = buildPanel(1.35, 2.65, mats.red, mats.ply, 6);
    wall.rotation.y = -0.38;
    wall.position.set(1.15, 1.325, -0.2);
    tagExplode(wall, 0.55, 0, -0.3);
    root.add(wall);

    const rebar = buildRebarCage(0.35, 0.35, 3.15, 6);
    rebar.position.set(1.25, 0, -0.05);
    root.add(rebar);

    return { root, part: 'Gamme complète : Dalle AluDeck + Étais + Voile Vari-Form' };
  }

  function buildScene() {
    scene = new THREE.Scene();

    const w = mount.clientWidth || 520;
    const h = mount.clientHeight || 430;

    camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    camera.position.set(4.3, 3.05, 4.9);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0.15, 1.32, 0.1);
    controls.minDistance = 2.4;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.2;

    const hemi = new THREE.HemisphereLight(0xf8fafc, 0xcbd5e1, 0.95);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffcf5, 2.15);
    sun.position.set(6, 10, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0xdbeafe, 0.85);
    fill.position.set(-5, 5, -4);
    scene.add(fill);

    // Architectural Blueprint Axis Floor Plane (matching BIM reference)
    const bpMat = new THREE.MeshBasicMaterial({ map: blueprintTex, transparent: true, opacity: 0.92, depthWrite: false });
    const bpPlane = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 10.5), bpMat);
    bpPlane.rotation.x = -Math.PI / 2;
    bpPlane.position.y = -0.141;
    scene.add(bpPlane);

    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.18 }));
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.139;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    loadModel(currentCatalogId, currentCatalogTitle);

    const ro = new ResizeObserver(() => resize());
    ro.observe(mount);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
      }, { threshold: 0.05 });
      io.observe(mount);
    }

    animate();
  }

  function loadModel(id, title) {
    currentCatalogId = id;
    currentCatalogTitle = title;
    if (statusBadge) statusBadge.textContent = title;
    document.querySelectorAll('.acrow-3d-preset').forEach((btn) => {
      btn.classList.toggle('is-active', parseInt(btn.getAttribute('data-3d-id'), 10) === id);
    });
    if (btnVariant) {
      btnVariant.hidden = id !== 18;
      btnVariant.innerHTML = variFormMode === 'circular'
        ? '<i class="bi bi-bounding-box"></i> <span>Voir Voile en L</span>'
        : '<i class="bi bi-circle"></i> <span>Voir Réservoir</span>';
    }
    if (!scene) return;

    if (modelRoot) scene.remove(modelRoot);
    const built = createAssembly(id);
    modelRoot = built.root;
    if (partLabel) partLabel.textContent = built.part;

    if (wireframeMode) {
      modelRoot.traverse((c) => {
        if (c.isMesh && c.material) c.material.wireframe = true;
      });
    }
    scene.add(modelRoot);
    if (camera && controls) {
      if (id === 18 && variFormMode === 'circular') {
        camera.position.set(3.85, 4.45, 4.35);
        controls.target.set(0, 1.05, 0);
      } else if (id === 12) {
        camera.position.set(5.0, 3.45, 5.6);
        controls.target.set(0, 1.72, 0);
      } else {
        camera.position.set(4.3, 3.05, 4.9);
        controls.target.set(0.15, 1.32, 0.1);
      }
      controls.update();
    }
    if (currentExplode > 0.01) applyExplode(currentExplode);
  }

  function applyExplode(amount) {
    if (!modelRoot) return;
    modelRoot.traverse((obj) => {
      if (obj.userData && obj.userData.basePos && obj.userData.explodeOffset) {
        obj.position.copy(obj.userData.basePos).addScaledVector(obj.userData.explodeOffset, amount);
      }
    });
  }

  function resize() {
    if (!renderer || !camera) return;
    const w = mount.clientWidth;
    const h = mount.clientHeight;
    if (w > 0 && h > 0) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
  }

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    if (Math.abs(currentExplode - targetExplode) > 0.002) {
      currentExplode += (targetExplode - currentExplode) * 0.1;
      applyExplode(currentExplode);
    }
    controls.autoRotate = autoRotate;
    controls.update();
    renderer.render(scene, camera);
  }

  if (btnAuto) {
    btnAuto.addEventListener('click', () => {
      autoRotate = !autoRotate;
      btnAuto.classList.toggle('is-active', autoRotate);
      btnAuto.setAttribute('aria-pressed', String(autoRotate));
    });
  }

  if (btnExplode) {
    btnExplode.addEventListener('click', () => {
      targetExplode = targetExplode > 0.5 ? 0 : 1;
      btnExplode.classList.toggle('is-active', targetExplode > 0.5);
      btnExplode.setAttribute('aria-pressed', String(targetExplode > 0.5));
    });
  }

  if (btnWire) {
    btnWire.addEventListener('click', () => {
      wireframeMode = !wireframeMode;
      btnWire.classList.toggle('is-active', wireframeMode);
      btnWire.setAttribute('aria-pressed', String(wireframeMode));
      Object.values(mats).forEach((m) => { m.wireframe = wireframeMode; });
      mats.orangeMesh.wireframe = true;
      if (modelRoot) {
        modelRoot.traverse((c) => {
          if (c.isMesh && c.material && c.material !== mats.orangeMesh) {
            c.material.wireframe = wireframeMode;
          }
        });
      }
    });
  }

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (!camera || !controls) return;
      if (currentCatalogId === 18 && variFormMode === 'circular') {
        camera.position.set(3.85, 4.45, 4.35);
        controls.target.set(0, 1.05, 0);
      } else if (currentCatalogId === 12) {
        camera.position.set(5.0, 3.45, 5.6);
        controls.target.set(0, 1.72, 0);
      } else {
        camera.position.set(4.3, 3.05, 4.9);
        controls.target.set(0.15, 1.32, 0.1);
      }
      targetExplode = 0;
      if (btnExplode) {
        btnExplode.classList.remove('is-active');
        btnExplode.setAttribute('aria-pressed', 'false');
      }
    });
  }

  if (btnExpand && stageBox) {
    btnExpand.addEventListener('click', () => {
      const expanded = stageBox.classList.toggle('is-fullscreen');
      btnExpand.classList.toggle('is-active', expanded);
      btnExpand.innerHTML = expanded
        ? '<i class="bi bi-fullscreen-exit"></i>'
        : '<i class="bi bi-arrows-fullscreen"></i>';
      requestAnimationFrame(() => resize());
    });
  }

  if (btnVariant) {
    btnVariant.addEventListener('click', () => {
      variFormMode = variFormMode === 'circular' ? 'wall' : 'circular';
      loadModel(currentCatalogId, currentCatalogTitle);
    });
  }

  const presets = document.querySelectorAll('.acrow-3d-preset');
  presets.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-3d-id'), 10);
      if (id) {
        window.dispatchEvent(new CustomEvent('acrow:select-catalog-id', { detail: { id } }));
      }
    });
  });

  window.addEventListener('acrow:catalog-change', (e) => {
    if (e.detail && e.detail.id) {
      loadModel(e.detail.id, e.detail.title);
      presets.forEach((btn) => {
        btn.classList.toggle('is-active', parseInt(btn.getAttribute('data-3d-id'), 10) === e.detail.id);
      });
    }
  });

  const focus3DBtn = document.getElementById('kioskFocus3DBtn');
  if (stageBox) {
    ['mouseenter', 'pointerdown'].forEach((ev) => {
      stageBox.addEventListener(ev, () => {
        window.dispatchEvent(new CustomEvent('acrow:pause-kiosk-autoplay'));
      }, { passive: true });
    });
  }
  if (focus3DBtn && stageBox) {
    focus3DBtn.addEventListener('click', () => {
      stageBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      stageBox.classList.add('pulse-highlight');
      setTimeout(() => stageBox.classList.remove('pulse-highlight'), 900);
    });
  }

  try {
    buildScene();
  } catch (err) {
    mount.innerHTML = '<div style="color:#cbd5e1; padding:24px; text-align:center;">Aperçu WebGL 3D indisponible sur ce navigateur.</div>';
  }
})();
