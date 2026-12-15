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
  const sizeSelect = document.getElementById('acrow3dSizeSelect');
  const stageBox = document.getElementById('acrow3dStage');

  let renderer, scene, camera, controls, modelRoot;
  let autoRotate = true;
  let wireframeMode = false;
  let variFormMode = 'circular'; // 'circular' (Double-Face Tank) | 'detail' (Close-up Panel Module) | 'wall' (L-Corner Site)
  let techFormCatwalk = false;
  let h20Mode = 'column'; // 'column' (Square H20 + Blue Walers Column) | 'wall' (Straight Soldier Wall)
  let shorebraceMode = 'frame'; // 'frame' (High-Clearance Red Frames + Blue X-Braces under Bridge Soffit) | 'table' (CAD 2-Tower Table)
  let tunnelMode = 'staggered'; // 'staggered' (Multi-Shell CAD Render) | 'closed' (Full Twin-Shell Room Tunnel)
  let targetExplode = 0;
  let currentExplode = 0;
  let currentCatalogId = (window.__ACROW_ACTIVE_CATALOG && window.__ACROW_ACTIVE_CATALOG.id) || 1;
  let currentCatalogTitle = (window.__ACROW_ACTIVE_CATALOG && window.__ACROW_ACTIVE_CATALOG.title) || 'ACROW General Product Range';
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

  const whiteAcrowTex = makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(2, 2, s - 4, s - 4);
    for (let row = -1; row < 4; row++) {
      for (let col = -1; col < 3; col++) {
        ctx.save();
        ctx.translate(col * 145 + (row % 2) * 65, row * 95 + 48);
        ctx.rotate(-0.42);
        ctx.fillStyle = '#c8102e';
        ctx.fillRect(-38, -8, 12, 3);
        ctx.fillRect(-35, -3, 14, 3);
        ctx.fillStyle = '#1b154a';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('ACROW', -18, 2);
        ctx.font = 'bold 7px sans-serif';
        ctx.fillStyle = '#475569';
        ctx.fillText('FORMWORK TECHNOLOGY', -22, 12);
        ctx.restore();
      }
    }
  }, 2, 3);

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
    whiteAcrow: new THREE.MeshStandardMaterial({ map: whiteAcrowTex, color: 0xffffff, roughness: 0.48, metalness: 0.04 }),
    innerGray: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.55, metalness: 0.12 }),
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

    // 4. ACROW ECO-Form Panel (Exact Match to Site Photo: 5 Modular Red Panels + Silver Seam Clamps + Top Timber Catwalk + 5 Concrete Counterweight Blocks + Double Props with Silver Threaded Sleeves!)
    if (catalogId === 4) {
      addConcretePad(root, 4.8, 3.8);

      const h = 2.35;
      const pw = 0.78;
      const panelCount = 5;
      const totalW = pw * panelCount;
      const wallZ = -0.45;

      // 1. Continuous Wall of 5 Modular RED ECO-Form Panels (facing +Z toward camera)
      const wallGroup = new THREE.Group();
      for (let i = 0; i < panelCount; i++) {
        const px = -totalW / 2 + pw / 2 + i * pw;
        const p = buildPanel(pw - 0.012, h, mats.red, mats.ply, 7);
        p.rotation.y = Math.PI;
        p.position.set(px, h / 2, wallZ);
        // Vertical center sub-rib inside frame
        const midRib = box(0.026, h - 0.08, 0.078, mats.red);
        p.add(midRib);
        wallGroup.add(p);
      }

      // Silver ECO-Form wedge clamps along every vertical seam between panels
      for (let i = 1; i < panelCount; i++) {
        const sx = -totalW / 2 + i * pw;
        [0.34, 0.96, 1.58, 2.12].forEach((cy) => {
          const clamp = box(0.13, 0.048, 0.068, mats.galv);
          clamp.position.set(sx, cy, wallZ + 0.06);
          const pin = box(0.024, 0.11, 0.032, mats.galv);
          pin.position.set(sx, cy, wallZ + 0.085);
          wallGroup.add(clamp, pin);
        });
      }
      tagExplode(wallGroup, 0, 0, -0.35);
      root.add(wallGroup);

      // 2. Top Red Cantilever Walkway Brackets + Timber Planks + Guardrail Posts & Timber Rail
      const catwalk = new THREE.Group();
      const deckY = 2.08;
      for (let i = 0; i < panelCount; i++) {
        const bx = -totalW / 2 + pw / 2 + i * pw;
        const arm = box(0.038, 0.042, 0.62, mats.red);
        arm.position.set(bx, deckY - 0.025, wallZ + 0.34);
        const knee = buildStrutBetween(
          new THREE.Vector3(bx, deckY - 0.36, wallZ + 0.05),
          new THREE.Vector3(bx, deckY - 0.025, wallZ + 0.56),
          0.016,
          mats.red
        );
        const post = box(0.034, 0.92, 0.034, mats.red);
        post.position.set(bx, deckY + 0.44, wallZ + 0.64);
        catwalk.add(arm, knee, post);
      }
      const walkPlank = box(totalW + 0.12, 0.038, 0.46, mats.timber);
      walkPlank.position.set(0, deckY + 0.015, wallZ + 0.38);
      const topRail = box(totalW + 0.12, 0.12, 0.028, mats.timber);
      topRail.position.set(0, deckY + 0.84, wallZ + 0.67);
      catwalk.add(walkPlank, topRail);
      tagExplode(catwalk, 0, 0.55, 0.35);
      root.add(catwalk);

      // 3. Row of 5 Precast Concrete Anchor Blocks + Long Red Diagonal Props & Kickers with Silver Threaded Collar Sleeves
      const propsGroup = new THREE.Group();
      for (let i = 0; i < panelCount; i++) {
        const px = -totalW / 2 + pw / 2 + i * pw;
        const blockZ = 1.34;

        // Precast concrete counterweight block on ground
        const cBlock = box(0.46, 0.22, 0.42, mats.concrete);
        cBlock.position.set(px, 0.11, blockZ);
        const shoe = box(0.11, 0.025, 0.16, mats.galv);
        shoe.position.set(px, 0.23, blockZ - 0.08);
        propsGroup.add(cBlock, shoe);

        const pAnchor = new THREE.Vector3(px, 0.24, blockZ - 0.08);
        const pWallTop = new THREE.Vector3(px, 1.88, wallZ + 0.06);
        const pWallLow = new THREE.Vector3(px, 0.26, wallZ + 0.06);

        // Diagonal red telescopic prop + detailed silver threaded collar + twin handles at mid-height
        const pCollar = new THREE.Vector3().lerpVectors(pWallTop, pAnchor, 0.62);
        const pCollarTop = new THREE.Vector3().lerpVectors(pWallTop, pAnchor, 0.57);
        const pCollarBot = new THREE.Vector3().lerpVectors(pWallTop, pAnchor, 0.67);
        const rUpper = buildStrutBetween(pWallTop, pCollarTop, 0.021, mats.red);
        const rSleeve = buildStrutBetween(pCollarTop, pCollarBot, 0.032, mats.galv);
        const rLower = buildStrutBetween(pCollarBot, pAnchor, 0.017, mats.red);
        // Twin forged handles on the silver threaded collar
        const handle = box(0.16, 0.016, 0.016, mats.galv);
        handle.position.copy(pCollar);
        handle.rotation.y = 0.5;

        // Lower horizontal red kicker strut + silver threaded sleeve
        const kMidA = new THREE.Vector3().lerpVectors(pWallLow, pAnchor, 0.54);
        const kMidB = new THREE.Vector3().lerpVectors(pWallLow, pAnchor, 0.64);
        const k1 = buildStrutBetween(pWallLow, kMidA, 0.017, mats.red);
        const kSleeve = buildStrutBetween(kMidA, kMidB, 0.026, mats.galv);
        const k2 = buildStrutBetween(kMidB, pAnchor, 0.015, mats.red);

        const clevis = box(0.07, 0.06, 0.06, mats.galv);
        clevis.position.copy(pWallTop);

        propsGroup.add(rUpper, rSleeve, rLower, handle, k1, kSleeve, k2, clevis);
      }
      tagExplode(propsGroup, 0, 0, 0.68);
      root.add(propsGroup);

      // Steel rebar grid extending at far left end (matching site photo background)
      const endRebar = buildRebarCage(0.24, 0.24, 2.25, 6);
      endRebar.position.set(-totalW / 2 - 0.28, 0, wallZ);
      root.add(endRebar);

      return { root, part: '5 Panneaux rouges ECO-Form + Clames + Blocs béton + Étais à manchons' };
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

    // 6. ACROW Tech-Form System (Catalog-Faithful Render + Dynamic All Official Sizes TFP / TFCP / TFFP / TFIC)
    if (catalogId === 6) {
      const rawSpec = (sizeSelect && sizeSelect.value) || 'TFP|3.30|1.20|213.5';
      const [kind, hStr, wStr, kgStr] = rawSpec.split('|');
      const h = parseFloat(hStr) || 3.30;
      const pw = parseFloat(wStr) || 1.20;
      const kg = parseFloat(kgStr) || 213.5;

      const buildTechPanel = (w, height, frameMat = mats.red) => {
        const ribs = Math.max(2, Math.round(height / 0.34));
        const p = buildPanel(w, height, frameMat, mats.whiteAcrow, ribs);
        // Smooth inner concrete-contact steel face inside pouring cavity
        const innerSkin = box(w - 0.02, height - 0.02, 0.008, mats.innerGray);
        innerSkin.position.z = 0.052;
        p.add(innerSkin);
        // Vertical internal ribs based on panel width
        const vCols = w >= 2.0 ? [-w * 0.25, 0, w * 0.25] : (w >= 0.78 ? [0] : []);
        vCols.forEach((vx) => {
          const vRib = box(0.032, height - 0.08, 0.085, frameMat);
          vRib.position.x = vx;
          p.add(vRib);
        });
        return p;
      };

      const addPushPullProps = (xs, wallH, wallZ) => {
        const propsGroup = new THREE.Group();
        const topAnchorY = Math.min(wallH - 0.22, wallH * 0.80);
        const lowAnchorY = Math.max(0.20, Math.min(0.42, wallH * 0.22));
        const shoeZ = wallZ + Math.max(0.85, wallH * 0.54);
        xs.forEach((px) => {
          const pFloor = new THREE.Vector3(px, 0.02, shoeZ);
          const pTopWall = new THREE.Vector3(px, topAnchorY, wallZ);
          const pLowWall = new THREE.Vector3(px, lowAnchorY, wallZ);

          const pTopSplit = new THREE.Vector3().lerpVectors(pTopWall, pFloor, 0.22);
          const pBotSplit = new THREE.Vector3().lerpVectors(pTopWall, pFloor, 0.78);
          propsGroup.add(
            buildStrutBetween(pTopWall, pTopSplit, 0.017, mats.galv),
            buildStrutBetween(pTopSplit, pBotSplit, 0.024, mats.red),
            buildStrutBetween(pBotSplit, pFloor, 0.017, mats.galv)
          );

          const kSplitA = new THREE.Vector3().lerpVectors(pLowWall, pFloor, 0.18);
          const kSplitB = new THREE.Vector3().lerpVectors(pLowWall, pFloor, 0.80);
          propsGroup.add(
            buildStrutBetween(pLowWall, kSplitA, 0.015, mats.galv),
            buildStrutBetween(kSplitA, kSplitB, 0.021, mats.red),
            buildStrutBetween(kSplitB, pFloor, 0.015, mats.galv)
          );

          const topClevis = box(0.075, 0.075, 0.065, mats.galv);
          topClevis.position.copy(pTopWall);
          const lowClevis = box(0.075, 0.075, 0.065, mats.galv);
          lowClevis.position.copy(pLowWall);
          const shoe = box(0.14, 0.026, 0.22, mats.galv);
          shoe.position.set(px, 0.013, shoeZ);
          propsGroup.add(topClevis, lowClevis, shoe);
        });
        tagExplode(propsGroup, 0, 0, 0.65);
        root.add(propsGroup);
      };

      const padW = Math.max(3.6, pw * 2.4 + 1.4);
      const padD = Math.max(3.4, h * 1.15 + 1.1);
      addConcretePad(root, padW, padD);

      if (kind === 'TFCP') {
        // 4-sided Enclosed Column Panel Shutter Assembly (TFCP)
        const half = pw / 2 + 0.055;
        const faces = [
          { x: 0, z: half, ry: Math.PI },
          { x: 0, z: -half, ry: 0 },
          { x: half, z: 0, ry: -Math.PI / 2 },
          { x: -half, z: 0, ry: Math.PI / 2 }
        ];
        faces.forEach((f) => {
          const p = buildTechPanel(pw + 0.11, h, mats.red);
          p.rotation.y = f.ry;
          p.position.set(f.x, h / 2, f.z);
          tagExplode(p, f.x * 0.45, 0, f.z * 0.45);
          root.add(p);
        });
        // Corner tie bolts & nuts along column corners
        const boltLevels = h >= 2.0 ? [0.35, h * 0.5, h - 0.35] : [h * 0.28, h * 0.72];
        boltLevels.forEach((by) => {
          [[-half - 0.05, -half - 0.05], [half + 0.05, -half - 0.05], [-half - 0.05, half + 0.05], [half + 0.05, half + 0.05]].forEach(([cx, cz]) => {
            const nut = cyl(0.036, 0.036, 0.035, mats.galv, 10);
            nut.position.set(cx, by, cz);
            root.add(nut);
          });
        });
        if (h >= 1.0) addPushPullProps([-pw * 0.28, pw * 0.28], h, half + 0.08);
        return { root, part: `TFCP ${h.toFixed(2)}×${pw.toFixed(2)} m (${kg.toFixed(1)} kg) · Coffrage Poteau 4 faces + Étais PPS` };
      }

      if (kind === 'TFIC') {
        // Internal Corner Panel Assembly (TFIC 0.30×0.30 + flanking TFP panels)
        const wingW = 0.90;
        const cArm = buildTechPanel(0.30, h, mats.red);
        cArm.rotation.y = Math.PI;
        cArm.position.set(-0.15, h / 2, 0.15);
        const cArm2 = buildTechPanel(0.30, h, mats.red);
        cArm2.rotation.y = Math.PI / 2;
        cArm2.position.set(0.15, h / 2, -0.15);
        const wingX = buildTechPanel(wingW, h, mats.red);
        wingX.rotation.y = Math.PI;
        wingX.position.set(-0.30 - wingW / 2 - 0.01, h / 2, 0.15);
        const wingZ = buildTechPanel(wingW, h, mats.red);
        wingZ.rotation.y = Math.PI / 2;
        wingZ.position.set(0.15, h / 2, -0.30 - wingW / 2 - 0.01);
        root.add(cArm, cArm2, wingX, wingZ);
        addPushPullProps([-0.75, 0.0], h, 0.21);
        return { root, part: `TFIC Angle Intérieur ${h.toFixed(2)}×0.30×0.30 m (${kg.toFixed(1)} kg) · Voile en L + Étais PPS` };
      }

      // Standard Wall (TFP) or Filler Wall (TFFP)
      const isFiller = kind === 'TFFP';
      const singleWide = !isFiller && pw >= 2.0;
      const totalW = isFiller ? (0.90 * 2 + pw + 0.02) : (singleWide ? pw : pw * 2 + 0.01);

      const frontGroup = new THREE.Group();
      const rearGroup = new THREE.Group();
      if (isFiller) {
        const fL = buildTechPanel(0.90, h);
        fL.rotation.y = Math.PI;
        fL.position.set(-(pw / 2 + 0.45 + 0.01), h / 2, 0.16);
        const fMid = buildTechPanel(pw, h, mats.red);
        fMid.rotation.y = Math.PI;
        fMid.position.set(0, h / 2, 0.16);
        const fR = buildTechPanel(0.90, h);
        fR.rotation.y = Math.PI;
        fR.position.set(pw / 2 + 0.45 + 0.01, h / 2, 0.16);
        frontGroup.add(fL, fMid, fR);

        const bL = buildTechPanel(0.90, h);
        bL.position.set(-(pw / 2 + 0.45 + 0.01), h / 2, -0.16);
        const bMid = buildTechPanel(pw, h, mats.red);
        bMid.position.set(0, h / 2, -0.16);
        const bR = buildTechPanel(0.90, h);
        bR.position.set(pw / 2 + 0.45 + 0.01, h / 2, -0.16);
        rearGroup.add(bL, bMid, bR);
      } else if (singleWide) {
        const fOne = buildTechPanel(pw, h);
        fOne.rotation.y = Math.PI;
        fOne.position.set(0, h / 2, 0.16);
        frontGroup.add(fOne);

        const bOne = buildTechPanel(pw, h);
        bOne.position.set(0, h / 2, -0.16);
        rearGroup.add(bOne);
      } else {
        const fL = buildTechPanel(pw, h);
        fL.rotation.y = Math.PI;
        fL.position.set(-pw / 2 - 0.005, h / 2, 0.16);
        const fR = buildTechPanel(pw, h);
        fR.rotation.y = Math.PI;
        fR.position.set(pw / 2 + 0.005, h / 2, 0.16);
        frontGroup.add(fL, fR);

        const bL = buildTechPanel(pw, h);
        bL.position.set(-pw / 2 - 0.005, h / 2, -0.16);
        const bR = buildTechPanel(pw, h);
        bR.position.set(pw / 2 + 0.005, h / 2, -0.16);
        rearGroup.add(bL, bR);
      }

      // Silver TFC alignment wedge clamps along joints
      const clampYs = h >= 2.0 ? [h * 0.14, h * 0.40, h * 0.66, h * 0.90] : [h * 0.26, h * 0.74];
      const seamXs = isFiller ? [-pw / 2 - 0.005, pw / 2 + 0.005] : (singleWide ? [-pw * 0.47, pw * 0.47] : [0]);
      clampYs.forEach((cy) => {
        seamXs.forEach((sx) => {
          const clamp = box(0.15, 0.065, 0.075, mats.galv);
          clamp.position.set(sx, cy, 0.22);
          const wedge = box(0.028, 0.105, 0.04, mats.galv);
          wedge.position.set(sx, cy, 0.24);
          frontGroup.add(clamp, wedge);
        });
      });

      tagExplode(frontGroup, 0, 0, 0.45);
      tagExplode(rearGroup, 0, 0, -0.45);
      root.add(frontGroup, rearGroup);

      // Tie rods DW 16 + round wing-nut anchor plates passing through both panels
      const tieXs = singleWide ? [-0.85, 0, 0.85] : (totalW >= 1.1 ? [-totalW * 0.26, totalW * 0.26] : [0]);
      const tieYs = h >= 2.0 ? [h * 0.18, h * 0.50, h * 0.82] : (h >= 0.85 ? [h * 0.28, h * 0.72] : [h * 0.50]);
      tieXs.forEach((tx) => {
        tieYs.forEach((ty) => {
          const rod = cyl(0.011, 0.011, 0.52, mats.galv, 10);
          rod.rotation.x = Math.PI / 2;
          rod.position.set(tx, ty, 0);
          const nutF = cyl(0.044, 0.044, 0.025, mats.galv, 12);
          nutF.rotation.x = Math.PI / 2;
          nutF.position.set(tx, ty, 0.23);
          const nutB = cyl(0.044, 0.044, 0.025, mats.galv, 12);
          nutB.rotation.x = Math.PI / 2;
          nutB.position.set(tx, ty, -0.23);
          root.add(rod, nutF, nutB);
        });
      });

      // Optional Timber Pouring Walkway when toggled via Variant button
      if (techFormCatwalk && h >= 1.5) {
        const catwalk = new THREE.Group();
        const deckY = h - 0.36;
        const cw = Math.max(1.2, totalW);
        [-cw * 0.36, 0, cw * 0.36].forEach((bx) => {
          const arm = box(0.045, 0.05, 0.78, mats.red);
          arm.position.set(bx, deckY - 0.03, 0.58);
          const knee = buildStrutBetween(new THREE.Vector3(bx, deckY - 0.44, 0.21), new THREE.Vector3(bx, deckY - 0.03, 0.82), 0.020, mats.red);
          const post = box(0.040, 1.02, 0.040, mats.red);
          post.position.set(bx, deckY + 0.48, 0.94);
          catwalk.add(arm, knee, post);
        });
        const walkPlank = box(cw + 0.12, 0.042, 0.62, mats.timber);
        walkPlank.position.set(0, deckY + 0.018, 0.62);
        [deckY + 0.52, deckY + 0.92].forEach((by) => {
          const board = box(cw + 0.12, 0.16, 0.032, mats.timber);
          board.position.set(0, by, 0.97);
          catwalk.add(board);
        });
        catwalk.add(walkPlank);
        tagExplode(catwalk, 0, 0.55, 0.45);
        root.add(catwalk);
      }

      // 2 Double-Strut Push-Pull Props (PPS)
      const propSpan = Math.max(0.22, totalW * 0.28);
      addPushPullProps([-propSpan, propSpan], h, 0.21);

      const labelType = isFiller ? 'TFFP Compensation' : 'TFP Panneau Voile';
      return {
        root,
        part: `${labelType} ${h.toFixed(2)}×${pw.toFixed(2)} m (${kg.toFixed(1)} kg) · Toile blanche ACROW + TFC + Étais PPS`
      };
    }

    // 7. ACROW H-20 & Soldier (Exact Match to CAD Render: Square Hollow Plywood Column + Vertical Yellow H20 Beams + 3 Blue Twin-Channel Steel Walers + Rear Red Pouring Platform + 3 Full Silver Double Push-Pull Props)
    if (catalogId === 7) {
      if (h20Mode === 'wall') {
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
        return { root, part: 'Voile H20 & Soldier · Poutrelles H20 jaunes + Filières bleues + Passerelle' };
      }

      addConcretePad(root, 4.2, 4.2);

      // Hollow Square Phenolic Plywood Column Shaft (open pouring cavity at top)
      const colH = 3.22;
      const boxW = 0.78;
      const plyThick = 0.028;
      const shaftGroup = new THREE.Group();
      const lightPlyMat = new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.62, metalness: 0.04 });
      [
        { w: boxW, d: plyThick, x: 0, z: boxW / 2 - plyThick / 2 },
        { w: boxW, d: plyThick, x: 0, z: -boxW / 2 + plyThick / 2 },
        { w: plyThick, d: boxW - plyThick * 2, x: boxW / 2 - plyThick / 2, z: 0 },
        { w: plyThick, d: boxW - plyThick * 2, x: -boxW / 2 + plyThick / 2, z: 0 }
      ].forEach((p) => {
        const wall = box(p.w, colH, p.d, lightPlyMat);
        wall.position.set(p.x, colH / 2, p.z);
        shaftGroup.add(wall);
      });
      root.add(shaftGroup);

      // Helper for Vertical H20 Beam oriented radially outward around the 4 column faces
      const makeVerticalH20 = (len) => {
        const wrap = new THREE.Group();
        const beam = buildH20(len);
        beam.rotation.z = Math.PI / 2;
        beam.rotation.order = 'YXZ';
        beam.rotation.y = Math.PI / 2;
        wrap.add(beam);
        return wrap;
      };

      // Vertical Yellow H20 Timber Girders packed around all 4 sides (radial orientation showing web + yellow flanges)
      const beamsGroup = new THREE.Group();
      const beamH = 3.04;
      const radialFace = boxW / 2 + 0.10;
      const offsets = [-0.26, 0, 0.26];
      [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rotY) => {
        const sideG = new THREE.Group();
        sideG.rotation.y = rotY;
        offsets.forEach((ox) => {
          const vb = makeVerticalH20(beamH);
          vb.position.set(ox, beamH / 2 + 0.03, radialFace);
          sideG.add(vb);
        });
        // Diagonal corner yellow H20 beam accent
        const cornerB = makeVerticalH20(beamH);
        cornerB.rotation.y = Math.PI / 4;
        cornerB.position.set(boxW / 2 + 0.06, beamH / 2 + 0.03, boxW / 2 + 0.06);
        sideG.add(cornerB);

        // Silver Crane Lifting Loop + Strap near top of each face
        const strap = box(0.042, 0.36, 0.012, mats.galv);
        strap.position.set(0.16, colH - 0.18, boxW / 2 + 0.015);
        const shackle = cyl(0.026, 0.026, 0.014, mats.galv, 14);
        shackle.rotation.x = Math.PI / 2;
        shackle.position.set(0.16, colH + 0.07, boxW / 2 + 0.015);
        sideG.add(strap, shackle);

        beamsGroup.add(sideG);
      });
      tagExplode(beamsGroup, 0, 0.18, 0);
      root.add(beamsGroup);

      // 3 Levels of Cobalt Blue Twin-Channel Steel Walers wrapping all 4 sides + protruding ends
      const walersGroup = new THREE.Group();
      const walerOffset = boxW / 2 + 0.23;
      const walerLen = 1.24;
      const walerLevels = [0.42, 1.48, 2.48];
      walerLevels.forEach((wy) => {
        [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rotY) => {
          const wSide = new THREE.Group();
          wSide.rotation.y = rotY;
          [-0.034, 0.034].forEach((dy) => {
            const rail = box(walerLen, 0.034, 0.046, mats.cobalt);
            rail.position.set(0, wy + dy, walerOffset);
            wSide.add(rail);
          });
          // Sleek galvanized corner clamp plate + diagonal corner tie bolt
          const cornerPlate = box(0.09, 0.10, 0.08, mats.galv);
          cornerPlate.position.set(walerOffset - 0.01, wy, walerOffset);
          const tieBolt = cyl(0.011, 0.011, 0.36, mats.galv, 10);
          tieBolt.rotation.z = Math.PI / 2;
          tieBolt.rotation.y = -Math.PI / 4;
          tieBolt.position.set(walerOffset - 0.10, wy, walerOffset - 0.10);
          wSide.add(cornerPlate, tieBolt);
          walersGroup.add(wSide);
        });
      });
      tagExplode(walersGroup, 0, 0, 0.32);
      root.add(walersGroup);

      // Rear Red Cantilever Pouring Platform + Yellow Timber Guardrails (top-left silhouette)
      const platGroup = new THREE.Group();
      const platY = 2.66;
      [-0.24, 0.24].forEach((bx) => {
        const arm = box(0.045, 0.045, 0.68, mats.red);
        arm.position.set(bx, platY, -walerOffset - 0.34);
        const knee = buildStrutBetween(
          new THREE.Vector3(bx, platY - 0.44, -walerOffset),
          new THREE.Vector3(bx, platY, -walerOffset - 0.56),
          0.018,
          mats.red
        );
        const post = box(0.042, 1.06, 0.042, mats.red);
        post.position.set(bx, platY + 0.53, -walerOffset - 0.64);
        platGroup.add(arm, knee, post);
      });
      const walkDeck = box(0.76, 0.038, 0.52, mats.timber);
      walkDeck.position.set(0, platY + 0.025, -walerOffset - 0.38);
      [platY + 0.56, platY + 0.96].forEach((gy) => {
        const rail = box(0.84, 0.11, 0.032, mats.timber);
        rail.position.set(0, gy, -walerOffset - 0.66);
        platGroup.add(rail);
      });
      platGroup.add(walkDeck);
      tagExplode(platGroup, 0, 0.45, -0.45);
      root.add(platGroup);

      // 3 Full Silver Galvanized Telescopic Double-Strut Push-Pull Props splayed around base
      const propsGroup = new THREE.Group();
      [
        { attach: new THREE.Vector3(-walerOffset - 0.04, 2.48, 0.22), low: new THREE.Vector3(-walerOffset - 0.04, 0.42, 0.22), foot: new THREE.Vector3(-1.62, 0.02, 1.22) },
        { attach: new THREE.Vector3(-0.22, 2.48, walerOffset + 0.04), low: new THREE.Vector3(-0.22, 0.42, walerOffset + 0.04), foot: new THREE.Vector3(-1.22, 0.02, 1.68) },
        { attach: new THREE.Vector3(walerOffset + 0.04, 2.48, 0.22), low: new THREE.Vector3(walerOffset + 0.04, 0.42, 0.22), foot: new THREE.Vector3(1.62, 0.02, 1.22) }
      ].forEach((pr) => {
        const upperOuter = new THREE.Vector3().lerpVectors(pr.attach, pr.foot, 0.52);
        propsGroup.add(
          buildStrutBetween(pr.attach, upperOuter, 0.022, mats.alu),
          buildStrutBetween(upperOuter, pr.foot, 0.016, mats.galv),
          buildStrutBetween(pr.low, pr.foot, 0.016, mats.galv)
        );
        const shoe = box(0.15, 0.028, 0.24, mats.galv);
        shoe.position.set(pr.foot.x, 0.014, pr.foot.z);
        shoe.lookAt(0, 0.014, 0);
        propsGroup.add(shoe);
      });
      tagExplode(propsGroup, 0, 0, 0.55);
      root.add(propsGroup);

      return { root, part: 'Poteau H20 · Poutrelles H20 jaunes + 3 Filières doubles bleues + Passerelle + 3 Étais argent' };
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

    // 12. ACROW Ring-Lock Shoring (Exact Match to Official ACROW Ring-Lock CAD Render: 2x1 Bay Galvanized Tower, Continuous Rosettes, Base Screw Jacks, Wedge Heads, X-Diagonals, U-Heads & Red Twin-Channel Steel Beam Grid)
    if (catalogId === 12) {
      addConcretePad(root, 4.0, 2.8);

      const xs = [-1.05, 0, 1.05];
      const zs = [-0.58, 0.58];
      const tiers = [0.28, 1.14, 2.00, 2.86];
      const allRosettes = [0.28, 0.71, 1.14, 1.57, 2.00, 2.43, 2.86];
      const postH = 2.82;

      // 1. 6 Vertical Galvanized Standards with Base Screw Jacks, Continuous 50cm Rosettes & Top U-Heads
      const standardsGroup = new THREE.Group();
      xs.forEach((x) => {
        zs.forEach((z) => {
          const leg = new THREE.Group();
          const base = box(0.15, 0.02, 0.15, mats.galv);
          base.position.set(x, 0.01, z);
          const spindle = cyl(0.019, 0.019, 0.22, mats.galv, 10);
          spindle.position.set(x, 0.12, z);
          const wingNut = cyl(0.042, 0.042, 0.028, mats.dark, 12);
          wingNut.position.set(x, 0.14, z);
          const post = cyl(0.027, 0.027, postH, mats.galv, 12);
          post.position.set(x, 0.18 + postH / 2, z);
          leg.add(base, spindle, wingNut, post);

          // Continuous Rosette Discs every ~43cm along standard
          allRosettes.forEach((ry) => {
            const disc = cyl(0.066, 0.066, 0.015, mats.galv, 16);
            disc.position.set(x, ry, z);
            const hub = cyl(0.035, 0.035, 0.024, mats.dark, 12);
            hub.position.set(x, ry, z);
            leg.add(disc, hub);
          });

          // Top U-Head Jack cradling the primary red steel channels
          const uStem = cyl(0.019, 0.019, 0.16, mats.galv, 10);
          uStem.position.set(x, 3.04, z);
          const uNut = cyl(0.040, 0.040, 0.025, mats.dark, 10);
          uNut.position.set(x, 3.01, z);
          const uBase = box(0.14, 0.022, 0.16, mats.galv);
          uBase.position.set(x, 3.10, z);
          const uF = box(0.14, 0.09, 0.02, mats.galv); uF.position.set(x, 3.15, z + 0.07);
          const uB = box(0.14, 0.09, 0.02, mats.galv); uB.position.set(x, 3.15, z - 0.07);
          leg.add(uStem, uNut, uBase, uF, uB);

          tagExplode(leg, x * 0.2, 0, z * 0.22);
          standardsGroup.add(leg);
        });
      });
      root.add(standardsGroup);

      // 2. Ledgers, Transoms, Wedge Heads & Full 3-Lift Galvanized Node-to-Node Diagonal Braces
      const bracingGroup = new THREE.Group();
      function addLedger(p1, p2) {
        const bar = buildStrutBetween(p1, p2, 0.020, mats.galv);
        bracingGroup.add(bar);
        [0.05, 0.95].forEach((t) => {
          const pt = new THREE.Vector3().lerpVectors(p1, p2, t);
          const head = box(0.045, 0.045, 0.045, mats.dark);
          head.position.copy(pt);
          const pin = box(0.014, 0.072, 0.014, mats.galv);
          pin.position.set(pt.x, pt.y + 0.01, pt.z);
          bracingGroup.add(head, pin);
        });
      }

      tiers.forEach((y) => {
        for (let i = 0; i < xs.length - 1; i++) {
          zs.forEach((z) => {
            addLedger(new THREE.Vector3(xs[i], y, z), new THREE.Vector3(xs[i + 1], y, z));
          });
        }
        xs.forEach((x) => {
          addLedger(new THREE.Vector3(x, y, zs[0]), new THREE.Vector3(x, y, zs[1]));
        });
      });

      // Full zigzag/X diagonal bracing across all 3 vertical lifts on front, back, left, center & right faces
      for (let t = 0; t < tiers.length - 1; t++) {
        const y0 = tiers[t];
        const y1 = tiers[t + 1];
        zs.forEach((z) => {
          const d1 = buildStrutBetween(new THREE.Vector3(xs[0], y0, z), new THREE.Vector3(xs[1], y1, z), 0.017, mats.galv);
          const d2 = buildStrutBetween(new THREE.Vector3(xs[1], y1, z), new THREE.Vector3(xs[2], y0, z), 0.017, mats.galv);
          const d3 = buildStrutBetween(new THREE.Vector3(xs[0], y1, z), new THREE.Vector3(xs[1], y0, z), 0.017, mats.galv);
          const d4 = buildStrutBetween(new THREE.Vector3(xs[1], y0, z), new THREE.Vector3(xs[2], y1, z), 0.017, mats.galv);
          bracingGroup.add(d1, d2, d3, d4);
        });
        xs.forEach((x) => {
          const ds1 = buildStrutBetween(new THREE.Vector3(x, y0, zs[0]), new THREE.Vector3(x, y1, zs[1]), 0.017, mats.galv);
          const ds2 = buildStrutBetween(new THREE.Vector3(x, y1, zs[0]), new THREE.Vector3(x, y0, zs[1]), 0.017, mats.galv);
          bracingGroup.add(ds1, ds2);
        });
      }
      tagExplode(bracingGroup, 0, 0.25, 0);
      root.add(bracingGroup);

      // 3. Primary & Secondary RED Twin-Channel Steel Beams (Exact Match to Official Ring-Lock Render!)
      const beamsGroup = new THREE.Group();
      // 2 Primary longitudinal red twin-channel waler beams cradling inside the U-heads
      zs.forEach((z) => {
        [-0.032, 0.032].forEach((dz) => {
          const pri = box(2.56, 0.11, 0.038, mats.red);
          pri.position.set(0, 3.165, z + dz);
          beamsGroup.add(pri);
        });
        // Spacer bolts along primary channels
        [-0.95, -0.45, 0, 0.45, 0.95].forEach((bx) => {
          const spacer = box(0.03, 0.06, 0.09, mats.dark);
          spacer.position.set(bx, 3.165, z);
          beamsGroup.add(spacer);
        });
      });

      // 8 Secondary transverse red twin-channel steel beams crossing the top
      for (let i = 0; i < 8; i++) {
        const sx = -1.14 + (i * 2.28) / 7;
        [-0.025, 0.025].forEach((dx) => {
          const sec = box(0.032, 0.095, 1.56, mats.red);
          sec.position.set(sx + dx, 3.27, 0);
          beamsGroup.add(sec);
        });
        // End splice plates
        [-0.72, 0.72].forEach((ez) => {
          const bolt = box(0.09, 0.05, 0.03, mats.dark);
          bolt.position.set(sx, 3.27, ez);
          beamsGroup.add(bolt);
        });
      }
      tagExplode(beamsGroup, 0, 0.72, 0);
      root.add(beamsGroup);

      return { root, part: 'Tour Ring-Lock 2 travées : Vérins + Rosaces + Diagonales X + Filières doubles rouges' };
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

    // 14. ACROW Shorebrace Table Form / Shore Brace Frame (Default 'frame' matches Real Site Bridge Photo: Tall Red Frames + Blue Diagonal X-Braces + Silver Base Tie Tubes + Blue Primary Girders + Dense Yellow H20 Grid + Bridge Deck)
    if (catalogId === 14) {
      if (shorebraceMode === 'frame') {
        addConcretePad(root, 5.4, 3.8);

        const xs = [-1.44, -0.48, 0.48, 1.44];
        const zs = [-0.84, 0, 0.84];
        const legBaseY = 0.22;
        const legH = 2.86;
        const topY = legBaseY + legH; // 3.08

        // 1. Galvanized Base Screw Jacks + Silver Horizontal Base Runner Tubes + Top U-Heads
        const framesGroup = new THREE.Group();
        xs.forEach((x) => {
          zs.forEach((z) => {
            const plate = box(0.14, 0.02, 0.14, mats.galv); plate.position.set(x, 0.01, z);
            const spindle = cyl(0.016, 0.016, 0.24, mats.galv, 10); spindle.position.set(x, 0.12, z);
            const nut = cyl(0.036, 0.036, 0.022, mats.galv, 10); nut.position.set(x, 0.15, z);
            const post = cyl(0.024, 0.024, legH, mats.red, 10); post.position.set(x, legBaseY + legH / 2, z);

            const uStem = cyl(0.016, 0.016, 0.16, mats.galv, 10); uStem.position.set(x, topY + 0.06, z);
            const uBase = box(0.13, 0.02, 0.14, mats.galv); uBase.position.set(x, topY + 0.12, z);
            const uF = box(0.13, 0.08, 0.018, mats.galv); uF.position.set(x, topY + 0.165, z + 0.06);
            const uB = box(0.13, 0.08, 0.018, mats.galv); uB.position.set(x, topY + 0.165, z - 0.06);
            framesGroup.add(plate, spindle, nut, post, uStem, uBase, uF, uB);
          });

          // Red Horizontal Ladder Rungs & Vertical Frame Ties along Z per tower bent
          [0.36, 0.90, 1.44, 1.98, 2.52, 3.02].forEach((ry) => {
            framesGroup.add(
              buildStrutBetween(new THREE.Vector3(x, ry, zs[0]), new THREE.Vector3(x, ry, zs[1]), 0.016, mats.red),
              buildStrutBetween(new THREE.Vector3(x, ry, zs[1]), new THREE.Vector3(x, ry, zs[2]), 0.016, mats.red)
            );
          });
        });

        // Longitudinal horizontal red ledgers & galvanized lower base runner tubes
        zs.forEach((z) => {
          framesGroup.add(
            buildStrutBetween(new THREE.Vector3(xs[0] - 0.18, 0.22, z), new THREE.Vector3(xs[3] + 0.18, 0.22, z), 0.017, mats.galv)
          );
          [0.90, 1.98, 3.02].forEach((ry) => {
            framesGroup.add(
              buildStrutBetween(new THREE.Vector3(xs[0], ry, z), new THREE.Vector3(xs[3], ry, z), 0.015, mats.red)
            );
          });
        });
        // Diagonal silver bracing tubes at the base + mid height (exact site runner tubes visible in photo)
        framesGroup.add(
          buildStrutBetween(new THREE.Vector3(xs[0] - 0.15, 0.30, 0.92), new THREE.Vector3(xs[3] + 0.15, 0.30, 0.92), 0.017, mats.galv),
          buildStrutBetween(new THREE.Vector3(xs[0] - 0.20, 1.65, 0.88), new THREE.Vector3(xs[3] + 0.12, 0.92, 0.88), 0.017, mats.galv)
        );
        tagExplode(framesGroup, 0, -0.1, 0);
        root.add(framesGroup);

        // 2. Signature COBALT BLUE Diagonal Cross-Braces (3 tiers tall across both X & Z bays!)
        const bracesGroup = new THREE.Group();
        const lifts = [[0.36, 1.24], [1.24, 2.13], [2.13, 3.02]];
        // Across X bays on front, mid, rear rows
        for (let i = 0; i < xs.length - 1; i++) {
          zs.forEach((z) => {
            lifts.forEach(([y0, y1]) => {
              bracesGroup.add(
                buildStrutBetween(new THREE.Vector3(xs[i], y0, z), new THREE.Vector3(xs[i + 1], y1, z), 0.014, mats.cobalt),
                buildStrutBetween(new THREE.Vector3(xs[i + 1], y0, z), new THREE.Vector3(xs[i], y1, z), 0.014, mats.cobalt)
              );
            });
          });
        }
        // Across Z bays on outer frames
        xs.forEach((x) => {
          lifts.forEach(([y0, y1]) => {
            bracesGroup.add(
              buildStrutBetween(new THREE.Vector3(x, y0, zs[0]), new THREE.Vector3(x, y1, zs[1]), 0.013, mats.cobalt),
              buildStrutBetween(new THREE.Vector3(x, y1, zs[0]), new THREE.Vector3(x, y0, zs[1]), 0.013, mats.cobalt),
              buildStrutBetween(new THREE.Vector3(x, y0, zs[1]), new THREE.Vector3(x, y1, zs[2]), 0.013, mats.cobalt),
              buildStrutBetween(new THREE.Vector3(x, y1, zs[1]), new THREE.Vector3(x, y0, zs[2]), 0.013, mats.cobalt)
            );
          });
        });
        tagExplode(bracesGroup, 0, 0, 0.45);
        root.add(bracesGroup);

        // 3. Dark Cobalt/Navy Blue Twin-Channel Primary Girders + Dense Yellow H20 Grid
        const deckForm = new THREE.Group();
        zs.forEach((z) => {
          [-0.032, 0.032].forEach((dz) => {
            const steelBeam = box(3.45, 0.14, 0.045, mats.cobalt);
            steelBeam.position.set(0, topY + 0.21, z + dz);
            deckForm.add(steelBeam);
          });
        });
        for (let i = 0; i < 14; i++) {
          const bx = -1.62 + (i * 3.24) / 13;
          const h20 = buildH20(2.22);
          h20.rotation.y = Math.PI / 2;
          h20.position.set(bx, topY + 0.38, 0);
          deckForm.add(h20);
        }
        tagExplode(deckForm, 0, 0.45, 0);
        root.add(deckForm);

        // 4. Cantilever Concrete Bridge Soffit Slab & Left Abutment Wall Context
        const concreteDeck = new THREE.Group();
        const soffit = box(3.65, 0.18, 2.35, mats.concrete);
        soffit.position.set(-0.08, topY + 0.58, 0);
        const abutment = box(0.28, topY + 0.65, 2.85, mats.concrete);
        abutment.position.set(-2.22, (topY + 0.65) / 2, 0);
        concreteDeck.add(soffit, abutment);
        tagExplode(concreteDeck, 0, 0.85, 0);
        root.add(concreteDeck);

        return { root, part: 'Shore Brace Frame · Cadres rouges 3 niveaux + Croisillons bleus + H20 jaunes + Tablier béton' };
      }

      addConcretePad(root, 4.0, 3.2);

      const towerCenters = [-0.68, 0.68];
      const frameHalfW = 0.34; // Ladder frame width along Z? Wait: frames run along X or Z! In photo, ladder rungs span across Z (-0.82..+0.82) at X = -1.02, -0.34, +0.34, +1.02, OR rungs span along X (-1.02..-0.34) & (+0.34..+1.02) and X-braces span along Z!
      // Looking closely at the photo:
      // - The 2 primary yellow beams run across the FRONT (along X) resting on 4 U-heads each!
      // - Between leg pairs (-1.02 & -0.34) and (+0.34 & +1.02) are the horizontal ladder rungs + X-braces facing the front!
      // - Along the depth (Z = -0.82 to +0.82), diagonal X-braces connect front & rear frames!
      const zs = [-0.82, 0.82];
      const rungYs = [0.28, 0.78, 1.28, 1.78, 2.28, 2.78];
      const legH = 2.68;

      const towersGroup = new THREE.Group();
      towerCenters.forEach((cx) => {
        const lx = [cx - frameHalfW, cx + frameHalfW];
        const tower = new THREE.Group();

        // 4 Vertical Red Legs per tower with Galvanized Base Screw Jacks & Top U-Heads
        lx.forEach((x) => {
          zs.forEach((z) => {
            const plate = box(0.15, 0.02, 0.15, mats.galv);
            plate.position.set(x, 0.01, z);
            const spindle = cyl(0.018, 0.018, 0.22, mats.galv, 10);
            spindle.position.set(x, 0.12, z);
            const wingNut = cyl(0.042, 0.042, 0.025, mats.galv, 10);
            wingNut.position.set(x, 0.14, z);
            const leg = cyl(0.026, 0.026, legH, mats.red, 12);
            leg.position.set(x, 0.18 + legH / 2, z);

            // Top galvanized U-Head jack
            const uStem = cyl(0.018, 0.018, 0.18, mats.galv, 10);
            uStem.position.set(x, 2.94, z);
            const uNut = cyl(0.038, 0.038, 0.025, mats.galv, 10);
            uNut.position.set(x, 2.90, z);
            const uBase = box(0.14, 0.022, 0.16, mats.galv);
            uBase.position.set(x, 3.01, z);
            const uF = box(0.14, 0.09, 0.02, mats.galv); uF.position.set(x, 3.06, z + 0.07);
            const uB = box(0.14, 0.09, 0.02, mats.galv); uB.position.set(x, 3.06, z - 0.07);

            tower.add(plate, spindle, wingNut, leg, uStem, uNut, uBase, uF, uB);
          });
        });

        // Front & Rear Red Ladder Frames (horizontal rungs + mid horizontal tie bars)
        zs.forEach((z) => {
          rungYs.forEach((ry, idx) => {
            const rung = buildStrutBetween(
              new THREE.Vector3(lx[0], ry, z),
              new THREE.Vector3(lx[1], ry, z),
              0.018,
              mats.red
            );
            tower.add(rung);
            // Welded red gusset bracket bar on alternating levels (visible in photo)
            if (idx === 1 || idx === 3) {
              const gusset = box(0.32, 0.045, 0.035, mats.red);
              gusset.position.set(cx, ry + 0.12, z);
              tower.add(gusset);
            }
          });
          // X-Diagonal braces across front & rear of each tower (2 tall lifts)
          [[0.28, 1.53], [1.53, 2.78]].forEach(([y0, y1]) => {
            const d1 = buildStrutBetween(new THREE.Vector3(lx[0], y0, z), new THREE.Vector3(lx[1], y1, z), 0.014, mats.red);
            const d2 = buildStrutBetween(new THREE.Vector3(lx[1], y0, z), new THREE.Vector3(lx[0], y1, z), 0.014, mats.red);
            tower.add(d1, d2);
          });
        });

        // Side Depth X-Bracing along Z (-0.82 to +0.82)
        lx.forEach((x) => {
          [[0.28, 1.53], [1.53, 2.78]].forEach(([y0, y1]) => {
            const dz1 = buildStrutBetween(new THREE.Vector3(x, y0, zs[0]), new THREE.Vector3(x, y1, zs[1]), 0.014, mats.red);
            const dz2 = buildStrutBetween(new THREE.Vector3(x, y1, zs[0]), new THREE.Vector3(x, y0, zs[1]), 0.014, mats.red);
            const hTie = buildStrutBetween(new THREE.Vector3(x, y1, zs[0]), new THREE.Vector3(x, y1, zs[1]), 0.015, mats.red);
            tower.add(dz1, dz2, hTie);
          });
        });

        tagExplode(tower, cx * 0.35, 0, 0);
        towersGroup.add(tower);
      });
      root.add(towersGroup);

      // 2. Primary & Secondary Yellow ACROW P20 Timber H-Beams (No top ply hiding the grid!)
      const beamsGroup = new THREE.Group();
      // 2 Primary longitudinal twin-beam assemblies sitting in U-heads along X
      zs.forEach((z) => {
        const pri = buildH20(2.65);
        pri.position.set(0, 3.12, z);
        beamsGroup.add(pri);
      });
      // 8 Secondary transverse yellow H20 beams sitting cleanly across the top along Z
      for (let i = 0; i < 8; i++) {
        const bx = -1.16 + (i * 2.32) / 7;
        const sec = buildH20(2.05);
        sec.rotation.y = Math.PI / 2;
        sec.position.set(bx, 3.33, 0);
        beamsGroup.add(sec);
      }
      tagExplode(beamsGroup, 0, 0.72, 0);
      root.add(beamsGroup);

      return { root, part: '2 Tours échelles rouges Shorebrace + 8 vérins/têtes U + Double lit H20 jaunes' };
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

    // 18. ACROW Vari-Form System — Double-Face Circular Tank ('circular') | Detailed Panel Module ('detail') | L-Corner ('wall')
    if (catalogId === 18) {
      if (variFormMode === 'circular') {
        // High-Detail Double-Face Vari-Form Circular Tank (Paired Twin Red Soldiers, Blue Ribs, 3 Galv Walers, Hook Clamps, Tie Rods, Knee Braces & Yellow/White Guardrails)
        const h = 1.38;
        const rOuterPly = 2.26;
        const rInnerPly = 1.92;

        // Clean architectural floor pad under tank
        const floorDisc = cyl(3.15, 3.15, 0.08, mats.concrete, 48);
        floorDisc.position.y = -0.04;
        root.add(floorDisc);

        // 1. Poured Concrete Ring Wall sandwiched between Inner & Outer Vari-Form shutters
        const concGroup = new THREE.Group();
        const outerConc = new THREE.Mesh(
          new THREE.CylinderGeometry(rOuterPly - 0.02, rOuterPly - 0.02, h - 0.04, 56, 1, true),
          mats.concrete
        );
        outerConc.position.y = (h - 0.04) / 2;
        const innerConc = new THREE.Mesh(
          new THREE.CylinderGeometry(rInnerPly + 0.02, rInnerPly + 0.02, h - 0.04, 56, 1, true),
          mats.concrete
        );
        innerConc.position.y = (h - 0.04) / 2;
        const topRingCap = new THREE.Mesh(
          new THREE.RingGeometry(rInnerPly + 0.02, rOuterPly - 0.02, 56),
          mats.concrete
        );
        topRingCap.rotation.x = -Math.PI / 2;
        topRingCap.position.y = h - 0.04;
        concGroup.add(outerConc, innerConc, topRingCap);
        tagExplode(concGroup, 0, 0.28, 0);
        root.add(concGroup);

        // 2. Phenolic Plywood Circular Formwork Shells (Outer & Inner)
        const plyDouble = mats.ply.clone();
        plyDouble.side = THREE.DoubleSide;
        const outerPly = new THREE.Mesh(new THREE.CylinderGeometry(rOuterPly, rOuterPly, h, 56, 1, true), plyDouble);
        outerPly.position.y = h / 2;
        const innerPly = new THREE.Mesh(new THREE.CylinderGeometry(rInnerPly, rInnerPly, h, 56, 1, true), plyDouble);
        innerPly.position.y = h / 2;
        tagExplode(outerPly, 0, 0.35, 0);
        tagExplode(innerPly, 0, 0.35, 0);
        root.add(outerPly, innerPly);

        // 3. Outer Face: Blue Backing Strips + 48 Paired Twin Red Soldiers + 3 Galv Ring Walers + Hook Clamps + Tie Nuts
        const outerSteel = new THREE.Group();
        const outerCount = 48;
        const walerYs = [0.26, 0.72, 1.18];
        for (let i = 0; i < outerCount; i++) {
          const a = (i * Math.PI * 2) / outerCount;
          const cosA = Math.cos(a);
          const sinA = Math.sin(a);
          const tanX = -sinA;
          const tanZ = cosA;

          // Blue vertical backing strip between soldier stations
          const blueStrip = box(0.15, h, 0.022, mats.cobalt);
          blueStrip.position.set(cosA * (rOuterPly + 0.015), h / 2, sinA * (rOuterPly + 0.015));
          blueStrip.rotation.y = -a + Math.PI / 2;
          outerSteel.add(blueStrip);

          // Paired twin red double-U steel channels (with real slot gap between L & R)
          [-0.032, 0.032].forEach((offset) => {
            const sol = box(0.036, h + 0.10, 0.092, mats.red);
            sol.position.set(
              cosA * (rOuterPly + 0.068) + tanX * offset,
              (h + 0.10) / 2,
              sinA * (rOuterPly + 0.068) + tanZ * offset
            );
            sol.rotation.y = -a + Math.PI / 2;
            outerSteel.add(sol);
          });

          // Silver hook clamps + wing-nut tie ends at all 3 waler elevations
          walerYs.forEach((wy) => {
            const clamp = box(0.085, 0.055, 0.045, mats.galv);
            clamp.position.set(cosA * (rOuterPly + 0.132), wy, sinA * (rOuterPly + 0.132));
            clamp.rotation.y = -a + Math.PI / 2;
            const nut = box(0.042, 0.042, 0.04, mats.dark);
            nut.position.set(cosA * (rOuterPly + 0.158), wy, sinA * (rOuterPly + 0.158));
            nut.rotation.y = -a + Math.PI / 2;
            outerSteel.add(clamp, nut);
          });
        }
        walerYs.forEach((wy) => {
          const waler = new THREE.Mesh(new THREE.TorusGeometry(rOuterPly + 0.132, 0.021, 8, 64), mats.galv);
          waler.rotation.x = Math.PI / 2;
          waler.position.y = wy;
          outerSteel.add(waler);
        });
        tagExplode(outerSteel, 0, 0.15, 0);
        root.add(outerSteel);

        // 4. Inner Face: Blue Strips + 44 Paired Twin Red Soldiers + 3 Galv Ring Walers + Clamps
        const innerSteel = new THREE.Group();
        const innerCount = 44;
        for (let i = 0; i < innerCount; i++) {
          const a = (i * Math.PI * 2) / innerCount;
          const cosA = Math.cos(a);
          const sinA = Math.sin(a);
          const tanX = -sinA;
          const tanZ = cosA;

          const blueStrip = box(0.13, h, 0.022, mats.cobalt);
          blueStrip.position.set(cosA * (rInnerPly - 0.015), h / 2, sinA * (rInnerPly - 0.015));
          blueStrip.rotation.y = -a + Math.PI / 2;
          innerSteel.add(blueStrip);

          [-0.028, 0.028].forEach((offset) => {
            const sol = box(0.034, h + 0.10, 0.085, mats.red);
            sol.position.set(
              cosA * (rInnerPly - 0.064) + tanX * offset,
              (h + 0.10) / 2,
              sinA * (rInnerPly - 0.064) + tanZ * offset
            );
            sol.rotation.y = -a + Math.PI / 2;
            innerSteel.add(sol);
          });

          if (i % 2 === 0) {
            walerYs.forEach((wy) => {
              const clamp = box(0.075, 0.048, 0.04, mats.galv);
              clamp.position.set(cosA * (rInnerPly - 0.122), wy, sinA * (rInnerPly - 0.122));
              clamp.rotation.y = -a + Math.PI / 2;
              innerSteel.add(clamp);
            });
          }
        }
        walerYs.forEach((wy) => {
          const waler = new THREE.Mesh(new THREE.TorusGeometry(rInnerPly - 0.122, 0.020, 8, 64), mats.galv);
          waler.rotation.x = Math.PI / 2;
          waler.position.y = wy;
          innerSteel.add(waler);
        });
        tagExplode(innerSteel, 0, 0.15, 0);
        root.add(innerSteel);

        // 5. Outer Cantilever Walkway + Diagonal Red Knee Braces + Red Posts + YELLOW Toe-Board & Guardrail Boards
        const outerWalk = new THREE.Group();
        const deckY = 1.40;
        const outerDeck = new THREE.Mesh(
          new THREE.RingGeometry(rOuterPly + 0.02, rOuterPly + 0.48, 56),
          new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45, metalness: 0.25, side: THREE.DoubleSide })
        );
        outerDeck.rotation.x = -Math.PI / 2;
        outerDeck.position.y = deckY;
        outerWalk.add(outerDeck);

        const railSegs = 36;
        for (let i = 0; i < railSegs; i++) {
          const a = (i * Math.PI * 2) / railSegs;
          const cosA = Math.cos(a);
          const sinA = Math.sin(a);
          const bArm = box(0.032, 0.036, 0.48, mats.red);
          bArm.position.set(cosA * (rOuterPly + 0.25), deckY - 0.022, sinA * (rOuterPly + 0.25));
          bArm.rotation.y = -a + Math.PI / 2;
          const knee = buildStrutBetween(
            new THREE.Vector3(cosA * (rOuterPly + 0.09), deckY - 0.30, sinA * (rOuterPly + 0.09)),
            new THREE.Vector3(cosA * (rOuterPly + 0.42), deckY - 0.022, sinA * (rOuterPly + 0.42)),
            0.015,
            mats.red
          );
          const post = box(0.032, 0.66, 0.032, mats.red);
          post.position.set(cosA * (rOuterPly + 0.48), deckY + 0.31, sinA * (rOuterPly + 0.48));
          outerWalk.add(bArm, knee, post);
        }
        [deckY + 0.09, deckY + 0.34, deckY + 0.59].forEach((ry, idx) => {
          const band = new THREE.Mesh(
            new THREE.CylinderGeometry(rOuterPly + 0.486, rOuterPly + 0.486, idx === 0 ? 0.12 : 0.072, 56, 1, true),
            new THREE.MeshStandardMaterial({ color: 0xf5c400, roughness: 0.42, side: THREE.DoubleSide })
          );
          band.position.y = ry;
          outerWalk.add(band);
        });
        tagExplode(outerWalk, 0, 0.72, 0);
        root.add(outerWalk);

        // 6. Inner Cantilever Walkway + Diagonal Red Knee Braces + Red Posts + WHITE/SILVER Toe-Board & Guardrails
        const innerWalk = new THREE.Group();
        const innerDeck = new THREE.Mesh(
          new THREE.RingGeometry(rInnerPly - 0.44, rInnerPly - 0.02, 56),
          new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45, metalness: 0.25, side: THREE.DoubleSide })
        );
        innerDeck.rotation.x = -Math.PI / 2;
        innerDeck.position.y = deckY;
        innerWalk.add(innerDeck);

        for (let i = 0; i < 30; i++) {
          const a = (i * Math.PI * 2) / 30;
          const cosA = Math.cos(a);
          const sinA = Math.sin(a);
          const bArm = box(0.030, 0.034, 0.44, mats.red);
          bArm.position.set(cosA * (rInnerPly - 0.23), deckY - 0.022, sinA * (rInnerPly - 0.23));
          bArm.rotation.y = -a + Math.PI / 2;
          const knee = buildStrutBetween(
            new THREE.Vector3(cosA * (rInnerPly - 0.08), deckY - 0.28, sinA * (rInnerPly - 0.08)),
            new THREE.Vector3(cosA * (rInnerPly - 0.39), deckY - 0.022, sinA * (rInnerPly - 0.39)),
            0.014,
            mats.red
          );
          const post = box(0.030, 0.64, 0.030, mats.red);
          post.position.set(cosA * (rInnerPly - 0.44), deckY + 0.30, sinA * (rInnerPly - 0.44));
          innerWalk.add(bArm, knee, post);
        }
        [deckY + 0.09, deckY + 0.33, deckY + 0.57].forEach((ry, idx) => {
          const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38, side: THREE.DoubleSide });
          const band = new THREE.Mesh(
            new THREE.CylinderGeometry(rInnerPly - 0.446, rInnerPly - 0.446, idx === 0 ? 0.12 : 0.072, 56, 1, true),
            whiteMat
          );
          band.position.y = ry;
          innerWalk.add(band);
        });
        tagExplode(innerWalk, 0, 0.72, 0);
        root.add(innerWalk);

        return { root, part: 'Réservoir double face : Profilés jumelés + 3 cerces + Griffes + Passerelles' };
      }

      if (variFormMode === 'detail') {
        // Exact Close-Up Vari-Form Panel Module (Hardware side oriented toward camera)
        addConcretePad(root, 3.8, 3.2);
        const detailWrap = new THREE.Group();
        detailWrap.rotation.y = Math.PI;
        const h = 2.65;
        const w = 2.15;

        // 1. Phenolic Plywood Face
        const ply = box(w, h, 0.032, mats.ply);
        ply.position.set(0, h / 2, 0.06);
        tagExplode(ply, 0, 0, 0.55);
        detailWrap.add(ply);

        // 2. Vertical Cobalt Blue Channels + Paired Twin Red Double-U Steel Soldiers
        const soldiers = new THREE.Group();
        const pairXs = [-0.82, -0.27, 0.27, 0.82];
        pairXs.forEach((px, idx) => {
          const chL = box(0.042, h + 0.04, 0.12, mats.red);
          chL.position.set(px - 0.038, h / 2, -0.02);
          const chR = box(0.042, h + 0.04, 0.12, mats.red);
          chR.position.set(px + 0.038, h / 2, -0.02);
          soldiers.add(chL, chR);

          if (idx < pairXs.length - 1) {
            const blueBay = box(0.38, h, 0.024, mats.cobalt);
            blueBay.position.set(px + 0.275, h / 2, 0.03);
            soldiers.add(blueBay);
          }
        });
        [-w / 2 + 0.06, w / 2 - 0.06].forEach((ex) => {
          const eBlue = box(0.11, h, 0.024, mats.cobalt);
          eBlue.position.set(ex, h / 2, 0.03);
          soldiers.add(eBlue);
        });
        tagExplode(soldiers, 0, 0, 0.12);
        detailWrap.add(soldiers);

        // 3. Three Horizontal Galvanized Double-Tube Walers + Hook Clamps + Protruding Tie Rods & Wing Nuts
        const walers = new THREE.Group();
        [0.36, 1.32, 2.28].forEach((wy) => {
          const wTube = cyl(0.026, 0.026, w + 0.32, mats.galv, 14);
          wTube.rotation.z = Math.PI / 2;
          wTube.position.set(0, wy, -0.12);
          walers.add(wTube);

          pairXs.forEach((px) => {
            const clamp = box(0.11, 0.08, 0.065, mats.galv);
            clamp.position.set(px, wy, -0.105);
            const nut = box(0.055, 0.055, 0.045, mats.dark);
            nut.position.set(px, wy, -0.155);
            walers.add(clamp, nut);
          });
        });

        [-0.55, 0.55].forEach((tx) => {
          [0.65, 1.45, 2.05].forEach((ty) => {
            const rod = cyl(0.010, 0.010, 1.45, mats.galv, 10);
            rod.rotation.x = Math.PI / 2;
            rod.position.set(tx, ty, 0.35);
            const frontNut = box(0.065, 0.065, 0.03, mats.galv);
            frontNut.position.set(tx, ty, -0.15);
            walers.add(rod, frontNut);
          });
        });
        tagExplode(walers, 0, 0, -0.45);
        detailWrap.add(walers);

        // 4. Red Cantilever Walkway Bracket + Wide Timber Deck + Yellow Toe-Board & 2 Yellow Guardrail Boards
        const catwalk = new THREE.Group();
        const deckY = 2.02;
        [-0.54, 0.54].forEach((bx) => {
          const arm = box(0.045, 0.05, 0.85, mats.red);
          arm.position.set(bx, deckY - 0.03, -0.48);
          const brace = buildStrutBetween(
            new THREE.Vector3(bx, deckY - 0.38, -0.08),
            new THREE.Vector3(bx, deckY - 0.03, -0.78),
            0.018,
            mats.red
          );
          const post = box(0.042, 1.32, 0.042, mats.red);
          post.position.set(bx, deckY + 0.62, -0.88);
          catwalk.add(arm, brace, post);
        });
        const walkPlank = box(w + 0.16, 0.035, 0.62, mats.timber);
        walkPlank.position.set(0, deckY + 0.01, -0.56);
        [deckY + 0.15, deckY + 0.65, deckY + 1.15].forEach((by) => {
          const board = box(w + 0.16, 0.24, 0.03, mats.timber);
          board.position.set(0, by, -0.91);
          catwalk.add(board);
        });
        catwalk.add(walkPlank);
        tagExplode(catwalk, 0, 0.55, -0.55);
        detailWrap.add(catwalk);

        root.add(detailWrap);
        return { root, part: 'Module Vari-Form : Profilés jumelés rouges + Dos bleu + 3 filières + Garde-corps bois' };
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

    // 21. ACROW Tunnel Form (Exact Match to Navy-Blue Half-Tunnel Steel Shells + Vertical Corrugations + Silver Bogie V-Struts + Rear Ladder + Red Top Posts)
    if (catalogId === 21) {
      addConcretePad(root, 5.4, 4.4);
      const tunnelBlue = new THREE.MeshStandardMaterial({ color: 0x162d7a, metalness: 0.48, roughness: 0.34 });
      const tunnelDark = new THREE.MeshStandardMaterial({ color: 0x0f1f59, metalness: 0.52, roughness: 0.36 });

      const buildHalfTunnel = (sideSign, lenZ = 2.45, wallH = 2.28, roofW = 1.05, options = {}) => {
        const shell = new THREE.Group();
        const dirIn = -sideSign; // -1 shell cantilevers +X, +1 shell cantilevers -X

        // Main steel vertical wall skin
        const wallSkin = box(0.036, wallH, lenZ, tunnelBlue);
        wallSkin.position.set(0, wallH / 2 + 0.04, 0);
        shell.add(wallSkin);

        // Vertical corrugated stiffener ribs on strut side + outer side
        const ribCount = Math.floor(lenZ / 0.16);
        for (let i = 0; i <= ribCount; i++) {
          const rz = -lenZ / 2 + 0.06 + (i * (lenZ - 0.12)) / ribCount;
          const rib = box(0.048, wallH - 0.08, 0.036, tunnelDark);
          rib.position.set(dirIn * 0.032, wallH / 2 + 0.04, rz);
          shell.add(rib);
        }

        // Horizontal steel C-walers on wall (bottom, mid, top)
        [0.18, wallH * 0.52, wallH - 0.12].forEach((wy) => {
          const waler = box(0.065, 0.075, lenZ, tunnelDark);
          waler.position.set(dirIn * 0.045, wy, 0);
          shell.add(waler);
        });

        // Cantilevered horizontal roof/slab deck + top parapet rail
        const roof = box(roofW, 0.048, lenZ, tunnelBlue);
        roof.position.set(dirIn * (roofW / 2), wallH + 0.06, 0);
        shell.add(roof);

        // Underside roof stiffening ribs
        for (let i = 0; i <= 6; i++) {
          const rz = -lenZ / 2 + 0.08 + (i * (lenZ - 0.16)) / 6;
          const rBeam = box(roofW - 0.06, 0.065, 0.038, tunnelDark);
          rBeam.position.set(dirIn * (roofW / 2), wallH + 0.005, rz);
          shell.add(rBeam);
        }

        // Top rear curb & vertical formwork lip
        const topCurb = box(0.08, 0.18, lenZ, tunnelDark);
        topCurb.position.set(0, wallH + 0.15, 0);
        shell.add(topCurb);

        // 2 Silver Rolling Bogie Vertical Jacks + Diagonal V-Struts + Horizontal Base Tie Struts
        [-lenZ * 0.27, lenZ * 0.27].forEach((bz) => {
          const bogieX = dirIn * (roofW * 0.88);
          const jackPost = box(0.095, 0.54, 0.11, mats.galv);
          jackPost.position.set(bogieX, 0.30, bz);
          const wheelShoe = box(0.14, 0.07, 0.16, mats.alu);
          wheelShoe.position.set(bogieX, 0.035, bz);
          shell.add(jackPost, wheelShoe);

          // Twin V-shaped diagonal silver raker props upward to wall stiffeners
          [-0.26, 0.26].forEach((dz) => {
            const pFoot = new THREE.Vector3(bogieX, 0.48, bz);
            const pTop = new THREE.Vector3(dirIn * 0.055, wallH * 0.72, bz + dz);
            const pBot = new THREE.Vector3(dirIn * 0.055, 0.18, bz + dz);
            shell.add(
              buildStrutBetween(pFoot, pTop, 0.017, mats.alu),
              buildStrutBetween(new THREE.Vector3(bogieX, 0.18, bz), pBot, 0.015, mats.galv)
            );
            const pad = box(0.04, 0.11, 0.11, tunnelDark);
            pad.position.copy(pTop);
            shell.add(pad);
          });
        });

        // Optional Rear Access Ladder (right shell edge in CAD reference)
        if (options.ladder) {
          const lx = -dirIn * 0.06;
          const lzBase = lenZ / 2 + 0.05;
          [-0.14, 0.14].forEach((dz) => {
            const stile = box(0.035, wallH + 0.25, 0.035, tunnelDark);
            stile.position.set(lx, wallH / 2 + 0.12, lzBase + dz);
            shell.add(stile);
          });
          for (let ly = 0.32; ly <= wallH; ly += 0.32) {
            const rung = cyl(0.012, 0.012, 0.30, tunnelDark, 8);
            rung.rotation.x = Math.PI / 2;
            rung.position.set(lx, ly, lzBase);
            shell.add(rung);
          }
        }

        // Optional 4 Red Vertical Safety Posts sticking above top edge (rear right shell)
        if (options.redPosts) {
          [-lenZ * 0.36, -lenZ * 0.12, lenZ * 0.12, lenZ * 0.36].forEach((pz) => {
            const post = box(0.04, 0.42, 0.04, mats.red);
            post.position.set(0, wallH + 0.42, pz);
            shell.add(post);
          });
        }

        return shell;
      };

      if (tunnelMode === 'closed') {
        const leftS = buildHalfTunnel(-1, 2.95, 2.32, 1.18, { redPosts: true });
        leftS.position.set(-1.22, 0, 0);
        tagExplode(leftS, -0.55, 0, 0);
        const rightS = buildHalfTunnel(1, 2.95, 2.32, 1.18, { ladder: true, redPosts: true });
        rightS.position.set(1.22, 0, 0);
        tagExplode(rightS, 0.55, 0, 0);
        root.add(leftS, rightS);
        return { root, part: 'Tunnel Form Fermé · 2 Demi-coquilles acier bleues + Béquilles à galets' };
      }

      // Default Staggered 3-Wing Composition matching Official Tunnel Form CAD Render
      const sLeft = buildHalfTunnel(-1, 2.35, 2.28, 1.05, {});
      sLeft.position.set(-1.78, 0, -0.18);
      tagExplode(sLeft, -0.55, 0, 0);

      const sMid = buildHalfTunnel(-1, 2.35, 2.28, 1.05, {});
      sMid.position.set(-0.34, 0, 0.65);
      tagExplode(sMid, 0, 0, 0.55);

      const sRight = buildHalfTunnel(1, 2.45, 2.32, 1.08, { ladder: true, redPosts: true });
      sRight.position.set(1.68, 0, -0.35);
      tagExplode(sRight, 0.55, 0, -0.35);

      root.add(sLeft, sMid, sRight);
      return { root, part: 'ACROW Tunnel Form · 3 Coquilles L bleues nervurées + Étais V sur galets + Échelle' };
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
    controls.minDistance = 1.15;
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
    if (sizeSelect) {
      sizeSelect.hidden = id !== 6;
    }
    if (btnVariant) {
      if (id === 18) {
        btnVariant.hidden = false;
        if (variFormMode === 'circular') {
          btnVariant.innerHTML = '<i class="bi bi-layers"></i> <span>Détail Panneau</span>';
        } else if (variFormMode === 'detail') {
          btnVariant.innerHTML = '<i class="bi bi-bounding-box"></i> <span>Voile en L</span>';
        } else {
          btnVariant.innerHTML = '<i class="bi bi-circle"></i> <span>Réservoir</span>';
        }
      } else if (id === 6) {
        btnVariant.hidden = false;
        btnVariant.innerHTML = techFormCatwalk
          ? '<i class="bi bi-eye-slash"></i> <span>Sans Passerelle</span>'
          : '<i class="bi bi-ladder"></i> <span>+ Passerelle</span>';
      } else if (id === 7) {
        btnVariant.hidden = false;
        btnVariant.innerHTML = h20Mode === 'column'
          ? '<i class="bi bi-layout-three-columns"></i> <span>Voile H20</span>'
          : '<i class="bi bi-box"></i> <span>Poteau H20</span>';
      } else if (id === 14) {
        btnVariant.hidden = false;
        btnVariant.innerHTML = shorebraceMode === 'frame'
          ? '<i class="bi bi-grid-1x2"></i> <span>Table CAD</span>'
          : '<i class="bi bi-building"></i> <span>Cadres Pont</span>';
      } else if (id === 21) {
        btnVariant.hidden = false;
        btnVariant.innerHTML = tunnelMode === 'staggered'
          ? '<i class="bi bi-aspect-ratio"></i> <span>Tunnel Fermé</span>'
          : '<i class="bi bi-columns-gap"></i> <span>Vue Décalée</span>';
      } else {
        btnVariant.hidden = true;
      }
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
        camera.position.set(3.95, 2.05, 4.15);
        controls.target.set(0, 0.85, 0);
      } else if (id === 6) {
        const hSel = sizeSelect ? (parseFloat(sizeSelect.value.split('|')[1]) || 3.3) : 3.3;
        const dist = hSel >= 3.0 ? 5.2 : (hSel >= 2.0 ? 4.4 : 3.1);
        camera.position.set(dist * 0.72, hSel * 0.62 + 0.45, dist * 0.92);
        controls.target.set(0, hSel * 0.48, 0.25);
      } else if (id === 7 && h20Mode === 'column') {
        camera.position.set(4.15, 3.45, 5.45);
        controls.target.set(0, 1.86, 0);
      } else if (id === 14 && shorebraceMode === 'frame') {
        camera.position.set(4.85, 3.25, 5.95);
        controls.target.set(-0.15, 1.82, 0);
      } else if (id === 21) {
        camera.position.set(4.95, 2.75, 5.65);
        controls.target.set(0, 1.25, 0);
      } else if (id === 12 || id === 14) {
        camera.position.set(4.15, 3.35, 4.65);
        controls.target.set(0, 1.68, 0);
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
        camera.position.set(3.95, 2.05, 4.15);
        controls.target.set(0, 0.85, 0);
      } else if (currentCatalogId === 6) {
        const hSel = sizeSelect ? (parseFloat(sizeSelect.value.split('|')[1]) || 3.3) : 3.3;
        const dist = hSel >= 3.0 ? 5.2 : (hSel >= 2.0 ? 4.4 : 3.1);
        camera.position.set(dist * 0.72, hSel * 0.62 + 0.45, dist * 0.92);
        controls.target.set(0, hSel * 0.48, 0.25);
      } else if (currentCatalogId === 7 && h20Mode === 'column') {
        camera.position.set(4.15, 3.45, 5.45);
        controls.target.set(0, 1.86, 0);
      } else if (currentCatalogId === 14 && shorebraceMode === 'frame') {
        camera.position.set(4.85, 3.25, 5.95);
        controls.target.set(-0.15, 1.82, 0);
      } else if (currentCatalogId === 21) {
        camera.position.set(4.95, 2.75, 5.65);
        controls.target.set(0, 1.25, 0);
      } else if (currentCatalogId === 12 || currentCatalogId === 14) {
        camera.position.set(4.15, 3.35, 4.65);
        controls.target.set(0, 1.68, 0);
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
      if (currentCatalogId === 6) {
        techFormCatwalk = !techFormCatwalk;
      } else if (currentCatalogId === 7) {
        h20Mode = h20Mode === 'column' ? 'wall' : 'column';
      } else if (currentCatalogId === 14) {
        shorebraceMode = shorebraceMode === 'frame' ? 'table' : 'frame';
      } else if (currentCatalogId === 21) {
        tunnelMode = tunnelMode === 'staggered' ? 'closed' : 'staggered';
      } else {
        variFormMode = variFormMode === 'circular' ? 'detail' : (variFormMode === 'detail' ? 'wall' : 'circular');
      }
      loadModel(currentCatalogId, currentCatalogTitle);
    });
  }

  if (sizeSelect) {
    sizeSelect.addEventListener('change', () => {
      if (currentCatalogId === 6) {
        loadModel(currentCatalogId, currentCatalogTitle);
      }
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
