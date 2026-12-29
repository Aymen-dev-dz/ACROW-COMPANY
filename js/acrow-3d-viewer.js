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
  const accBar = document.getElementById('acrow3dAccBar');
  const stageBox = document.getElementById('acrow3dStage');

  let renderer, scene, camera, controls, modelRoot;
  let autoRotate = true;
  let wireframeMode = false;
  let ecoFormMode = 'column'; // 'column' (Handbook P50 Windmill Column + Props + Access Platform) | 'wall' (5-Panel Wall)
  let variFormMode = 'circular'; // 'circular' (Double-Face Tank) | 'detail' (Close-up Panel Module) | 'wall' (L-Corner Site)
  let techFormCatwalk = true;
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

  // Dark charcoal grey phenolic ACROW Board texture (matches ECO-Form Handbook P50)
  const darkAcrowTex = makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#4b4e54';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = 'rgba(30, 32, 36, 0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, s - 2, s - 2);
    for (let row = -1; row < 4; row++) {
      for (let col = -1; col < 3; col++) {
        ctx.save();
        ctx.translate(col * 136 + (row % 2) * 64, row * 88 + 44);
        ctx.rotate(-0.46);
        ctx.fillStyle = 'rgba(226, 232, 240, 0.30)';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('ACROW', -32, 0);
        ctx.fillStyle = 'rgba(203, 213, 225, 0.16)';
        ctx.font = 'bold 6.5px sans-serif';
        ctx.fillText('FORMWORK TECHNOLOGY', -32, 9);
        ctx.restore();
      }
    }
  }, 1, 2);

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
    ctx.fillStyle = '#dde5ee';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 650; i++) {
      const shade = 192 + Math.floor(Math.random() * 56);
      ctx.fillStyle = `rgba(${shade}, ${Math.min(255, shade + 4)}, ${Math.min(255, shade + 10)}, 0.42)`;
      ctx.beginPath();
      const x = Math.random() * s;
      const y = Math.random() * s;
      const r = 4 + Math.random() * 14;
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * r * 2, y + (Math.random() - 0.5) * r * 2);
      ctx.lineTo(x + (Math.random() - 0.5) * r * 2, y + (Math.random() - 0.5) * r * 2);
      ctx.closePath();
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
    red: new THREE.MeshStandardMaterial({ color: 0xc8102e, metalness: 0.36, roughness: 0.30 }),
    cobalt: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.40, roughness: 0.30 }),
    navy: new THREE.MeshStandardMaterial({ color: 0x1b154a, metalness: 0.46, roughness: 0.30 }),
    royalBlue: new THREE.MeshStandardMaterial({ color: 0x1e40af, metalness: 0.42, roughness: 0.34 }),
    yellowAlu: new THREE.MeshStandardMaterial({ color: 0xf5c400, metalness: 0.34, roughness: 0.28 }),
    galv: new THREE.MeshStandardMaterial({ map: galvTex, color: 0xe2eaf2, metalness: 0.82, roughness: 0.24 }),
    galvForged: new THREE.MeshStandardMaterial({ map: galvTex, color: 0xcbd5e1, metalness: 0.70, roughness: 0.34 }),
    galvBeam: new THREE.MeshStandardMaterial({ map: galvTex, color: 0xeaf0f6, metalness: 0.58, roughness: 0.32 }),
    alu: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.90, roughness: 0.19 }),
    chromeBolt: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.94, roughness: 0.15 }),
    ply: new THREE.MeshStandardMaterial({ map: plyTex, roughness: 0.68, metalness: 0.05 }),
    whiteAcrow: new THREE.MeshStandardMaterial({ map: whiteAcrowTex, color: 0xffffff, roughness: 0.48, metalness: 0.04 }),
    darkAcrow: new THREE.MeshStandardMaterial({ map: darkAcrowTex, color: 0xd4d7dc, roughness: 0.42, metalness: 0.14 }),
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
    [[-0.055, -0.055], [0.055, -0.055], [-0.055, 0.055], [0.055, 0.055]].forEach(([bx, bz]) => {
      const stud = cyl(0.009, 0.009, 0.018, mats.chromeBolt, 6);
      stud.position.set(bx, 0.018, bz);
      g.add(stud);
    });

    const outerH = height * 0.56;
    const outer = cyl(0.032, 0.032, outerH, outerMat);
    outer.position.y = outerH / 2 + 0.016;
    g.add(outer);

    const sleeve = cyl(0.044, 0.044, 0.18, mats.galv);
    sleeve.position.y = outerH + 0.02;
    g.add(sleeve);

    const collar = cyl(0.058, 0.058, 0.044, mats.dark);
    collar.position.y = outerH + 0.01;
    g.add(collar);

    // Twin forged collar crank handles (opposite ears for hand tightening)
    [-0.09, 0.09].forEach((hx) => {
      const crank = cyl(0.007, 0.007, 0.10, mats.chromeBolt, 8);
      crank.rotation.z = Math.PI / 2;
      crank.position.set(hx, outerH + 0.01, 0);
      const tip = cyl(0.011, 0.011, 0.014, mats.chromeBolt, 8);
      tip.rotation.z = Math.PI / 2;
      tip.position.set(hx * 1.45, outerH + 0.01, 0);
      g.add(crank, tip);
    });

    // Curved G-Pin Locking Hook
    const pin = box(0.125, 0.011, 0.011, mats.chromeBolt);
    pin.position.set(0.01, outerH + 0.08, 0);
    const gHook = box(0.011, 0.055, 0.011, mats.chromeBolt);
    gHook.position.set(0.068, outerH + 0.058, 0);
    g.add(pin, gHook);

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
      const saddle = box(0.165, 0.022, 0.165, headMat);
      saddle.position.y = height + 0.012;
      g.add(saddle);
      [[-0.06, -0.06], [0.06, -0.06], [-0.06, 0.06], [0.06, 0.06]].forEach(([fx, fz]) => {
        const prong = box(0.022, 0.095, 0.022, headMat);
        prong.position.set(fx, height + 0.062, fz);
        g.add(prong);
      });
    }

    if (hasTripod) {
      const collarTripod = cyl(0.052, 0.052, 0.085, mats.galv);
      collarTripod.position.y = 0.56;
      const clampBolt = box(0.09, 0.024, 0.024, mats.chromeBolt);
      clampBolt.position.set(0.045, 0.56, 0);
      g.add(collarTripod, clampBolt);
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 + 0.4;
        const pTop = new THREE.Vector3(Math.cos(a) * 0.048, 0.55, Math.sin(a) * 0.048);
        const pFoot = new THREE.Vector3(Math.cos(a) * 0.42, 0.012, Math.sin(a) * 0.42);
        g.add(buildStrutBetween(pTop, pFoot, 0.015, mats.galv));
        const footPad = box(0.075, 0.016, 0.075, mats.galv);
        footPad.position.set(pFoot.x, 0.008, pFoot.z);
        g.add(footPad);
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
    [-length / 2 + 0.024, length / 2 - 0.024].forEach((ex, idx) => {
      // Protective stamped steel/dark end ferule + silver rivet bolts + crane hanging hole
      const cap = box(0.046, 0.205, 0.086, mats.dark);
      cap.position.x = ex;
      const eyeX = idx === 0 ? -length / 2 + 0.09 : length / 2 - 0.09;
      const eyelet = cyl(0.016, 0.016, 0.032, mats.dark, 10);
      eyelet.rotation.x = Math.PI / 2;
      eyelet.position.set(eyeX, 0, 0);
      [-0.055, 0.055].forEach((ry) => {
        const rivet = cyl(0.007, 0.007, 0.092, mats.chromeBolt, 8);
        rivet.rotation.x = Math.PI / 2;
        rivet.position.set(ex, ry, 0);
        g.add(rivet);
      });
      g.add(cap, eyelet);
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

    // Top crane-lifting lugs / corner shackles
    [-w * 0.34, w * 0.34].forEach((lx) => {
      const lug = cyl(0.022, 0.022, 0.018, mats.chromeBolt, 12);
      lug.rotation.x = Math.PI / 2;
      lug.position.set(lx, h / 2 + 0.018, 0);
      g.add(lug);
    });

    for (let i = 1; i < ribCount; i++) {
      const ry = -h / 2 + (i * h) / ribCount;
      const rib = box(w - th * 2, 0.034, depth * 0.85, frameMat);
      rib.position.y = ry;
      g.add(rib);
    }

    // Precision tie-rod cone bushings in frame face
    if (h >= 1.2 && w >= 0.45) {
      [-h * 0.28, h * 0.28].forEach((ty) => {
        [-w * 0.28, w * 0.28].forEach((tx) => {
          const bushing = cyl(0.018, 0.018, 0.032, mats.chromeBolt, 10);
          bushing.rotation.x = Math.PI / 2;
          bushing.position.set(tx, ty, 0.015);
          g.add(bushing);
        });
      });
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
    const pw = w + 1.05;
    root.userData.padSize = [pw, d];
    const pad = box(pw, 0.14, d, mats.concrete);
    pad.position.y = -0.07;
    // Chamfered steel edge trim curb + 4 galvanized corner survey datum studs
    const rimF = box(pw + 0.02, 0.022, 0.022, mats.innerGray); rimF.position.set(0, -0.01, d / 2);
    const rimB = box(pw + 0.02, 0.022, 0.022, mats.innerGray); rimB.position.set(0, -0.01, -d / 2);
    const rimL = box(0.022, 0.022, d + 0.02, mats.innerGray); rimL.position.set(-pw / 2, -0.01, 0);
    const rimR = box(0.022, 0.022, d + 0.02, mats.innerGray); rimR.position.set(pw / 2, -0.01, 0);
    root.add(pad, rimF, rimB, rimL, rimR);
    [[-pw / 2 + 0.08, -d / 2 + 0.08], [pw / 2 - 0.08, -d / 2 + 0.08], [-pw / 2 + 0.08, d / 2 - 0.08], [pw / 2 - 0.08, d / 2 - 0.08]].forEach(([dx, dz]) => {
      const pin = cyl(0.014, 0.014, 0.014, mats.chromeBolt, 8);
      pin.position.set(dx, 0.004, dz);
      root.add(pin);
    });
  }

  // Official ACROW Accessories Kit per System (Labels + 3D Miniature CAD Showcase Hardware)
  const CATALOG_ACCESSORIES = {
    1:  { labels: ['Tête Tombante AluDeck', 'Clame TFC', 'Tige DW16 + Écrous', 'Trépied EN 1065'], items: ['drophead', 'clamp_tfc', 'tie_dw16', 'tripod'] },
    2:  { labels: ['Tête Tombante Jaune', 'Connecteur Poutre Alu', 'Trépied Pliant', 'Vérin & G-Pin'], items: ['drophead', 'h20_clamp', 'tripod', 'base_jack'] },
    3:  { labels: ['Tête Fourche P20', 'Bride Poutrelle H20', 'Trépied Stabilisation', 'Vérin EN 1065'], items: ['forkhead', 'h20_clamp', 'tripod', 'base_jack'] },
    4:  { labels: ['Eco Coupler & Conti-Lock', 'Tige DW16 + Plaques', 'Étai Tirant-Poussant', "Console d'Accès + Plateforme", 'Panneau ACROW Board'], items: ['clamp_tfc', 'tie_dw16', 'pps_prop', 'lift_hook'] },
    5:  { labels: ['Clame Soldier U', 'Verrou de Jonction', 'Anneau Grutage 5T', 'Étai Lourd Raker'], items: ['h20_clamp', 'clamp_tfc', 'lift_hook', 'pps_prop'] },
    6:  { labels: ['TECH-Form Couplers', 'Conti-Lock', 'Étai Tirant-Poussant', 'Tige DW16 + Plaques', 'Double Base Plate', "Console d'Accès + Plateforme"], items: ['clamp_tfc', 'tie_dw16', 'pps_prop', 'lift_hook'] },
    7:  { labels: ['Clame H20-Soldier', 'Tige + Cône Béton', 'Anneau de Levage', 'Étai Poussant-Tirant'], items: ['h20_clamp', 'tie_dw16', 'lift_hook', 'pps_prop'] },
    8:  { labels: ['Éclisse 4 Boulons ABF', 'Tirant Ancrage Dalle', 'Tige Haute Charge', 'Vérin Arrière ABF'], items: ['h20_clamp', 'abf_anchor', 'tie_dw16', 'base_jack'] },
    9:  { labels: ['Clavette Rouge V.M.C', 'Tige Traversante DW16', 'Anneau Grutage', 'Étai Double Poteau'], items: ['clamp_tfc', 'tie_dw16', 'lift_hook', 'pps_prop'] },
    10: { labels: ['Boulon Serrage Coquille', 'Anneau Levage Grue', 'Collier Orientable', 'Béquille Stabilisation'], items: ['tie_dw16', 'lift_hook', 'swivel_coupler', 'pps_prop'] },
    11: { labels: ['Nœud Coupelle Sup/Inf', 'Collier Orientable', 'Vérin Tête en U', 'Vérin de Pied'], items: ['rosette_node', 'swivel_coupler', 'u_head', 'base_jack'] },
    12: { labels: ['Rosace 8 Directions', 'Collier & Clavette', 'Vérin Tête en U', 'Vérin Réglable Pied'], items: ['rosette_node', 'swivel_coupler', 'u_head', 'base_jack'] },
    13: { labels: ['Tête Fourche U Lourde', 'Collier Haute Charge', 'Vérin Pied 200 kN', 'Bride de Liaison'], items: ['u_head', 'swivel_coupler', 'base_jack', 'h20_clamp'] },
    14: { labels: ['U-head jack', 'Shorebrace Telescopic Frame', 'Shorebrace Coupler', 'Cross Brace', 'Shorebrace Frame Connector', 'Post Head Jack'], items: ['u_head', 'swivel_coupler', 'base_jack', 'h20_clamp'] },
    15: { labels: ['Bride Console Pont', 'Tête U Lourde', 'Étai Aile Rive', 'Chariot à Galets'], items: ['h20_clamp', 'u_head', 'pps_prop', 'wheel_bogie'] },
    16: { labels: ['Tête Fourche Bleue', 'Anneau Élingage', 'Trépied Pliant', 'Vérin & Goupille'], items: ['forkhead', 'lift_hook', 'tripod', 'base_jack'] },
    17: { labels: ['Tête en U Supérieure', 'Manchon Coupleur', 'Vérin de Pied', 'Crochet Garde-Corps'], items: ['u_head', 'swivel_coupler', 'base_jack', 'lift_hook'] },
    18: { labels: ['Ridoir Gradué (Tendeur)', 'Clame Crochet Filière', 'Tige DW16 + Cônes', 'Étai Poussant-Tirant'], items: ['turnbuckle', 'clamp_tfc', 'tie_dw16', 'pps_prop'] },
    19: { labels: ['Bague Verrouillage K', 'Collier Orientable', 'Vérin Fileté Alu-Prop', 'Platine Tête Plate'], items: ['rosette_node', 'swivel_coupler', 'base_jack', 'forkhead'] },
    20: { labels: ['Tête Fourche 4 Doigts', 'Trépied Repliable', 'Manchon Écrou G-Pin', 'Bride Poutrelle P20'], items: ['forkhead', 'tripod', 'base_jack', 'h20_clamp'] },
    21: { labels: ['Bogie à Galets', 'Tige Cône Tunnel', 'Ridoir Dégarnissage', 'Anneau Manutention'], items: ['wheel_bogie', 'tie_dw16', 'turnbuckle', 'lift_hook'] },
    22: { labels: ['Console Triangulée CB', 'Cône Ancrage M24', 'Échelle Accès Galva', 'Étai Inclinaison Grimpant'], items: ['u_head', 'tie_dw16', 'swivel_coupler', 'pps_prop'] },
    24: { labels: ['Collier Fixe 90° (EN 74)', 'Collier Tournant (Orientable)', 'Collier Manchon', 'Vérin de Pied 600 mm'], items: ['swivel_coupler', 'h20_clamp', 'u_head', 'base_jack'] }
  };

  function buildAccessoryItem(kind) {
    const g = new THREE.Group();
    if (kind === 'clamp_tfc') {
      const jaw = box(0.14, 0.052, 0.068, mats.galv); jaw.position.y = 0.04;
      const hookL = box(0.025, 0.068, 0.055, mats.chromeBolt); hookL.position.set(-0.055, 0.048, 0);
      const hookR = box(0.025, 0.068, 0.055, mats.chromeBolt); hookR.position.set(0.055, 0.048, 0);
      const wedge = box(0.026, 0.14, 0.028, mats.red); wedge.position.set(0, 0.075, 0.015); wedge.rotation.z = 0.14;
      g.add(jaw, hookL, hookR, wedge);
    } else if (kind === 'tie_dw16') {
      const bar = cyl(0.011, 0.011, 0.34, mats.chromeBolt, 10);
      bar.rotation.z = Math.PI / 2; bar.position.y = 0.055;
      [-0.12, 0.12].forEach((px) => {
        const wing = cyl(0.048, 0.048, 0.022, mats.galv, 12);
        wing.rotation.z = Math.PI / 2; wing.position.set(px, 0.055, 0);
        const ear = box(0.02, 0.11, 0.02, mats.galv); ear.position.set(px, 0.055, 0);
        const cone = cyl(0.024, 0.014, 0.045, mats.dark, 10);
        cone.rotation.z = px < 0 ? -Math.PI / 2 : Math.PI / 2; cone.position.set(px * 0.65, 0.055, 0);
        g.add(wing, ear, cone);
      });
      g.add(bar);
    } else if (kind === 'lift_hook') {
      const baseB = box(0.12, 0.026, 0.07, mats.red); baseB.position.y = 0.013;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 10, 20), mats.red);
      ring.position.set(0, 0.095, 0);
      const pin = cyl(0.012, 0.012, 0.09, mats.chromeBolt, 8);
      pin.rotation.z = Math.PI / 2; pin.position.set(0, 0.055, 0);
      g.add(baseB, ring, pin);
    } else if (kind === 'drophead') {
      const stem = cyl(0.026, 0.026, 0.14, mats.galv, 12); stem.position.y = 0.07;
      const cup = box(0.14, 0.075, 0.14, mats.yellowAlu); cup.position.y = 0.15;
      const topPad = box(0.16, 0.022, 0.16, mats.yellowAlu); topPad.position.y = 0.20;
      const wedge = box(0.09, 0.025, 0.02, mats.red); wedge.position.set(0.04, 0.11, 0);
      g.add(stem, cup, topPad, wedge);
    } else if (kind === 'forkhead') {
      const stem = cyl(0.022, 0.022, 0.11, mats.galv, 10); stem.position.y = 0.055;
      const plate = box(0.16, 0.022, 0.16, mats.red); plate.position.y = 0.12;
      [[-0.06, -0.06], [0.06, -0.06], [-0.06, 0.06], [0.06, 0.06]].forEach(([fx, fz]) => {
        const pr = box(0.022, 0.09, 0.022, mats.red); pr.position.set(fx, 0.175, fz);
        g.add(pr);
      });
      g.add(stem, plate);
    } else if (kind === 'tripod') {
      const collar = cyl(0.036, 0.036, 0.065, mats.galv, 10); collar.position.y = 0.24;
      g.add(collar);
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 + 0.3;
        g.add(buildStrutBetween(
          new THREE.Vector3(Math.cos(a) * 0.035, 0.23, Math.sin(a) * 0.035),
          new THREE.Vector3(Math.cos(a) * 0.16, 0.01, Math.sin(a) * 0.16),
          0.012,
          mats.galv
        ));
      }
    } else if (kind === 'base_jack') {
      const plate = box(0.15, 0.018, 0.15, mats.galv); plate.position.y = 0.009;
      const stem = cyl(0.019, 0.019, 0.24, mats.chromeBolt, 10); stem.position.y = 0.13;
      const nut = cyl(0.045, 0.045, 0.03, mats.galv, 12); nut.position.y = 0.11;
      const handle = box(0.15, 0.014, 0.014, mats.red); handle.position.y = 0.11;
      g.add(plate, stem, nut, handle);
    } else if (kind === 'u_head') {
      const stem = cyl(0.020, 0.020, 0.15, mats.chromeBolt, 10); stem.position.y = 0.075;
      const nut = cyl(0.042, 0.042, 0.028, mats.galv, 12); nut.position.y = 0.08;
      const uB = box(0.15, 0.022, 0.16, mats.galv); uB.position.y = 0.16;
      const uL = box(0.15, 0.085, 0.02, mats.galv); uL.position.set(0, 0.20, -0.07);
      const uR = box(0.15, 0.085, 0.02, mats.galv); uR.position.set(0, 0.20, 0.07);
      g.add(stem, nut, uB, uL, uR);
    } else if (kind === 'rosette_node') {
      const post = cyl(0.026, 0.026, 0.22, mats.galv, 12); post.position.y = 0.11;
      const disc = cyl(0.085, 0.085, 0.016, mats.chromeBolt, 16); disc.position.y = 0.11;
      const head = box(0.09, 0.045, 0.042, mats.galv); head.position.set(0.095, 0.11, 0);
      const wPin = box(0.018, 0.11, 0.022, mats.red); wPin.position.set(0.105, 0.115, 0); wPin.rotation.z = -0.15;
      g.add(post, disc, head, wPin);
    } else if (kind === 'swivel_coupler') {
      const c1 = cyl(0.04, 0.04, 0.06, mats.galv, 12); c1.position.set(-0.025, 0.06, 0);
      const c2 = cyl(0.04, 0.04, 0.06, mats.galv, 12); c2.rotation.x = Math.PI / 2; c2.position.set(0.035, 0.07, 0);
      const bolt = cyl(0.012, 0.012, 0.10, mats.chromeBolt, 6); bolt.position.set(-0.025, 0.095, 0.03);
      g.add(c1, c2, bolt);
    } else if (kind === 'wheel_bogie') {
      const fork = box(0.14, 0.08, 0.10, mats.galv); fork.position.y = 0.12;
      const wheel = cyl(0.065, 0.065, 0.055, mats.dark, 16);
      wheel.rotation.x = Math.PI / 2; wheel.position.y = 0.065;
      const hub = cyl(0.024, 0.024, 0.075, mats.chromeBolt, 10);
      hub.rotation.x = Math.PI / 2; hub.position.y = 0.065;
      g.add(fork, wheel, hub);
    } else if (kind === 'turnbuckle') {
      const body = cyl(0.028, 0.028, 0.16, mats.cobalt, 10); body.rotation.z = Math.PI / 2; body.position.y = 0.045;
      const rL = cyl(0.012, 0.012, 0.11, mats.chromeBolt, 8); rL.rotation.z = Math.PI / 2; rL.position.set(-0.12, 0.045, 0);
      const rR = cyl(0.012, 0.012, 0.11, mats.chromeBolt, 8); rR.rotation.z = Math.PI / 2; rR.position.set(0.12, 0.045, 0);
      const eyeL = box(0.04, 0.04, 0.04, mats.galv); eyeL.position.set(-0.175, 0.045, 0);
      const eyeR = box(0.04, 0.04, 0.04, mats.galv); eyeR.position.set(0.175, 0.045, 0);
      g.add(body, rL, rR, eyeL, eyeR);
    } else if (kind === 'abf_anchor') {
      const plate = box(0.16, 0.025, 0.14, mats.galv); plate.position.y = 0.012;
      const rod = buildStrutBetween(new THREE.Vector3(0, 0.02, -0.02), new THREE.Vector3(0, 0.24, 0.09), 0.016, mats.red);
      const nut = cyl(0.028, 0.028, 0.028, mats.chromeBolt, 6); nut.position.set(0, 0.19, 0.065);
      g.add(plate, rod, nut);
    } else if (kind === 'h20_clamp') {
      const plate = box(0.13, 0.12, 0.04, mats.cobalt); plate.position.y = 0.07;
      const jaw = box(0.075, 0.08, 0.095, mats.galv); jaw.position.set(0, 0.07, 0.04);
      const bolt = cyl(0.011, 0.011, 0.11, mats.chromeBolt, 6); bolt.rotation.z = Math.PI / 2; bolt.position.set(0.02, 0.10, 0.05);
      g.add(plate, jaw, bolt);
    } else {
      // 'pps_prop': Compact Push-Pull Shoe + Red Telescopic Tube Segment
      const shoe = box(0.14, 0.024, 0.18, mats.galv); shoe.position.y = 0.012;
      const arm = buildStrutBetween(new THREE.Vector3(0, 0.024, -0.04), new THREE.Vector3(0, 0.25, 0.08), 0.020, mats.red);
      const clevis = box(0.06, 0.055, 0.055, mats.chromeBolt); clevis.position.set(0, 0.25, 0.08);
      g.add(shoe, arm, clevis);
    }
    return g;
  }

  function attachAccessoryKit(root, catalogId) {
    const spec = CATALOG_ACCESSORIES[catalogId] || CATALOG_ACCESSORIES[1];
    const [padW, padD] = root.userData.padSize || [5.4, 3.6];
    const tray = new THREE.Group();
    const trayW = 0.98;
    const trayD = 0.98;

    // Brushed Slate-Steel 2x2 Accessory Presentation Tray resting cleanly on the right-hand concrete slab apron
    const pallet = box(trayW, 0.036, trayD, mats.innerGray);
    pallet.position.y = 0.018;
    const border = box(trayW + 0.04, 0.024, trayD + 0.04, mats.navy);
    border.position.y = 0.010;
    tray.add(border, pallet);

    const gridSlots = [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]];
    spec.items.forEach((kind, idx) => {
      const partMesh = buildAccessoryItem(kind);
      partMesh.scale.setScalar(1.42);
      partMesh.position.set(gridSlots[idx][0], 0.036, gridSlots[idx][1]);
      tray.add(partMesh);
    });

    tray.position.set(padW * 0.50 - 0.56, 0, Math.min(0.65, padD * 0.22));
    tray.rotation.y = -0.22;
    tagExplode(tray, 0.55, 0, 0.25);
    root.add(tray);
  }

  // ==============================================================
  // ALL 20 CATALOG-FAITHFUL ASSEMBLIES
  // ==============================================================
  function createAssembly(catalogId) {
    const root = new THREE.Group();

    // 2. ACROW AluDeck (Measured vs acrow-aludeck-slab-system-cover.webp: 2x2 Yellow Panels Left + Extending Naked Perforated Yellow Main Beams Right + Chamfered Dropheads + Tripod Props + Central X-Braced Shoring Tower)
    if (catalogId === 2) {
      addConcretePad(root, 4.4, 3.2);
      const deckH = 2.42;

      // Left-side 2x2 AluDeck Yellow Aluminum Panel Decking (leaving right bay open so naked perforated primary beams show!)
      const deckGroup = new THREE.Group();
      [[-1.32, -0.58], [-0.08, -0.58], [-1.32, 0.58], [-0.08, 0.58]].forEach(([px, pz]) => {
        const p = buildPanel(1.22, 1.12, mats.yellowAlu, mats.ply, 3);
        p.rotation.x = -Math.PI / 2;
        p.position.set(px, deckH, pz);
        deckGroup.add(p);
      });
      tagExplode(deckGroup, -0.25, 0.85, 0);
      root.add(deckGroup);

      // 3 Continuous Yellow Perforated Primary Aluminum Beams (cantilevering cleanly past right props!)
      const beamGroup = new THREE.Group();
      [-1.12, 0, 1.12].forEach((bz) => {
        const topF = box(3.92, 0.024, 0.095, mats.yellowAlu);
        topF.position.set(0.08, deckH - 0.08, bz);
        const botF = box(3.92, 0.024, 0.095, mats.yellowAlu);
        botF.position.set(0.08, deckH - 0.21, bz);
        const web = box(3.92, 0.11, 0.036, mats.yellowAlu);
        web.position.set(0.08, deckH - 0.145, bz);
        beamGroup.add(topF, botF, web);
        // Dark punched circular lightening holes along full length (cover detail)
        for (let hx = -1.78; hx <= 1.92; hx += 0.19) {
          const hole = cyl(0.024, 0.024, 0.044, mats.dark, 10);
          hole.rotation.x = Math.PI / 2;
          hole.position.set(hx, deckH - 0.145, bz);
          beamGroup.add(hole);
        }
      });
      tagExplode(beamGroup, 0, 0.42, 0);
      root.add(beamGroup);

      // 8 Silver Props with Chamfered Yellow Drophead Collars + 4 Tripod Stands on outer perimeter
      [[-1.82, -1.12, true], [-0.62, -1.12, false], [0.62, -1.12, false], [1.82, -1.12, true],
       [-1.82, 1.12, true], [-0.62, 1.12, false], [0.62, 1.12, false], [1.82, 1.12, true]].forEach(([px, pz, tri]) => {
        const prop = buildProp(2.14, mats.galv, mats.galv, tri, false);
        prop.position.set(px, 0, pz);
        const dhBase = box(0.14, 0.03, 0.14, mats.yellowAlu);
        dhBase.position.y = 2.16;
        const dhCup = box(0.16, 0.08, 0.16, mats.yellowAlu);
        dhCup.position.y = 2.22;
        prop.add(dhBase, dhCup);
        tagExplode(prop, px * 0.15, -0.05, pz * 0.15);
        root.add(prop);
      });

      // Central Galvanized Ring-Lock/Quick-Stage Shoring Tower inside middle bay (exact cover match)
      const bay = new THREE.Group();
      const bxArr = [-0.46, 0.46];
      const bzArr = [-0.46, 0.46];
      bxArr.forEach((bx) => {
        bzArr.forEach((bz) => {
          const base = box(0.12, 0.018, 0.12, mats.galv); base.position.set(bx, 0.009, bz);
          const leg = cyl(0.024, 0.024, 2.08, mats.galv, 10); leg.position.set(bx, 1.05, bz);
          bay.add(base, leg);
        });
      });
      [0.36, 1.24, 2.02].forEach((ly) => {
        bzArr.forEach((bz) => bay.add(buildStrutBetween(new THREE.Vector3(bxArr[0], ly, bz), new THREE.Vector3(bxArr[1], ly, bz), 0.016, mats.galv)));
        bxArr.forEach((bx) => bay.add(buildStrutBetween(new THREE.Vector3(bx, ly, bzArr[0]), new THREE.Vector3(bx, ly, bzArr[1]), 0.016, mats.galv)));
      });
      // Real node-to-node X-diagonals on front & back of center shoring tower
      bzArr.forEach((bz) => {
        bay.add(
          buildStrutBetween(new THREE.Vector3(bxArr[0], 0.36, bz), new THREE.Vector3(bxArr[1], 2.02, bz), 0.014, mats.galv),
          buildStrutBetween(new THREE.Vector3(bxArr[1], 0.36, bz), new THREE.Vector3(bxArr[0], 2.02, bz), 0.014, mats.galv)
        );
      });
      tagExplode(bay, 0, -0.25, 0);
      root.add(bay);
      return { root, part: 'AluDeck · Panneaux & poutres alu perforées + Têtes tombantes + Tour centrale' };
    }

    // 3. ACROW Flex Slab (Measured vs acrow-flex-slab-system-cover.webp & Handbook P55: Concrete L-Wall + 6 EN 1065 Galv Props w/ Tripods & Red 4-Prong Forkheads + Double Primary P20s + 9 Dense Secondary P20s + Cutaway Ply)
    if (catalogId === 3) {
      addConcretePad(root, 4.2, 3.4);
      const wall = box(0.24, 2.68, 2.85, mats.concrete);
      wall.position.set(-1.72, 1.34, 0);
      const edgeCol = box(0.32, 2.68, 0.32, mats.concrete);
      edgeCol.position.set(1.58, 1.34, -1.15);
      tagExplode(wall, -0.5, 0, 0);
      root.add(wall, edgeCol);

      // Cutaway dark phenolic ply sheet on back half so full double-tier P20 timber grid shows cleanly
      const ply = box(3.25, 0.028, 1.35, mats.ply);
      ply.position.set(-0.02, 2.58, -0.65);
      tagExplode(ply, 0, 0.85, 0);
      root.add(ply);

      const sec = new THREE.Group();
      for (let i = 0; i < 9; i++) {
        const z = -1.24 + (i * 2.48) / 8;
        const b = buildH20(3.25);
        b.position.set(-0.02, 2.46, z);
        sec.add(b);
      }
      tagExplode(sec, 0, 0.5, 0);
      root.add(sec);

      const pri = new THREE.Group();
      [-1.08, 0.08, 1.24].forEach((px) => {
        const bp = buildH20(2.65);
        bp.rotation.y = Math.PI / 2;
        bp.position.set(px, 2.25, 0);
        pri.add(bp);
      });
      tagExplode(pri, 0, 0.22, 0);
      root.add(pri);

      [[-1.08, -0.92, false], [0.08, -0.92, true], [1.24, -0.92, false],
       [-1.08, 0.92, true], [0.08, 0.92, false], [1.24, 0.92, false]].forEach(([px, pz, hasTri]) => {
        const prop = buildProp(2.12, mats.galv, mats.galv, hasTri, true, mats.red);
        prop.position.set(px, 0, pz);
        tagExplode(prop, px * 0.16, 0, pz * 0.16);
        root.add(prop);
      });
      return { root, part: 'Flex Slab · 6 Étais galva + Têtes fourches rouges + 9 Poutrelles P20 serrées' };
    }

    // 4. ACROW ECO-Form (Column Handbook P50 + 5-Panel Wall Variant)
    if (catalogId === 4) {
      addConcretePad(root, 4.8, 4.2);

      if (ecoFormMode === 'column') {
        const colH = 3.05;
        const innerSize = 0.62;
        const pThick = 0.076;
        const pWidth = innerSize + pThick;
        const colGroup = new THREE.Group();

        const core = box(innerSize - 0.02, colH - 0.14, innerSize - 0.02, mats.dark);
        core.position.set(0, (colH - 0.14) / 2, 0);
        colGroup.add(core);

        function buildEcoColPanel() {
          const pg = new THREE.Group();
          const board = box(pWidth - 0.02, colH - 0.02, 0.022, mats.whiteAcrow);
          board.position.z = -pThick / 2 + 0.011;
          pg.add(board);

          const stileL = box(0.048, colH, pThick, mats.red);
          stileL.position.set(-pWidth / 2 + 0.024, 0, 0);
          const stileR = box(0.048, colH, pThick, mats.red);
          stileR.position.set(pWidth / 2 - 0.024, 0, 0);
          const railT = box(pWidth, 0.052, pThick, mats.red);
          railT.position.set(0, colH / 2 - 0.026, 0);
          const railB = box(pWidth, 0.052, pThick, mats.red);
          railB.position.set(0, -colH / 2 + 0.026, 0);
          pg.add(stileL, stileR, railT, railB);

          const vMid = box(0.022, colH - 0.08, pThick - 0.014, mats.red);
          vMid.position.set(0, 0, 0.005);
          pg.add(vMid);

          const ribCount = 9;
          for (let r = 1; r <= ribCount; r++) {
            const ry = -colH / 2 + (colH / (ribCount + 1)) * r;
            const rib = box(pWidth - 0.06, 0.032, pThick - 0.008, mats.red);
            rib.position.set(0, ry, 0.004);
            pg.add(rib);
          }

          [0.48, 0.98, 1.48, 1.98, 2.48].forEach((hy) => {
            const ly = hy - colH / 2;
            [-pWidth / 2 + 0.024, pWidth / 2 - 0.024].forEach((hx) => {
              const hole = cyl(0.014, 0.014, pThick + 0.006, mats.dark, 10);
              hole.rotation.x = Math.PI / 2;
              hole.position.set(hx, ly, 0);
              pg.add(hole);
            });
          });

          return pg;
        }

        const offset = innerSize / 2 + pThick / 2;
        const shift = pThick / 2;
        [
          { pos: [shift, colH / 2, offset], rotY: 0 },
          { pos: [offset, colH / 2, -shift], rotY: Math.PI / 2 },
          { pos: [-shift, colH / 2, -offset], rotY: Math.PI },
          { pos: [-offset, colH / 2, shift], rotY: -Math.PI / 2 }
        ].forEach((f) => {
          const p = buildEcoColPanel();
          p.position.set(f.pos[0], f.pos[1], f.pos[2]);
          p.rotation.y = f.rotY;
          colGroup.add(p);
        });

        const clampLevels = [0.28, 0.82, 1.38, 1.94, 2.50, 2.90];
        const tieLevels = [0.50, 1.00, 1.50, 2.00, 2.50, 2.90];
        const cornerHalf = innerSize / 2 + pThick;
        [
          [cornerHalf, cornerHalf, 0],
          [cornerHalf, -cornerHalf, Math.PI / 2],
          [-cornerHalf, -cornerHalf, Math.PI],
          [-cornerHalf, cornerHalf, -Math.PI / 2]
        ].forEach(([cx, cz, rot]) => {
          clampLevels.forEach((cy) => {
            const cl = new THREE.Group();
            const body = box(0.11, 0.044, 0.048, mats.galv);
            const jaw = box(0.046, 0.056, 0.064, mats.galv);
            jaw.position.set(0.025, 0, 0.012);
            const wedge = box(0.018, 0.095, 0.022, mats.chromeBolt);
            wedge.position.set(0.028, 0.008, 0.024);
            wedge.rotation.z = -0.14;
            cl.add(body, jaw, wedge);
            cl.position.set(cx * 0.94, cy, cz * 0.94);
            cl.rotation.y = rot;
            colGroup.add(cl);
          });
          tieLevels.forEach((ty) => {
            const plate = cyl(0.042, 0.042, 0.016, mats.chromeBolt, 14);
            plate.rotation.x = Math.PI / 2;
            const nut = cyl(0.020, 0.020, 0.036, mats.galv, 6);
            nut.rotation.x = Math.PI / 2;
            nut.position.z = 0.016;
            const tg = new THREE.Group();
            tg.add(plate, nut);
            tg.position.set(cx * 0.88, ty, cz * 1.02);
            tg.rotation.y = rot;
            colGroup.add(tg);
          });
        });

        tagExplode(colGroup, 0, 0.25, 0);
        root.add(colGroup);

        function buildEcoPropPair(topAnchor, lowAnchor, floorPos, dirYaw) {
          const g = new THREE.Group();
          const shoe = new THREE.Group();
          const plate = box(0.14, 0.022, 0.26, mats.galv);
          plate.position.y = 0.011;
          const earL = box(0.016, 0.085, 0.14, mats.galv);
          earL.position.set(-0.042, 0.052, 0);
          const earR = box(0.016, 0.085, 0.14, mats.galv);
          earR.position.set(0.042, 0.052, 0);
          const bolt = cyl(0.014, 0.014, 0.115, mats.chromeBolt, 8);
          bolt.rotation.z = Math.PI / 2;
          bolt.position.set(0, 0.068, 0);
          shoe.add(plate, earL, earR, bolt);
          shoe.position.copy(floorPos);
          shoe.rotation.y = dirYaw;
          g.add(shoe);

          const pivot = new THREE.Vector3(floorPos.x, 0.068, floorPos.z);
          const uTopScrew = new THREE.Vector3().lerpVectors(topAnchor, pivot, 0.11);
          const uBotRed = new THREE.Vector3().lerpVectors(topAnchor, pivot, 0.83);
          const uCollar = new THREE.Vector3().lerpVectors(topAnchor, pivot, 0.56);
          g.add(
            buildStrutBetween(topAnchor, uTopScrew, 0.017, mats.galv),
            buildStrutBetween(uTopScrew, uBotRed, 0.024, mats.red),
            buildStrutBetween(uBotRed, pivot, 0.017, mats.galv)
          );
          const collarRing = cyl(0.032, 0.032, 0.065, mats.galv, 10);
          collarRing.position.copy(uCollar);
          collarRing.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            new THREE.Vector3().subVectors(pivot, topAnchor).normalize()
          );
          g.add(collarRing);

          const kTopScrew = new THREE.Vector3().lerpVectors(lowAnchor, pivot, 0.18);
          const kBotRed = new THREE.Vector3().lerpVectors(lowAnchor, pivot, 0.78);
          g.add(
            buildStrutBetween(lowAnchor, kTopScrew, 0.015, mats.galv),
            buildStrutBetween(kTopScrew, kBotRed, 0.021, mats.red),
            buildStrutBetween(kBotRed, pivot, 0.015, mats.galv)
          );

          const topClevis = box(0.072, 0.075, 0.068, mats.galv);
          topClevis.position.copy(topAnchor);
          const lowClevis = box(0.072, 0.068, 0.064, mats.galv);
          lowClevis.position.copy(lowAnchor);
          g.add(topClevis, lowClevis);
          return g;
        }

        const propsGroup = new THREE.Group();
        const faceZ = innerSize / 2 + pThick;
        const propFL = buildEcoPropPair(
          new THREE.Vector3(-0.24, 2.48, faceZ + 0.045),
          new THREE.Vector3(-0.24, 0.34, faceZ + 0.045),
          new THREE.Vector3(-0.24, 0, 1.56),
          0
        );
        const propFR = buildEcoPropPair(
          new THREE.Vector3(0.24, 2.48, faceZ + 0.045),
          new THREE.Vector3(0.24, 0.34, faceZ + 0.045),
          new THREE.Vector3(0.24, 0, 1.56),
          0
        );
        const propR = buildEcoPropPair(
          new THREE.Vector3(faceZ + 0.045, 2.48, 0.04),
          new THREE.Vector3(faceZ + 0.045, 0.34, 0.04),
          new THREE.Vector3(1.56, 0, 0.04),
          Math.PI / 2
        );
        tagExplode(propFL, -0.15, 0, 0.55);
        tagExplode(propFR, 0.15, 0, 0.55);
        tagExplode(propR, 0.55, 0, 0);
        propsGroup.add(propFL, propFR, propR);
        root.add(propsGroup);

        const accessGroup = new THREE.Group();
        const deckY = 2.04;
        const wallX = -(innerSize / 2 + pThick);
        const platW = 0.88;
        const platLen = 0.96;

        [-0.32, 0.32].forEach((bz) => {
          const arm = box(platW + 0.06, 0.046, 0.042, mats.red);
          arm.position.set(wallX - platW / 2, deckY - 0.028, bz);
          const spine = box(0.042, 0.64, 0.046, mats.red);
          spine.position.set(wallX - 0.022, deckY - 0.30, bz);
          const knee = buildStrutBetween(
            new THREE.Vector3(wallX - 0.03, deckY - 0.60, bz),
            new THREE.Vector3(wallX - platW + 0.08, deckY - 0.04, bz),
            0.019,
            mats.red
          );
          const post = box(0.036, 1.54, 0.036, mats.red);
          post.position.set(wallX - platW, deckY + 0.75, bz);
          accessGroup.add(arm, spine, knee, post);
        });

        const plankCount = 4;
        for (let k = 0; k < plankCount; k++) {
          const pwK = (platW - 0.06) / plankCount - 0.008;
          const plank = box(pwK, 0.042, platLen, mats.timber);
          plank.position.set(wallX - 0.05 - pwK / 2 - k * (pwK + 0.008), deckY + 0.018, 0);
          accessGroup.add(plank);
        }

        [deckY + 0.94, deckY + 1.38].forEach((ry) => {
          const rail = box(0.034, 0.125, platLen + 0.08, mats.timber);
          rail.position.set(wallX - platW - 0.026, ry, 0);
          accessGroup.add(rail);
          [-0.32, 0.32].forEach((bz) => {
            const b = cyl(0.012, 0.012, 0.045, mats.chromeBolt, 8);
            b.rotation.z = Math.PI / 2;
            b.position.set(wallX - platW - 0.032, ry, bz);
            accessGroup.add(b);
          });
        });

        tagExplode(accessGroup, -0.68, 0.35, 0);
        root.add(accessGroup);

        return { root, part: "Poteau ECO-Form 3.00 m · 4 Panneaux ACROW Board + Conti-Lock + Étais Doubles + Plateforme d'Accès" };
      }

      // PHOTO-FAITHFUL ECO-FORM WALL (Dense Vertical Red Ribs + Warm-Beige Backing Board + Eco Couplers/Conti-Lock + Vertical Red Walers + Bolted Double Push-Pull Props!)
      const h = 2.05;
      const pw = 1.18;
      const panelCount = 4;
      const totalW = pw * panelCount;
      const wallZ = -0.48;
      const beigeBoardMat = mats.whiteAcrow;

      // 1. Long Row of 4 Red ECO-Form Horizontal Wall Panels (facing +Z toward camera)
      const wallGroup = new THREE.Group();
      for (let i = 0; i < panelCount; i++) {
        const px = -totalW / 2 + pw / 2 + i * pw;
        const panel = new THREE.Group();

        // Warm-beige ACROW board skin (exact match to photo!)
        const skin = box(pw - 0.014, h - 0.02, 0.022, beigeBoardMat);
        skin.position.set(0, 0, -0.042);
        panel.add(skin);

        // Outer red hollow-section perimeter frame
        const fTop = box(pw - 0.01, 0.075, 0.095, mats.red); fTop.position.set(0,  h / 2 - 0.037, 0);
        const fBot = box(pw - 0.01, 0.075, 0.095, mats.red); fBot.position.set(0, -h / 2 + 0.037, 0);
        const fL   = box(0.068, h, 0.095, mats.red);         fL.position.set(-pw / 2 + 0.034, 0, 0);
        const fR   = box(0.068, h, 0.095, mats.red);         fR.position.set( pw / 2 - 0.034, 0, 0);
        panel.add(fTop, fBot, fL, fR);

        // 2 continuous horizontal red tie-channel rails w/ dark tie-rod holes
        const railYs = [-0.42, 0.42];
        railYs.forEach((ry) => {
          const rail = box(pw - 0.04, 0.068, 0.088, mats.red);
          rail.position.set(0, ry, 0.002);
          panel.add(rail);
          [-0.36, 0, 0.36].forEach((hx) => {
            const hole = cyl(0.016, 0.016, 0.105, mats.dark, 8);
            hole.rotation.x = Math.PI / 2;
            hole.position.set(hx, ry, 0.002);
            panel.add(hole);
          });
        });

        // Dense VERTICAL red inner stiffening ribs (exact signature look of real ECO-Form photo!)
        const ribCount = 6;
        for (let r = 1; r <= ribCount; r++) {
          const rx = -pw / 2 + (r * pw) / (ribCount + 1);
          const vRib = box(0.034, h - 0.11, 0.082, mats.red);
          vRib.position.set(rx, 0, -0.002);
          panel.add(vRib);
        }

        panel.position.set(px, h / 2, wallZ);
        wallGroup.add(panel);
      }

      // Galvanized Eco Couplers / Conti-Lock wedge clamps at every panel seam
      for (let i = 1; i < panelCount; i++) {
        const sx = -totalW / 2 + i * pw;
        [0.26, 0.62, 1.46, 1.78].forEach((cy) => {
          const jaw = box(0.16, 0.056, 0.086, mats.galv);
          jaw.position.set(sx, cy, wallZ + 0.062);
          const wedge = box(0.022, 0.14, 0.042, mats.galv);
          wedge.position.set(sx, cy + 0.012, wallZ + 0.092);
          const pin = box(0.036, 0.036, 0.048, mats.dark);
          pin.position.set(sx, cy, wallZ + 0.082);
          wallGroup.add(jaw, wedge, pin);
        });

        // Short vertical twin-channel red compensation/alignment walers clamped across upper seams (exact photo!)
        [-0.035, 0.035].forEach((dx) => {
          const waler = box(0.036, 0.56, 0.096, mats.red);
          waler.position.set(sx + dx, 1.88, wallZ + 0.095);
          wallGroup.add(waler);
        });
        [1.68, 1.98].forEach((wy) => {
          const clampPlate = box(0.17, 0.048, 0.052, mats.galv);
          clampPlate.position.set(sx, wy, wallZ + 0.118);
          wallGroup.add(clampPlate);
        });
      }

      // Short grey galvanized tie-rod / rebar starter posts peeking above the wall top
      [-1.72, -0.56, 0.56, 1.72].forEach((tx) => {
        const post = cyl(0.022, 0.022, 0.36, mats.concrete, 8);
        post.position.set(tx, h + 0.15, wallZ - 0.08);
        wallGroup.add(post);
      });
      tagExplode(wallGroup, 0, 0, -0.35);
      root.add(wallGroup);

      // 2. Red Telescoping Double Push-Pull Props anchored into Bolted Galvanized Double Base Plates
      const propsGroup = new THREE.Group();
      const propXs = [-1.76, -0.59, 0.59, 1.76];
      propXs.forEach((px) => {
        const plateZ = 0.74;
        // Shared galvanized Double Base Plate bolted directly to slab (matching real photo!)
        const basePlate = box(0.16, 0.024, 0.28, mats.galv);
        basePlate.position.set(px, 0.012, plateZ);
        const lugL = box(0.022, 0.075, 0.085, mats.galv); lugL.position.set(px - 0.042, 0.05, plateZ - 0.03);
        const lugR = box(0.022, 0.075, 0.085, mats.galv); lugR.position.set(px + 0.042, 0.05, plateZ - 0.03);
        propsGroup.add(basePlate, lugL, lugR);

        const pAnchor = new THREE.Vector3(px, 0.055, plateZ - 0.03);
        const pWallTop = new THREE.Vector3(px, 1.56, wallZ + 0.068);
        const pWallLow = new THREE.Vector3(px, 0.34, wallZ + 0.068);

        // Tall upper angled red telescopic prop + silver threaded bottom adjustment spindle
        const pUpperSplit = new THREE.Vector3().lerpVectors(pWallTop, pAnchor, 0.78);
        const pMainUpper = buildStrutBetween(pWallTop, pUpperSplit, 0.024, mats.red);
        const pGalvEnd = buildStrutBetween(pUpperSplit, pAnchor, 0.017, mats.galv);
        const topClevis = box(0.085, 0.075, 0.075, mats.galv);
        topClevis.position.copy(pWallTop);

        // Short lower red kicker strut + silver threaded adjuster
        const pLowSplit = new THREE.Vector3().lerpVectors(pWallLow, pAnchor, 0.72);
        const kRed = buildStrutBetween(pWallLow, pLowSplit, 0.019, mats.red);
        const kGalv = buildStrutBetween(pLowSplit, pAnchor, 0.015, mats.galv);
        const lowClevis = box(0.075, 0.065, 0.065, mats.galv);
        lowClevis.position.copy(pWallLow);

        // Silver adjustment wing handle near base spindle
        const handle = box(0.14, 0.015, 0.015, mats.galv);
        handle.position.copy(pUpperSplit);
        handle.rotation.y = 0.6;

        propsGroup.add(pMainUpper, pGalvEnd, topClevis, kRed, kGalv, lowClevis, handle);
      });
      tagExplode(propsGroup, 0, 0, 0.68);
      root.add(propsGroup);

      // 3. Realistic loose rebar bundle resting on the ground in front (subtle site detail)
      const rebarSite = new THREE.Group();
      for (let b = 0; b < 6; b++) {
        const rod = cyl(0.010, 0.010, 1.45, mats.dark, 6);
        rod.rotation.z = Math.PI / 2;
        rod.rotation.y = 0.14 + (b - 2.5) * 0.035;
        rod.position.set(1.15, 0.012, 1.24 + (b - 2.5) * 0.042);
        rebarSite.add(rod);
      }
      root.add(rebarSite);

      return { root, part: 'Mur ECO-Form 4 Panneaux · Nervures verticales + Panneau ACROW beige + Étais doubles + Clames Conti-Lock' };
    }

    // 5. ACROW Big Steel Panel (Measured vs acrow-big-steel-panel-cover.webp & Handbook P63: Cobalt-Blue Flared Hammerhead Pier Formwork + 9 Horizontal Stiffening Flanges + Sloped Soldiers + Pouring Platform + Rebar + 4 Red/Galv Raker Props)
    if (catalogId === 5) {
      addConcretePad(root, 4.4, 3.8);
      const pierGroup = new THREE.Group();

      // Multi-tiered flared cobalt-blue steel pier shutter shell
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.66, 1.38, 8), mats.cobalt);
      lower.rotation.y = Math.PI / 8;
      lower.position.y = 0.69;
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 0.86, 1.38, 8), mats.cobalt);
      upper.rotation.y = Math.PI / 8;
      upper.position.y = 2.07;
      pierGroup.add(lower, upper);

      // 9 Horizontal steel stiffening rib collars hugging the flare
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        const py = 0.22 + t * 2.42;
        const rad = py < 1.38 ? (0.68 + (py / 1.38) * 0.20) : (0.88 + ((py - 1.38) / 1.38) * 0.56);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(rad + 0.028, 0.024, 8, 8), mats.navy);
        ring.rotation.x = Math.PI / 2;
        ring.rotation.z = Math.PI / 8;
        ring.position.y = py;
        pierGroup.add(ring);
      }

      // 8 Angled twin-channel steel vertical soldiers following the pier flare profile
      for (let a = 0; a < 4; a++) {
        const ang = (a * Math.PI) / 2;
        [-0.32, 0.32].forEach((off) => {
          const pBot = new THREE.Vector3(Math.cos(ang) * 0.68 - Math.sin(ang) * off, 0.08, Math.sin(ang) * 0.68 + Math.cos(ang) * off);
          const pMid = new THREE.Vector3(Math.cos(ang) * 0.88 - Math.sin(ang) * off, 1.38, Math.sin(ang) * 0.88 + Math.cos(ang) * off);
          const pTop = new THREE.Vector3(Math.cos(ang) * 1.42 - Math.sin(ang) * off, 2.74, Math.sin(ang) * 1.42 + Math.cos(ang) * off);
          pierGroup.add(
            buildStrutBetween(pBot, pMid, 0.026, mats.navy),
            buildStrutBetween(pMid, pTop, 0.026, mats.navy)
          );
        });
      }
      tagExplode(pierGroup, 0, 0, 0);
      root.add(pierGroup);

      // Cantilevered Working Deck + 2-Rail Safety Guardrails + Protruding Concrete Core & Rebar
      const catwalk = new THREE.Group();
      const deck = box(2.9, 0.055, 2.9, mats.timber);
      deck.position.y = 2.78;
      const coreConc = box(1.9, 0.14, 1.9, mats.concrete);
      coreConc.position.y = 2.86;
      catwalk.add(deck, coreConc);
      [[-1.40, -1.40], [1.40, -1.40], [-1.40, 1.40], [1.40, 1.40], [0, -1.40], [0, 1.40]].forEach(([gx, gz]) => {
        const post = box(0.036, 0.92, 0.036, mats.red);
        post.position.set(gx, 3.24, gz);
        catwalk.add(post);
      });
      [3.24, 3.64].forEach((ry) => {
        const r1 = box(2.84, 0.032, 0.032, mats.galv); r1.position.set(0, ry, 1.40);
        const r2 = box(2.84, 0.032, 0.032, mats.galv); r2.position.set(0, ry, -1.40);
        const r3 = box(0.032, 0.032, 2.84, mats.galv); r3.position.set(1.40, ry, 0);
        const r4 = box(0.032, 0.032, 2.84, mats.galv); r4.position.set(-1.40, ry, 0);
        catwalk.add(r1, r2, r3, r4);
      });
      tagExplode(catwalk, 0, 0.72, 0);
      root.add(catwalk);

      const topRebar = buildRebarCage(1.2, 1.2, 0.85, 12);
      topRebar.position.y = 2.86;
      root.add(topRebar);

      // 4 Ground-Anchored Red + Silver Telescopic Raker Props bracing the flared head
      const rProps = new THREE.Group();
      [
        { top: new THREE.Vector3(-1.12, 2.25, 0), foot: new THREE.Vector3(-1.85, 0.02, 0) },
        { top: new THREE.Vector3(1.12, 2.25, 0), foot: new THREE.Vector3(1.85, 0.02, 0) },
        { top: new THREE.Vector3(0, 2.25, -1.12), foot: new THREE.Vector3(0, 0.02, -1.85) },
        { top: new THREE.Vector3(0, 2.25, 1.12), foot: new THREE.Vector3(0, 0.02, 1.85) }
      ].forEach((pr) => {
        const midA = new THREE.Vector3().lerpVectors(pr.top, pr.foot, 0.22);
        const midB = new THREE.Vector3().lerpVectors(pr.top, pr.foot, 0.78);
        rProps.add(
          buildStrutBetween(pr.top, midA, 0.017, mats.galv),
          buildStrutBetween(midA, midB, 0.024, mats.red),
          buildStrutBetween(midB, pr.foot, 0.017, mats.galv)
        );
        const shoe = box(0.16, 0.024, 0.16, mats.galv);
        shoe.position.set(pr.foot.x, 0.012, pr.foot.z);
        rProps.add(shoe);
      });
      tagExplode(rProps, 0, -0.15, 0);
      root.add(rProps);

      return { root, part: 'Big Steel Panel · Coquille évasée 9 colliers + Soldiers + Passerelle + 4 Étais' };
    }

    // 6. ACROW TECH-Form System (Handbook P64: Dark ACROW Board + Twin Red Panels + Conti-Lock & Couplers + Double Base Plate Props + Red Access Bracket & Yellow Platform)
    if (catalogId === 6) {
      const rawSpec = (sizeSelect && sizeSelect.value) || 'TFP|3.30|1.20|213.5';
      const [kind, hStr, wStr, kgStr] = rawSpec.split('|');
      const h = parseFloat(hStr) || 3.30;
      const pw = parseFloat(wStr) || 1.20;
      const kg = parseFloat(kgStr) || 213.5;

      const buildTechPanel = (w, height, frameMat = mats.red) => {
        const ribs = Math.max(2, Math.round(height / 0.34));
        const p = buildPanel(w, height, frameMat, mats.whiteAcrow, ribs);
        // Dark concrete-contact backing inside pouring cavity
        const innerSkin = box(w - 0.02, height - 0.02, 0.010, mats.dark);
        innerSkin.position.z = 0.052;
        p.add(innerSkin);
        // Vertical internal ribs based on panel width
        const vCols = w >= 2.0 ? [-w * 0.25, 0, w * 0.25] : (w >= 0.78 ? [0] : []);
        vCols.forEach((vx) => {
          const vRib = box(0.032, height - 0.08, 0.086, frameMat);
          vRib.position.x = vx;
          p.add(vRib);
        });
        return p;
      };

      const addPushPullProps = (xs, wallH, wallZ) => {
        const propsGroup = new THREE.Group();
        const topAnchorY = Math.min(wallH - 0.26, wallH * 0.80);
        const lowAnchorY = Math.max(0.22, Math.min(0.42, wallH * 0.16));
        const shoeZ = wallZ + Math.max(0.95, wallH * 0.50);
        xs.forEach((px) => {
          const pFloor = new THREE.Vector3(px, 0.068, shoeZ);
          const pTopWall = new THREE.Vector3(px, topAnchorY, wallZ + 0.045);
          const pLowWall = new THREE.Vector3(px, lowAnchorY, wallZ + 0.045);

          // Upper long red telescopic push-pull strut + silver screw ends & adjustment collar
          const pTopSplit = new THREE.Vector3().lerpVectors(pTopWall, pFloor, 0.12);
          const pBotSplit = new THREE.Vector3().lerpVectors(pTopWall, pFloor, 0.82);
          const pCollar = new THREE.Vector3().lerpVectors(pTopWall, pFloor, 0.56);
          propsGroup.add(
            buildStrutBetween(pTopWall, pTopSplit, 0.017, mats.galv),
            buildStrutBetween(pTopSplit, pBotSplit, 0.025, mats.red),
            buildStrutBetween(pBotSplit, pFloor, 0.017, mats.galv)
          );
          const collarRing = cyl(0.033, 0.033, 0.068, mats.galv, 10);
          collarRing.position.copy(pCollar);
          collarRing.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            new THREE.Vector3().subVectors(pFloor, pTopWall).normalize()
          );
          propsGroup.add(collarRing);

          // Lower red kicker stabilizer strut sharing same double base plate pivot
          const kSplitA = new THREE.Vector3().lerpVectors(pLowWall, pFloor, 0.16);
          const kSplitB = new THREE.Vector3().lerpVectors(pLowWall, pFloor, 0.80);
          propsGroup.add(
            buildStrutBetween(pLowWall, kSplitA, 0.015, mats.galv),
            buildStrutBetween(kSplitA, kSplitB, 0.022, mats.red),
            buildStrutBetween(kSplitB, pFloor, 0.015, mats.galv)
          );

          // Galvanized clevis brackets bolted to panel ribs
          const topClevis = box(0.078, 0.078, 0.070, mats.galv);
          topClevis.position.copy(pTopWall);
          const lowClevis = box(0.078, 0.072, 0.066, mats.galv);
          lowClevis.position.copy(pLowWall);

          // Heavy Galvanized Double Base Plate (floor shoe + dual side ears + pivot bolt)
          const shoe = new THREE.Group();
          const plate = box(0.15, 0.022, 0.28, mats.galv);
          plate.position.y = 0.011;
          const earL = box(0.016, 0.088, 0.15, mats.galv);
          earL.position.set(-0.044, 0.054, 0);
          const earR = box(0.016, 0.088, 0.15, mats.galv);
          earR.position.set(0.044, 0.054, 0);
          const bolt = cyl(0.014, 0.014, 0.12, mats.chromeBolt, 8);
          bolt.rotation.z = Math.PI / 2;
          bolt.position.set(0, 0.068, 0);
          shoe.add(plate, earL, earR, bolt);
          shoe.position.set(px, 0, shoeZ);

          propsGroup.add(topClevis, lowClevis, shoe);
        });
        tagExplode(propsGroup, 0, 0, 0.65);
        root.add(propsGroup);
      };

      const padW = Math.max(3.8, pw * 2.4 + 1.5);
      const padD = Math.max(3.6, h * 1.15 + 1.2);
      addConcretePad(root, padW, padD);

      if (kind === 'TFCP') {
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
        const boltLevels = h >= 2.0 ? [0.35, h * 0.5, h - 0.35] : [h * 0.28, h * 0.72];
        boltLevels.forEach((by) => {
          [[-half - 0.05, -half - 0.05], [half + 0.05, -half - 0.05], [-half - 0.05, half + 0.05], [half + 0.05, half + 0.05]].forEach(([cx, cz]) => {
            const nut = cyl(0.036, 0.036, 0.035, mats.chromeBolt, 10);
            nut.position.set(cx, by, cz);
            root.add(nut);
          });
        });
        if (h >= 1.0) addPushPullProps([-pw * 0.28, pw * 0.28], h, half + 0.08);
        return { root, part: `TFCP ${h.toFixed(2)}×${pw.toFixed(2)} m (${kg.toFixed(1)} kg) · Coffrage Poteau 4 faces + Étais PPS` };
      }

      if (kind === 'TFIC') {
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

      // Standard Double-Sided Wall (TFP) or Filler Wall (TFFP)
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

      // Detailed Galvanized TECH-Form Couplers & Conti-Lock wedge clamps along seams
      const clampYs = h >= 2.0 ? [h * 0.14, h * 0.40, h * 0.66, h * 0.88] : [h * 0.26, h * 0.74];
      const seamXs = isFiller ? [-pw / 2 - 0.005, pw / 2 + 0.005] : (singleWide ? [-pw * 0.47, pw * 0.47] : [0]);
      clampYs.forEach((cy) => {
        seamXs.forEach((sx) => {
          const cl = new THREE.Group();
          const body = box(0.16, 0.068, 0.065, mats.galv);
          const jaw = box(0.06, 0.082, 0.085, mats.galv);
          jaw.position.set(0, 0, 0.02);
          const wedge = box(0.024, 0.125, 0.032, mats.chromeBolt);
          wedge.position.set(0.015, 0.006, 0.035);
          wedge.rotation.z = -0.12;
          cl.add(body, jaw, wedge);
          cl.position.set(sx, cy, 0.22);
          frontGroup.add(cl);
        });
      });

      tagExplode(frontGroup, 0, 0, 0.45);
      tagExplode(rearGroup, 0, 0, -0.45);
      root.add(frontGroup, rearGroup);

      // Gleaming Chrome DW16 Tie Rods + Round Dished Anchor Plates + Hex Nuts passing through both walls
      const tieXs = singleWide ? [-0.85, 0, 0.85] : (totalW >= 1.1 ? [-totalW * 0.46, 0, totalW * 0.46] : [0]);
      const tieYs = h >= 2.0 ? [h * 0.18, h * 0.50, h * 0.80] : (h >= 0.85 ? [h * 0.28, h * 0.72] : [h * 0.50]);
      tieXs.forEach((tx) => {
        tieYs.forEach((ty) => {
          const rod = cyl(0.012, 0.012, 0.54, mats.chromeBolt, 10);
          rod.rotation.x = Math.PI / 2;
          rod.position.set(tx, ty, 0);
          const plateF = cyl(0.048, 0.048, 0.018, mats.chromeBolt, 14);
          plateF.rotation.x = Math.PI / 2;
          plateF.position.set(tx, ty, 0.225);
          const nutF = cyl(0.022, 0.022, 0.036, mats.galv, 6);
          nutF.rotation.x = Math.PI / 2;
          nutF.position.set(tx, ty, 0.242);
          const plateB = cyl(0.048, 0.048, 0.018, mats.chromeBolt, 14);
          plateB.rotation.x = Math.PI / 2;
          plateB.position.set(tx, ty, -0.225);
          const nutB = cyl(0.022, 0.022, 0.036, mats.galv, 6);
          nutB.rotation.x = Math.PI / 2;
          nutB.position.set(tx, ty, -0.242);
          root.add(rod, plateF, nutF, plateB, nutB);
        });
      });

      // Red Cantilever Access Brackets + Warm Yellow Timber Platform (4 planks) + 3 Tall Red Posts + Double Yellow Guardrails
      if (techFormCatwalk && h >= 1.5) {
        const catwalk = new THREE.Group();
        const deckY = h - 0.50;
        const cw = Math.max(1.8, totalW + 0.10);
        const platD = 0.84;

        [-cw * 0.36, 0, cw * 0.36].forEach((bx) => {
          const arm = box(0.044, 0.048, platD, mats.red);
          arm.position.set(bx, deckY - 0.030, 0.21 + platD / 2);
          const spine = box(0.042, 0.62, 0.046, mats.red);
          spine.position.set(bx, deckY - 0.30, 0.22);
          const knee = buildStrutBetween(
            new THREE.Vector3(bx, deckY - 0.58, 0.21),
            new THREE.Vector3(bx, deckY - 0.03, 0.21 + platD - 0.10),
            0.020,
            mats.red
          );
          const post = box(0.038, 1.38, 0.038, mats.red);
          post.position.set(bx, deckY + 0.67, 0.21 + platD);
          catwalk.add(arm, spine, knee, post);
        });

        const plankCount = 4;
        for (let k = 0; k < plankCount; k++) {
          const pdK = (platD - 0.08) / plankCount - 0.008;
          const plank = box(cw + 0.12, 0.042, pdK, mats.timber);
          plank.position.set(0, deckY + 0.018, 0.26 + pdK / 2 + k * (pdK + 0.008));
          catwalk.add(plank);
        }

        [deckY + 0.82, deckY + 1.24].forEach((by) => {
          const board = box(cw + 0.16, 0.135, 0.032, mats.timber);
          board.position.set(0, by, 0.21 + platD + 0.028);
          catwalk.add(board);
          [-cw * 0.36, 0, cw * 0.36].forEach((bx) => {
            const b = cyl(0.012, 0.012, 0.048, mats.chromeBolt, 8);
            b.rotation.x = Math.PI / 2;
            b.position.set(bx, by, 0.21 + platD + 0.032);
            catwalk.add(b);
          });
        });

        tagExplode(catwalk, 0, 0.55, 0.45);
        root.add(catwalk);
      }

      // 2 Double-Strut Adjustable Push-Pull Props (PPS) + Galvanized Double Base Plates
      const propSpan = Math.max(0.32, totalW * 0.36);
      addPushPullProps([-propSpan, propSpan], h, 0.21);

      const labelType = isFiller ? 'TFFP Compensation' : 'TFP Panneau Voile';
      return {
        root,
        part: `${labelType} ${h.toFixed(2)}×${pw.toFixed(2)} m (${kg.toFixed(1)} kg) · ACROW Board + Conti-Lock + Étais PPS`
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
        const beamXs = [];
        for (let x = -1.35; x <= 1.36; x += 0.27) {
          beamXs.push(x);
          const b = buildH20(2.72);
          b.rotation.z = Math.PI / 2;
          b.rotation.order = 'YXZ';
          b.rotation.y = Math.PI / 2;
          b.position.set(x, 1.36, -0.28);
          h20Row.add(b);
        }
        tagExplode(h20Row, 0, 0, -0.55);
        root.add(h20Row);

        const walers = new THREE.Group();
        [0.45, 1.35, 2.22].forEach((wy) => {
          [-0.036, 0.036].forEach((dy) => {
            const w = box(3.25, 0.042, 0.065, mats.cobalt);
            w.position.set(0, wy + dy, -0.44);
            walers.add(w);
          });
          // H20-to-Soldier Steel Clamps at vertical beam crossings
          beamXs.forEach((bx, bi) => {
            if (bi % 2 === 0) {
              const clip = box(0.075, 0.12, 0.04, mats.galv);
              clip.position.set(bx, wy, -0.39);
              walers.add(clip);
            }
          });
        });
        tagExplode(walers, 0, 0, -0.85);
        root.add(walers);

        const deck = box(3.2, 0.04, 0.65, mats.timber);
        deck.position.set(0, 2.52, -0.78);
        [-1.2, 0, 1.2].forEach((px) => {
          const post = box(0.04, 0.95, 0.04, mats.red);
          post.position.set(px, 2.98, -1.08);
          root.add(post);
        });
        [2.98, 3.38].forEach((ry) => {
          const r = box(3.2, 0.09, 0.03, mats.timber);
          r.position.set(0, ry, -1.10);
          root.add(r);
        });
        tagExplode(deck, 0, 0.55, -0.4);
        root.add(deck);

        [-0.95, 0.95].forEach((px) => {
          const pTop = new THREE.Vector3(px, 2.22, -0.48);
          const pFoot = new THREE.Vector3(px, 0.02, -1.58);
          const tA = new THREE.Vector3().lerpVectors(pTop, pFoot, 0.22);
          const tB = new THREE.Vector3().lerpVectors(pTop, pFoot, 0.78);
          root.add(
            buildStrutBetween(pTop, tA, 0.016, mats.galv),
            buildStrutBetween(tA, tB, 0.023, mats.red),
            buildStrutBetween(tB, pFoot, 0.016, mats.galv)
          );
          const shoe = box(0.14, 0.024, 0.18, mats.galv);
          shoe.position.set(px, 0.012, -1.58);
          root.add(shoe);
        });
        return { root, part: 'Voile Dynamic H20 · Poutrelles + Clames H20 + Filières bleues + Passerelle' };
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

    // 8. ACROW One-Side Shutter — ACROW Brace Frames (ABF) (Hardware Facing +Z Toward Camera!)
    if (catalogId === 8) {
      addConcretePad(root, 4.4, 3.8);
      const h = 2.85;
      const wallFace = box(3.35, h, 0.032, mats.ply);
      wallFace.position.set(0, h / 2, -0.82);
      tagExplode(wallFace, 0, 0, -0.55);
      root.add(wallFace);

      // 11 Dense Vertical Yellow H20 Girders oriented radially against shutter ply
      const h20s = new THREE.Group();
      for (let i = 0; i < 11; i++) {
        const bx = -1.52 + (i * 3.04) / 10;
        const b = buildH20(h);
        b.rotation.z = Math.PI / 2;
        b.rotation.order = 'YXZ';
        b.rotation.y = Math.PI / 2;
        b.position.set(bx, h / 2, -0.70);
        h20s.add(b);
      }
      tagExplode(h20s, 0, 0, -0.25);
      root.add(h20s);

      // 4 Horizontal Cobalt-Blue Double-Channel Alignment Soldiers
      [0.34, 1.12, 1.90, 2.66].forEach((wy) => {
        [-0.034, 0.034].forEach((dy) => {
          const w = box(3.42, 0.042, 0.068, mats.cobalt);
          w.position.set(0, wy + dy, -0.54);
          root.add(w);
        });
      });

      // 4 Two-Tier Modular Cobalt-Blue ABF Brace Frames facing forward (+Z)
      const frameXs = [-1.26, -0.42, 0.42, 1.26];
      const framesGroup = new THREE.Group();
      frameXs.forEach((ax) => {
        const af = new THREE.Group();
        const frontZ = -0.46;
        const midZ = 0.35;
        const rearZ = 1.08;
        const spliceY = 1.48;
        const topY = 2.78;

        // Lower A-Leg Triangle Truss Base (ABF-A) + Floor Screw Jacks
        af.add(
          buildStrutBetween(new THREE.Vector3(ax, 0.08, frontZ), new THREE.Vector3(ax, spliceY, frontZ), 0.045, mats.cobalt),
          buildStrutBetween(new THREE.Vector3(ax, 0.08, rearZ), new THREE.Vector3(ax, spliceY, midZ), 0.045, mats.cobalt),
          buildStrutBetween(new THREE.Vector3(ax, 0.14, frontZ), new THREE.Vector3(ax, 0.14, rearZ), 0.042, mats.cobalt),
          buildStrutBetween(new THREE.Vector3(ax, spliceY, frontZ), new THREE.Vector3(ax, spliceY, midZ), 0.042, mats.cobalt),
          buildStrutBetween(new THREE.Vector3(ax, 0.14, frontZ), new THREE.Vector3(ax, spliceY, midZ), 0.028, mats.cobalt),
          buildStrutBetween(new THREE.Vector3(ax, 0.14, 0.32), new THREE.Vector3(ax, spliceY, frontZ), 0.026, mats.cobalt)
        );
        // Upper Modular Vertical Truss Unit (ABF-B) bolted at splice
        af.add(
          buildStrutBetween(new THREE.Vector3(ax, spliceY, frontZ), new THREE.Vector3(ax, topY, frontZ), 0.040, mats.cobalt),
          buildStrutBetween(new THREE.Vector3(ax, spliceY, midZ), new THREE.Vector3(ax, topY, 0.04), 0.040, mats.cobalt),
          buildStrutBetween(new THREE.Vector3(ax, topY, frontZ), new THREE.Vector3(ax, topY, 0.04), 0.036, mats.cobalt),
          buildStrutBetween(new THREE.Vector3(ax, spliceY, frontZ), new THREE.Vector3(ax, topY, 0.04), 0.024, mats.cobalt)
        );
        // 4-Bolt ABF-A / ABF-B Vertical Splice Plate + Forged Couplers + Anchor Studs
        const splicePlate = box(0.11, 0.18, 0.14, mats.chromeBolt);
        splicePlate.position.set(ax, spliceY, frontZ);
        const shoeFront = box(0.16, 0.026, 0.18, mats.galv);
        shoeFront.position.set(ax, 0.013, frontZ);
        [0.05, -0.05].forEach((dz) => {
          const bStud = cyl(0.011, 0.011, 0.036, mats.chromeBolt, 6);
          bStud.position.set(ax, 0.028, rearZ + dz);
          af.add(bStud);
        });
        // Galvanized rear adjusting jack + floor shoe
        const rearJack = cyl(0.024, 0.024, 0.24, mats.galv, 10);
        rearJack.position.set(ax, 0.12, rearZ);
        const shoeRear = box(0.16, 0.026, 0.18, mats.galv);
        shoeRear.position.set(ax, 0.013, rearZ);
        // Embedded Red Diagonal Floor Anchor Rod transferring fresh concrete uplift to slab
        const anchorRod = buildStrutBetween(new THREE.Vector3(ax + 0.08, 2.15, -0.42), new THREE.Vector3(ax + 0.08, 0.02, 0.68), 0.019, mats.red);
        const anchorShoe = box(0.14, 0.024, 0.18, mats.galv);
        anchorShoe.position.set(ax + 0.08, 0.012, 0.68);
        af.add(splicePlate, shoeFront, rearJack, shoeRear, anchorRod, anchorShoe);
        tagExplode(af, ax * 0.18, 0, 0.52);
        framesGroup.add(af);
      });
      // Horizontal silver inter-frame scaffold bracing tubes across all 4 ABF frames
      [0.65, 1.55].forEach((by, i) => {
        const tieTube = buildStrutBetween(
          new THREE.Vector3(frameXs[0] - 0.12, by, i === 0 ? 0.58 : 0.18),
          new THREE.Vector3(frameXs[3] + 0.12, by, i === 0 ? 0.58 : 0.18),
          0.020,
          mats.galv
        );
        framesGroup.add(tieTube);
      });
      root.add(framesGroup);

      return { root, part: 'ABF Brace Frames · 4 Chevalets modulaires bleus + Tirants rouges + H20 jaunes' };
    }

    // 9. ACROW V.M.C Column (Measured vs acrow-vmc-column-system-cover.webp: Tall Slender 4-Wing Slotted Blue Steel Frames + Phenolic Core + 7 Tiers Red Wedge Clamps + Rebar Starter Bars + Ground-Anchored Double Push-Pull Props)
    if (catalogId === 9) {
      addConcretePad(root, 3.6, 3.6);
      const h = 3.25;
      const cage = buildRebarCage(0.42, 0.42, 3.92, 8);
      root.add(cage);

      // 4 Windmill-Overlapped Cobalt-Blue V.M.C Slotted Column Panels
      [
        { pos: [-0.14, h / 2, -0.34], rot: 0, exp: [0, 0, -0.6] },
        { pos: [0.34, h / 2, -0.14], rot: Math.PI / 2, exp: [0.6, 0, 0] },
        { pos: [0.14, h / 2, 0.34], rot: Math.PI, exp: [0, 0, 0.6] },
        { pos: [-0.34, h / 2, 0.14], rot: -Math.PI / 2, exp: [-0.6, 0, 0] }
      ].forEach((o) => {
        const panel = buildPanel(0.92, h, mats.cobalt, mats.ply, 11);
        panel.rotation.y = o.rot;
        panel.position.set(...o.pos);
        // Orange-Red Cast Wing-Nut & Wedge Pin Assemblies locking the windmill overhang slots
        [0.24, 0.72, 1.20, 1.68, 2.16, 2.64, 3.06].forEach((cy) => {
          const collar = box(0.11, 0.055, 0.125, mats.red);
          collar.position.set(0.36, cy - h / 2, 0.02);
          const wedgePin = box(0.024, 0.105, 0.032, mats.galv);
          wedgePin.position.set(0.36, cy - h / 2, 0.05);
          panel.add(collar, wedgePin);
        });
        tagExplode(panel, ...o.exp);
        root.add(panel);
      });

      // 2 Ground-Anchored Red + Silver Telescopic Double-Strut Push-Pull Props
      const vmcProps = new THREE.Group();
      [
        { top: new THREE.Vector3(0, 2.35, 0.39), low: new THREE.Vector3(0, 0.42, 0.39), foot: new THREE.Vector3(0, 0.02, 1.55) },
        { top: new THREE.Vector3(0.39, 2.35, 0), low: new THREE.Vector3(0.39, 0.42, 0), foot: new THREE.Vector3(1.55, 0.02, 0) }
      ].forEach((pr) => {
        const tA = new THREE.Vector3().lerpVectors(pr.top, pr.foot, 0.22);
        const tB = new THREE.Vector3().lerpVectors(pr.top, pr.foot, 0.78);
        vmcProps.add(
          buildStrutBetween(pr.top, tA, 0.015, mats.galv),
          buildStrutBetween(tA, tB, 0.022, mats.red),
          buildStrutBetween(tB, pr.foot, 0.015, mats.galv),
          buildStrutBetween(pr.low, pr.foot, 0.015, mats.red)
        );
        const shoe = box(0.15, 0.026, 0.20, mats.galv);
        shoe.position.set(pr.foot.x, 0.013, pr.foot.z);
        shoe.lookAt(0, 0.013, 0);
        vmcProps.add(shoe);
      });
      tagExplode(vmcProps, 0.35, 0, 0.35);
      root.add(vmcProps);

      return { root, part: 'Poteau V.M.C · 4 Panneaux moulin bleus + 7 niveaux clavettes rouges + 2 Étais doubles' };
    }

    // 10. ACROW Circular Column (Measured vs acrow-circular-column-cover.webp: Tall Bolted Blue Twin Half-Shells + Rib Rings + Cantilever Top Guardrail Cage + Side Silver Access Ladder + Rebar + 2 Ground-Anchored Red Rakers)
    if (catalogId === 10) {
      addConcretePad(root, 3.8, 3.8);
      const h = 3.22;
      const r = 0.36;
      const cage = buildRebarCage(0.44, 0.44, 3.88, 12);
      root.add(cage);

      [-1, 1].forEach((side) => {
        const shellGroup = new THREE.Group();
        const geo = new THREE.CylinderGeometry(r, r, h, 28, 1, true, side === 1 ? -Math.PI / 2 : Math.PI / 2, Math.PI);
        const m = mats.cobalt.clone();
        m.side = THREE.DoubleSide;
        const shell = new THREE.Mesh(geo, m);
        shell.position.y = h / 2;
        shell.castShadow = true;
        shellGroup.add(shell);

        [0.18, 0.62, 1.06, 1.50, 1.94, 2.38, 2.82, 3.16].forEach((ry) => {
          const ringGeo = new THREE.TorusGeometry(r + 0.032, 0.020, 8, 28, Math.PI);
          const ring = new THREE.Mesh(ringGeo, mats.cobalt);
          ring.rotation.x = Math.PI / 2;
          ring.rotation.z = side === 1 ? -Math.PI / 2 : Math.PI / 2;
          ring.position.y = ry;
          shellGroup.add(ring);
        });

        [-r, r].forEach((fz) => {
          const flange = box(0.085, h, 0.026, mats.navy);
          flange.position.set(side * 0.02, h / 2, fz);
          shellGroup.add(flange);
        });

        tagExplode(shellGroup, side * 0.6, 0, 0);
        root.add(shellGroup);
      });

      // Side-Mounted Top Pouring Basket Platform + Railings + Vertical Silver Access Ladder (exact cover silhouette)
      const basket = new THREE.Group();
      const deck = box(0.85, 0.04, 0.92, mats.cobalt);
      deck.position.set(-0.62, h - 0.18, 0);
      basket.add(deck);
      [[-1.02, -0.44], [-1.02, 0.44], [-0.22, -0.44], [-0.22, 0.44]].forEach(([px, pz]) => {
        const p = box(0.035, 0.92, 0.035, mats.navy);
        p.position.set(px, h + 0.28, pz);
        basket.add(p);
      });
      [h + 0.25, h + 0.72].forEach((gy) => {
        const g1 = box(0.03, 0.03, 0.90, mats.cobalt); g1.position.set(-1.02, gy, 0);
        const g2 = box(0.82, 0.03, 0.03, mats.cobalt); g2.position.set(-0.62, gy, 0.44);
        const g3 = box(0.82, 0.03, 0.03, mats.cobalt); g3.position.set(-0.62, gy, -0.44);
        basket.add(g1, g2, g3);
      });
      // Vertical Silver Access Ladder on +X side
      [-0.14, 0.14].forEach((lz) => {
        const rail = box(0.028, h + 0.35, 0.028, mats.galv);
        rail.position.set(r + 0.14, (h + 0.35) / 2, lz);
        basket.add(rail);
      });
      for (let ly = 0.28; ly <= h + 0.22; ly += 0.28) {
        const rung = cyl(0.011, 0.011, 0.28, mats.galv, 8);
        rung.rotation.x = Math.PI / 2;
        rung.position.set(r + 0.14, ly, 0);
        basket.add(rung);
      }
      tagExplode(basket, 0, 0.55, 0);
      root.add(basket);

      // 2 Ground-Anchored Red Raker Props
      [[-1, 0.40, 1.48], [1, 0.40, 1.48]].forEach(([sx, tz, fz]) => {
        const topP = new THREE.Vector3(sx * 0.22, 2.38, tz * 0.88);
        const botP = new THREE.Vector3(sx * 1.15, 0.02, fz);
        const propStrut = buildStrutBetween(topP, botP, 0.024, mats.red);
        const shoe = box(0.14, 0.024, 0.18, mats.galv);
        shoe.position.set(botP.x, 0.012, botP.z);
        tagExplode(propStrut, sx * 0.4, 0, 0.3);
        root.add(propStrut, shoe);
      });

      return { root, part: 'Coffrage Poteau Circulaire · Demi-coquilles bleues + Panier garde-corps + Échelle + Étais rouges' };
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
      // Real Node-to-Node Red Diagonal Tubular Braces (prominent in acrow-cup-lock-system-cover.webp)
      ledgers.add(
        buildStrutBetween(new THREE.Vector3(-1.25, 0.45, 0.75), new THREE.Vector3(0, 2.15, 0.75), 0.021, mats.red),
        buildStrutBetween(new THREE.Vector3(1.25, 0.45, 0.75), new THREE.Vector3(0, 2.15, 0.75), 0.021, mats.red),
        buildStrutBetween(new THREE.Vector3(-1.25, 0.45, -0.75), new THREE.Vector3(0, 2.15, -0.75), 0.021, mats.red),
        buildStrutBetween(new THREE.Vector3(1.25, 0.45, -0.75), new THREE.Vector3(0, 2.15, -0.75), 0.021, mats.red)
      );
      tagExplode(ledgers, 0, 0.28, 0);
      root.add(ledgers);

      // Red Steel Open-Web Lattice Truss Primary Beams (exact triangular web seen in cover!) + Dark Plywood Deck
      const deckGroup = new THREE.Group();
      [-0.75, 0.75].forEach((z) => {
        const topCh = box(2.84, 0.032, 0.06, mats.red); topCh.position.set(0, h + 0.16, z);
        const botCh = box(2.84, 0.028, 0.06, mats.red); botCh.position.set(0, h + 0.04, z);
        deckGroup.add(topCh, botCh);
        for (let wx = -1.30; wx < 1.28; wx += 0.28) {
          deckGroup.add(
            buildStrutBetween(new THREE.Vector3(wx, h + 0.04, z), new THREE.Vector3(wx + 0.14, h + 0.16, z), 0.011, mats.red),
            buildStrutBetween(new THREE.Vector3(wx + 0.14, h + 0.16, z), new THREE.Vector3(wx + 0.28, h + 0.04, z), 0.011, mats.red)
          );
        }
      });
      const deck = box(2.85, 0.032, 1.75, mats.ply);
      deck.position.set(0, h + 0.20, 0);
      deckGroup.add(deck);
      tagExplode(deckGroup, 0, 0.65, 0);
      root.add(deckGroup);
      return { root, part: 'Montants Cup-Lock argent + Diagonales & Poutres treillis rouges' };
    }

    // 12. ACROW Ring-Lock Scaffolding (Photo-Faithful 2x2 Perimeter Galvanized Tower: Timber Sole Boards, Base Jacks, 8 Standards w/ Rosettes, Perforated Metal Decks w/ C-Ribs, Diagonal Braces, Rebar Column Core & Scafftag)
    if (catalogId === 12) {
      // Concrete foundation & timber sole boards directly on site ground
      const siteBase = new THREE.Group();
      const pad = box(3.05, 0.14, 3.05, mats.concrete);
      pad.position.set(0, 0.07, 0);
      siteBase.add(pad);

      // Raised inner concrete footing pedestal: black bitumen-waterproofed sides + grey concrete TOP slab (exact close-up match!)
      const footingSides = box(1.52, 0.28, 1.52, mats.dark);
      footingSides.position.set(0, 0.28, 0);
      const footingTop = box(1.48, 0.032, 1.48, mats.concrete);
      footingTop.position.set(0, 0.422, 0);
      siteBase.add(footingSides, footingTop);

      // Reinforced concrete column starter rebar cage rising all the way up under the upper deck
      const rebarCage = new THREE.Group();
      const rBars = [
        [-0.24, -0.24], [-0.08, -0.24], [0.08, -0.24], [0.24, -0.24],
        [-0.24, -0.08],                                [0.24, -0.08],
        [-0.24,  0.08],                                [0.24,  0.08],
        [-0.24,  0.24], [-0.08,  0.24], [0.08,  0.24], [0.24,  0.24]
      ];
      const rebarMat = mats.dark;
      rBars.forEach(([rx, rz], idx) => {
        const barH = idx % 3 === 0 ? 2.68 : 2.38;
        const bar = cyl(0.011, 0.011, barH, rebarMat, 6);
        bar.position.set(rx, 0.42 + barH / 2, rz);
        rebarCage.add(bar);
      });
      // Dense steel stirrup hoops + inner cross-ties along column cage
      for (let sy = 0.50; sy <= 1.92; sy += 0.10) {
        const sFront = box(0.50, 0.011, 0.011, rebarMat); sFront.position.set(0, sy,  0.24);
        const sBack  = box(0.50, 0.011, 0.011, rebarMat); sBack.position.set(0, sy, -0.24);
        const sLeft  = box(0.011, 0.011, 0.50, rebarMat); sLeft.position.set(-0.24, sy, 0);
        const sRight = box(0.011, 0.011, 0.50, rebarMat); sRight.position.set( 0.24, sy, 0);
        rebarCage.add(sFront, sBack, sLeft, sRight);
        if (Math.round(sy * 100) % 20 === 0) {
          const tieX = box(0.48, 0.009, 0.009, rebarMat); tieX.position.set(0, sy, 0);
          const tieZ = box(0.009, 0.009, 0.48, rebarMat); tieZ.position.set(0, sy, 0);
          rebarCage.add(tieX, tieZ);
        }
      }
      siteBase.add(rebarCage);

      // Small timber sole boards running beneath perimeter standards
      const xs = [-1.12, 0, 1.12];
      const zs = [-1.12, 0, 1.12];
      zs.forEach((z) => {
        const sole = box(2.68, 0.055, 0.22, mats.wood || mats.h20);
        sole.position.set(0, 0.165, z);
        siteBase.add(sole);
      });
      root.add(siteBase);

      // Helper: Perforated Hot-Dip Galvanized Steel Plank with underside C-ribs & end hooks
      const plankMat = mats.galv;
      function buildGalvDeck(x0, x1, zCenter, yTop, widthZ) {
        const lenX = Math.abs(x1 - x0) - 0.05;
        const cx = (x0 + x1) / 2;
        const deck = new THREE.Group();
        const top = box(lenX, 0.036, widthZ, plankMat);
        top.position.set(cx, yTop, zCenter);
        deck.add(top);
        // Subtle dark perforation rows along deck surface
        const numSlots = Math.max(4, Math.round(lenX / 0.18));
        for (let s = 0; s < numSlots; s++) {
          const sx = cx - lenX / 2 + 0.11 + (s * (lenX - 0.22)) / Math.max(1, numSlots - 1);
          const slot = box(0.045, 0.008, widthZ - 0.08, mats.dark);
          slot.position.set(sx, yTop + 0.016, zCenter);
          deck.add(slot);
        }
        // Side C-channel skirts & underside stiffening ribs
        [-widthZ / 2 + 0.015, widthZ / 2 - 0.015].forEach((dz) => {
          const skirt = box(lenX, 0.058, 0.016, plankMat);
          skirt.position.set(cx, yTop - 0.025, zCenter + dz);
          deck.add(skirt);
        });
        for (let r = -1; r <= 1; r++) {
          const rib = box(0.025, 0.032, widthZ - 0.04, mats.dark);
          rib.position.set(cx + r * (lenX * 0.28), yTop - 0.032, zCenter);
          deck.add(rib);
        }
        // End wedge hook locks gripping ledgers
        [cx - lenX / 2 - 0.015, cx + lenX / 2 + 0.015].forEach((hx) => {
          const hook = box(0.04, 0.045, widthZ * 0.72, mats.galv);
          hook.position.set(hx, yTop - 0.006, zCenter);
          deck.add(hook);
        });
        return deck;
      }

      // Vertical levels matching the multi-tier real site photo
      const tiers = [0.34, 1.04, 1.74, 2.44, 3.14, 3.84];
      const allRosettes = [0.34, 0.69, 1.04, 1.39, 1.74, 2.09, 2.44, 2.79, 3.14, 3.49, 3.84];
      const postH = 3.92;

      // Helper: AUTHENTIC EN 12810 8-Hole Ring-Lock Rosette (ExtrudeGeometry w/ 4 orthogonal + 4 wider diagonal slots!)
      const rosetteShape = new THREE.Shape();
      rosetteShape.absarc(0, 0, 0.068, 0, Math.PI * 2, false);
      // Center bore for Ø48.3mm standard
      const bore = new THREE.Path();
      bore.absarc(0, 0, 0.025, 0, Math.PI * 2, true);
      rosetteShape.holes.push(bore);
      // 4 small orthogonal holes (0°, 90°, 180°, 270°) for horizontal ledgers
      for (let a = 0; a < 4; a++) {
        const ang = (a * Math.PI) / 2;
        const hx = Math.cos(ang) * 0.047, hy = Math.sin(ang) * 0.047;
        const hole = new THREE.Path();
        hole.absarc(hx, hy, 0.0085, 0, Math.PI * 2, true);
        rosetteShape.holes.push(hole);
      }
      // 4 larger angled slots (45°, 135°, 225°, 315°) for diagonal braces
      for (let a = 0; a < 4; a++) {
        const ang = (a * Math.PI) / 2 + Math.PI / 4;
        const hx = Math.cos(ang) * 0.047, hy = Math.sin(ang) * 0.047;
        const slot = new THREE.Path();
        slot.absarc(hx, hy, 0.0115, 0, Math.PI * 2, true);
        rosetteShape.holes.push(slot);
      }
      const rosetteGeo = new THREE.ExtrudeGeometry(rosetteShape, { depth: 0.012, bevelEnabled: false, curveSegments: 16 });
      rosetteGeo.rotateX(Math.PI / 2);

      // 1. 8 Perimeter Galvanized Standards (Ø48.3mm w/ Base Collar, Screw Jack, Real 8-Hole Rosettes & Spigot Joints!)
      const standardsGroup = new THREE.Group();
      xs.forEach((x, xi) => {
        zs.forEach((z, zi) => {
          if (xi === 1 && zi === 1) return; // Open central shaft around rebar cage
          const leg = new THREE.Group();
          // Adjustable Base Jack (base plate + threaded spindle + wing nut)
          const basePlate = box(0.15, 0.018, 0.15, mats.galv);
          basePlate.position.set(x, 0.20, z);
          const spindle = cyl(0.019, 0.019, 0.22, mats.galv, 10);
          spindle.position.set(x, 0.30, z);
          const wingNut = cyl(0.040, 0.040, 0.024, mats.galv, 12);
          wingNut.position.set(x, 0.28, z);
          const nutHandleL = box(0.095, 0.012, 0.014, mats.galv); nutHandleL.position.set(x, 0.28, z);
          // Authentic Base Collar (Ø57mm OD sleeve sitting on base jack w/ integrated bottom rosette)
          const baseCollar = cyl(0.030, 0.030, 0.24, mats.galv, 12);
          baseCollar.position.set(x, 0.36, z);
          // Vertical standard tube (Ø48.3mm)
          const post = cyl(0.0245, 0.0245, postH, mats.galv, 12);
          post.position.set(x, 0.28 + postH / 2, z);
          // Spigot joint connector ring at 2.0m height lift
          const spigotRing = cyl(0.029, 0.029, 0.08, mats.dark, 12);
          spigotRing.position.set(x, 2.26, z);
          const spigotPin = cyl(0.008, 0.008, 0.078, mats.galv, 8);
          spigotPin.rotation.z = Math.PI / 2; spigotPin.position.set(x, 2.26, z);
          leg.add(basePlate, spindle, wingNut, nutHandleL, baseCollar, post, spigotRing, spigotPin);

          // 11 REAL 8-hole extruded Ring-Lock Rosettes welded every 35cm (visual scale for 50cm spec)
          allRosettes.forEach((ry) => {
            const rMesh = new THREE.Mesh(rosetteGeo, mats.galv);
            rMesh.position.set(x, ry + 0.006, z);
            leg.add(rMesh);
          });

          // Crisp red/white inspection Scafftag on front-left corner standard
          if (xi === 0 && zi === 2) {
            const tag = box(0.065, 0.19, 0.014, mats.white || mats.galv);
            tag.position.set(x - 0.048, 0.88, z + 0.038);
            const tagTop = box(0.066, 0.052, 0.016, mats.red);
            tagTop.position.set(x - 0.048, 0.945, z + 0.039);
            leg.add(tag, tagTop);
          }

          tagExplode(leg, x * 0.22, 0, z * 0.22);
          standardsGroup.add(leg);
        });
      });
      root.add(standardsGroup);

      // 2. Real Forged Ledger Wedge-Heads w/ Captive Tapered Wedge Pins + Forged Diagonal Wedge-Heads
      const bracingGroup = new THREE.Group();
      function addForgedWedgeHead(pt, dirVec, isDiag) {
        const jaw = box(0.046, isDiag ? 0.044 : 0.038, 0.032, mats.galv);
        jaw.position.copy(pt);
        jaw.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dirVec.clone().normalize());
        // Captive tapered gravity-lock wedge pin hammered vertically through the rosette hole!
        const wedge = box(0.012, 0.088, 0.018, mats.dark);
        wedge.position.set(pt.x, pt.y + 0.008, pt.z);
        wedge.rotation.z = isDiag ? 0.12 : 0.08;
        const wedgeTop = box(0.022, 0.014, 0.024, mats.galv);
        wedgeTop.position.set(pt.x, pt.y + 0.052, pt.z);
        bracingGroup.add(jaw, wedge, wedgeTop);
      }

      function addRLedger(p1, p2) {
        const dir = new THREE.Vector3().subVectors(p2, p1).normalize();
        const bar = buildStrutBetween(p1, p2, 0.020, mats.galv);
        bracingGroup.add(bar);
        addForgedWedgeHead(new THREE.Vector3().lerpVectors(p1, p2, 0.045), dir, false);
        addForgedWedgeHead(new THREE.Vector3().lerpVectors(p1, p2, 0.955), dir.clone().negate(), false);
      }

      // Perimeter & cross ledgers at every working tier
      tiers.forEach((y) => {
        // Outer X ledgers (front z=+1.12, back z=-1.12)
        for (let i = 0; i < 2; i++) {
          addRLedger(new THREE.Vector3(xs[i], y, zs[0]), new THREE.Vector3(xs[i + 1], y, zs[0]));
          addRLedger(new THREE.Vector3(xs[i], y, zs[2]), new THREE.Vector3(xs[i + 1], y, zs[2]));
        }
        // Outer Z ledgers (left x=-1.12, right x=+1.12)
        for (let j = 0; j < 2; j++) {
          addRLedger(new THREE.Vector3(xs[0], y, zs[j]), new THREE.Vector3(xs[0], y, zs[j + 1]));
          addRLedger(new THREE.Vector3(xs[2], y, zs[j]), new THREE.Vector3(xs[2], y, zs[j + 1]));
        }
        // Middle transom bars supporting the planks around the open shaft (omitting through column center at lower levels)
        if (y >= 2.40) {
          addRLedger(new THREE.Vector3(xs[0], y, zs[1]), new THREE.Vector3(xs[2], y, zs[1]));
          addRLedger(new THREE.Vector3(xs[1], y, zs[0]), new THREE.Vector3(xs[1], y, zs[2]));
        }
      });

      // Alternating single-bay diagonal braces matching the real photo's crisp silhouette
      const diagFaces = [
        { a: [0, 2], b: [1, 2], tiers: [0, 2, 4] },
        { a: [1, 2], b: [2, 2], tiers: [1, 3] },
        { a: [0, 0], b: [1, 0], tiers: [1, 3] },
        { a: [1, 0], b: [2, 0], tiers: [0, 2, 4] },
        { a: [0, 0], b: [0, 1], tiers: [0, 2] },
        { a: [0, 1], b: [0, 2], tiers: [1, 3] },
        { a: [2, 0], b: [2, 1], tiers: [1, 3] },
        { a: [2, 1], b: [2, 2], tiers: [0, 2, 4] },
      ];
      diagFaces.forEach((f) => {
        f.tiers.forEach((ti) => {
          const y0 = tiers[ti], y1 = tiers[ti + 1];
          const pA = new THREE.Vector3(xs[f.a[0]], y0, zs[f.a[1]]);
          const pB = new THREE.Vector3(xs[f.b[0]], y1, zs[f.b[1]]);
          const dVec = new THREE.Vector3().subVectors(pB, pA).normalize();
          bracingGroup.add(buildStrutBetween(pA, pB, 0.017, mats.galv));
          // Authentic forged swivel diagonal wedge-heads locking into wide 45° rosette holes!
          addForgedWedgeHead(new THREE.Vector3().lerpVectors(pA, pB, 0.045), dVec, true);
          addForgedWedgeHead(new THREE.Vector3().lerpVectors(pA, pB, 0.955), dVec.clone().negate(), true);
        });
      });
      tagExplode(bracingGroup, 0, 0.28, 0);
      root.add(bracingGroup);

      // 3. Multi-Level Perforated Galvanized Steel Planks (Metal Decks)
      const decksGroup = new THREE.Group();
      // Starter deck along front-left bay (resting right above footing edge)
      decksGroup.add(buildGalvDeck(xs[0], xs[2], 0.88, 0.36, 0.34));
      decksGroup.add(buildGalvDeck(xs[0], xs[2], 0.50, 0.36, 0.34));

      // Mid working deck (y=1.76) with protective phenolic dark shutter plate leaning inside
      decksGroup.add(buildGalvDeck(xs[0], xs[2], 0.88, 1.76, 0.34));
      decksGroup.add(buildGalvDeck(xs[0], xs[2], -0.88, 1.76, 0.34));
      const darkBoard = box(0.46, 0.58, 0.025, mats.darkAcrow || mats.dark);
      darkBoard.position.set(-0.22, 2.06, 0.34);
      decksGroup.add(darkBoard);

      // Internal galvanized angled access ladder inside back-right bay (visible in close-up photo)
      const ladder = new THREE.Group();
      const lBotL = new THREE.Vector3(0.42, 0.34, -0.92), lTopL = new THREE.Vector3(0.18, 1.82, -0.34);
      const lBotR = new THREE.Vector3(0.76, 0.34, -0.92), lTopR = new THREE.Vector3(0.52, 1.82, -0.34);
      ladder.add(buildStrutBetween(lBotL, lTopL, 0.017, mats.galv));
      ladder.add(buildStrutBetween(lBotR, lTopR, 0.017, mats.galv));
      for (let k = 1; k <= 6; k++) {
        const frac = k / 7;
        const pL = new THREE.Vector3().lerpVectors(lBotL, lTopL, frac);
        const pR = new THREE.Vector3().lerpVectors(lBotR, lTopR, frac);
        ladder.add(buildStrutBetween(pL, pR, 0.012, mats.galv));
      }
      root.add(ladder);

      // Front-left red/white safety perimeter warning barrier tube (exact close-up detail!)
      const warnPost = cyl(0.022, 0.022, 0.72, mats.galv, 10);
      warnPost.position.set(-1.38, 0.42, 1.38);
      root.add(warnPost);
      for (let seg = 0; seg < 6; seg++) {
        const barMat = seg % 2 === 0 ? mats.red : (mats.white || mats.galv);
        const barSeg = cyl(0.020, 0.020, 0.24, barMat, 10);
        barSeg.rotation.z = Math.PI / 2;
        barSeg.position.set(-1.24 + seg * 0.24, 0.74, 1.38);
        root.add(barSeg);
      }

      // Upper working deck (y=3.16) framing right & left bays with underside C-ribs
      decksGroup.add(buildGalvDeck(xs[0], xs[1], 0.86, 3.16, 0.34));
      decksGroup.add(buildGalvDeck(xs[0], xs[1], 0.48, 3.16, 0.34));
      decksGroup.add(buildGalvDeck(xs[1], xs[2], 0.86, 3.16, 0.34));
      decksGroup.add(buildGalvDeck(xs[1], xs[2], -0.86, 3.16, 0.34));
      decksGroup.add(buildGalvDeck(xs[1], xs[2], -0.48, 3.16, 0.34));

      // Top full perimeter access deck (y=3.86)
      decksGroup.add(buildGalvDeck(xs[0], xs[2], 0.88, 3.86, 0.34));
      decksGroup.add(buildGalvDeck(xs[0], xs[2], -0.88, 3.86, 0.34));
      tagExplode(decksGroup, 0, 0.72, 0);
      root.add(decksGroup);

      return { root, part: 'Tour Ring-Lock Galvanisée 2×2 : Vérins + Rosaces + Plateaux perforés + Diagonales + Noyau béton/ferraillage' };
    }

    // 13. ACROW Combishore System (Measured vs acrow-combishore-system-cover.webp: 4x3 = 12 Galvanized Legs + 3 Tiers + Black Horizontal Collar Bars + Node-to-Node Diagonals + 12 Top 4-Prong Forkheads)
    if (catalogId === 13) {
      addConcretePad(root, 4.4, 3.4);
      const xs = [-1.44, -0.48, 0.48, 1.44];
      const zs = [-0.90, 0, 0.90];
      const tiers = [0.28, 1.18, 2.08, 2.98];
      const h = 3.05;

      xs.forEach((x) => {
        zs.forEach((z) => {
          const leg = new THREE.Group();
          const plate = box(0.16, 0.022, 0.16, mats.galv); plate.position.set(x, 0.011, z);
          const screw = cyl(0.018, 0.018, 0.18, mats.galv, 10); screw.position.set(x, 0.10, z);
          const tube = cyl(0.034, 0.034, h, mats.galv, 12); tube.position.set(x, h / 2 + 0.12, z);
          const uStem = cyl(0.018, 0.018, 0.18, mats.galv, 10); uStem.position.set(x, h + 0.22, z);
          const uBase = box(0.16, 0.024, 0.16, mats.galv); uBase.position.set(x, h + 0.30, z);
          leg.add(plate, screw, tube, uStem, uBase);
          [[-0.055, -0.055], [0.055, -0.055], [-0.055, 0.055], [0.055, 0.055]].forEach(([px, pz]) => {
            const prong = box(0.02, 0.11, 0.02, mats.galv);
            prong.position.set(x + px, h + 0.36, z + pz);
            leg.add(prong);
          });
          tagExplode(leg, x * 0.16, 0, z * 0.22);
          root.add(leg);
        });
      });

      const frameGroup = new THREE.Group();
      // Horizontal ledgers + dark locking collar ties (distinct dark accents seen in Combishore cover)
      tiers.forEach((ly) => {
        for (let xi = 0; xi < xs.length - 1; xi++) {
          zs.forEach((z) => {
            frameGroup.add(buildStrutBetween(new THREE.Vector3(xs[xi], ly, z), new THREE.Vector3(xs[xi + 1], ly, z), 0.016, mats.galv));
          });
        }
        for (let zi = 0; zi < zs.length - 1; zi++) {
          xs.forEach((x) => {
            frameGroup.add(buildStrutBetween(new THREE.Vector3(x, ly, zs[zi]), new THREE.Vector3(x, ly, zs[zi + 1]), 0.016, mats.dark));
          });
        }
      });
      // Node-to-node diagonal X-braces across all 3 tiers
      for (let ti = 0; ti < tiers.length - 1; ti++) {
        const y0 = tiers[ti], y1 = tiers[ti + 1];
        for (let xi = 0; xi < xs.length - 1; xi++) {
          [zs[0], zs[2]].forEach((z) => {
            frameGroup.add(
              buildStrutBetween(new THREE.Vector3(xs[xi], y0, z), new THREE.Vector3(xs[xi + 1], y1, z), 0.013, mats.galv),
              buildStrutBetween(new THREE.Vector3(xs[xi + 1], y0, z), new THREE.Vector3(xs[xi], y1, z), 0.013, mats.galv)
            );
          });
        }
        [xs[0], xs[3]].forEach((x) => {
          for (let zi = 0; zi < zs.length - 1; zi++) {
            frameGroup.add(
              buildStrutBetween(new THREE.Vector3(x, y0, zs[zi]), new THREE.Vector3(x, y1, zs[zi + 1]), 0.013, mats.galv),
              buildStrutBetween(new THREE.Vector3(x, y1, zs[zi]), new THREE.Vector3(x, y0, zs[zi + 1]), 0.013, mats.galv)
            );
          }
        });
      }
      tagExplode(frameGroup, 0, 0.35, 0);
      root.add(frameGroup);
      return { root, part: 'Combishore 12 pieds (3×2 travées · 200 kN) + Croisillons & 12 têtes fourches U' };
    }

    // 14. ACROW Shorebrace Table Form / Shore Brace Frame — Full Hot-Dip Galvanized Finish
    if (catalogId === 14) {
      if (shorebraceMode === 'frame') {
        addConcretePad(root, 3.4, 3.4);

        const halfX = 0.66;
        const halfZ = 0.66;
        const xs = [-halfX, halfX];
        const zs = [-halfZ, halfZ];
        const tier1Y0 = 0.28, tier1Y1 = 1.66; // Lower Shorebrace Frame
        const tier2Y0 = 1.66, tier2Y1 = 3.04; // Mid Shorebrace Frame
        const tier3Y0 = 3.04, tier3Y1 = 4.22; // Top Shorebrace Telescopic Frame

        const jacksGroup = new THREE.Group();
        const framesGroup = new THREE.Group();
        const connectorsGroup = new THREE.Group();
        const bracesGroup = new THREE.Group();

        // 1. 4 × Post Head Jacks (Base Screw Jacks) + 4 × Top U-Head Jacks
        xs.forEach((x) => {
          zs.forEach((z) => {
            const bPlate = box(0.18, 0.018, 0.18, mats.galv);
            bPlate.position.set(x, 0.009, z);
            const bStem = cyl(0.017, 0.017, 0.30, mats.chromeBolt, 10);
            bStem.position.set(x, 0.15, z);
            const bNut = cyl(0.036, 0.036, 0.022, mats.galv, 10);
            bNut.position.set(x, 0.16, z);
            const bHandle = box(0.14, 0.014, 0.014, mats.chromeBolt);
            bHandle.position.set(x, 0.16, z);
            bHandle.rotation.y = Math.PI / 4;
            jacksGroup.add(bPlate, bStem, bNut, bHandle);

            const uStem = cyl(0.017, 0.017, 0.28, mats.chromeBolt, 10);
            uStem.position.set(x, tier3Y1 + 0.12, z);
            const uNut = cyl(0.036, 0.036, 0.022, mats.galv, 10);
            uNut.position.set(x, tier3Y1 + 0.11, z);
            const uHandle = box(0.13, 0.014, 0.014, mats.chromeBolt);
            uHandle.position.set(x, tier3Y1 + 0.11, z);
            const uBase = box(0.16, 0.020, 0.16, mats.galv);
            uBase.position.set(x, tier3Y1 + 0.26, z);
            const uEarL = box(0.018, 0.10, 0.16, mats.galv);
            uEarL.position.set(x - 0.071, tier3Y1 + 0.32, z);
            const uEarR = box(0.018, 0.10, 0.16, mats.galv);
            uEarR.position.set(x + 0.071, tier3Y1 + 0.32, z);
            jacksGroup.add(uStem, uNut, uHandle, uBase, uEarL, uEarR);
          });
        });
        tagExplode(jacksGroup, 0, 0.35, 0);
        root.add(jacksGroup);

        // 2. Standard Galvanized Shorebrace Frame (Lower/Middle Tiers) — Hot-Dip Galvanized finish
        function addStandardFrame(z, y0, y1) {
          const yLow = y0 + 0.22;
          const yMid = y0 + (y1 - y0) * 0.62;
          xs.forEach((x) => {
            framesGroup.add(
              buildStrutBetween(new THREE.Vector3(x, y0, z), new THREE.Vector3(x, y1, z), 0.025, mats.galv)
            );
            [yLow + 0.04, y1 - 0.18].forEach((py) => {
              const pin = box(0.055, 0.016, 0.016, mats.chromeBolt);
              pin.position.set(x + (x < 0 ? -0.025 : 0.025), py, z);
              framesGroup.add(pin);
            });
          });
          [yLow, yMid, y1 - 0.04].forEach((ry) => {
            framesGroup.add(
              buildStrutBetween(new THREE.Vector3(xs[0], ry, z), new THREE.Vector3(xs[1], ry, z), 0.019, mats.galv)
            );
          });
          framesGroup.add(
            buildStrutBetween(new THREE.Vector3(xs[0], yLow, z), new THREE.Vector3(xs[1], yMid, z), 0.014, mats.galv),
            buildStrutBetween(new THREE.Vector3(xs[1], yLow, z), new THREE.Vector3(xs[0], yMid, z), 0.014, mats.galv)
          );
        }

        // 3. Top Galvanized Shorebrace Telescopic Frame with W-Truss Top Beam — Hot-Dip Galvanized finish
        function addTelescopicFrame(z, y0, y1) {
          const yChord = y1 - 0.20;
          const yTop = y1 - 0.03;
          xs.forEach((x) => {
            framesGroup.add(
              buildStrutBetween(new THREE.Vector3(x, y0, z), new THREE.Vector3(x, y1, z), 0.025, mats.galv)
            );
            const pin = box(0.06, 0.016, 0.016, mats.chromeBolt);
            pin.position.set(x + (x < 0 ? -0.028 : 0.028), yChord, z);
            framesGroup.add(pin);
          });
          framesGroup.add(
            buildStrutBetween(new THREE.Vector3(xs[0], yTop, z), new THREE.Vector3(xs[1], yTop, z), 0.019, mats.galv),
            buildStrutBetween(new THREE.Vector3(xs[0], yChord, z), new THREE.Vector3(xs[1], yChord, z), 0.017, mats.galv)
          );
          const m1 = -halfX * 0.5, m2 = 0, m3 = halfX * 0.5;
          framesGroup.add(
            buildStrutBetween(new THREE.Vector3(xs[0], yTop, z), new THREE.Vector3(m1, yChord, z), 0.013, mats.galv),
            buildStrutBetween(new THREE.Vector3(m1, yChord, z), new THREE.Vector3(m2, yTop, z), 0.013, mats.galv),
            buildStrutBetween(new THREE.Vector3(m2, yTop, z), new THREE.Vector3(m3, yChord, z), 0.013, mats.galv),
            buildStrutBetween(new THREE.Vector3(m3, yChord, z), new THREE.Vector3(xs[1], yTop, z), 0.013, mats.galv)
          );
        }

        zs.forEach((z) => {
          addStandardFrame(z, tier1Y0, tier1Y1);
          addStandardFrame(z, tier2Y0, tier2Y1);
          addTelescopicFrame(z, tier3Y0, tier3Y1);
        });
        tagExplode(framesGroup, 0, 0, 0);
        root.add(framesGroup);

        // 4. Shorebrace Frame Connectors (Spigot sleeves) & Shorebrace Couplers
        xs.forEach((x) => {
          zs.forEach((z) => {
            [tier1Y1, tier2Y1].forEach((cy) => {
              const sleeve = cyl(0.032, 0.032, 0.18, mats.galv, 12);
              sleeve.position.set(x, cy, z);
              const holeT = cyl(0.010, 0.010, 0.068, mats.dark, 8);
              holeT.rotation.x = Math.PI / 2;
              holeT.position.set(x, cy + 0.048, z);
              const holeB = cyl(0.010, 0.010, 0.068, mats.dark, 8);
              holeB.rotation.x = Math.PI / 2;
              holeB.position.set(x, cy - 0.048, z);
              connectorsGroup.add(sleeve, holeT, holeB);
            });
            const coupler = new THREE.Group();
            const cBody = box(0.088, 0.064, 0.082, mats.galv);
            const cBolt = cyl(0.012, 0.012, 0.125, mats.chromeBolt, 8);
            cBolt.rotation.z = Math.PI / 2;
            cBolt.position.set(0.025, 0, 0.02);
            coupler.add(cBody, cBolt);
            coupler.position.set(x, tier3Y0 + 0.18, z);
            connectorsGroup.add(coupler);
          });
        });
        tagExplode(connectorsGroup, 0.25, 0, 0);
        root.add(connectorsGroup);

        // 5. Galvanized Cross Braces connecting front (+Z) & rear (-Z) on left & right sides (all 3 tiers)
        const tiers = [[tier1Y0 + 0.22, tier1Y1 - 0.18], [tier2Y0 + 0.22, tier2Y1 - 0.18], [tier3Y0 + 0.18, tier3Y1 - 0.18]];
        xs.forEach((x) => {
          tiers.forEach(([yA, yB]) => {
            const sx = x + (x < 0 ? -0.028 : 0.028);
            bracesGroup.add(
              buildStrutBetween(new THREE.Vector3(sx, yA, zs[0]), new THREE.Vector3(sx, yB, zs[1]), 0.014, mats.galv),
              buildStrutBetween(new THREE.Vector3(sx, yA, zs[1]), new THREE.Vector3(sx, yB, zs[0]), 0.014, mats.galv)
            );
            const pin = cyl(0.011, 0.011, 0.048, mats.chromeBolt, 8);
            pin.rotation.z = Math.PI / 2;
            pin.position.set(sx, (yA + yB) / 2, 0);
            bracesGroup.add(pin);
          });
        });
        tagExplode(bracesGroup, 0.45, 0, 0);
        root.add(bracesGroup);

        return { root, part: 'Shorebrace Frame Galvanisé · 2 Cadres + Cadre Télescopique + Croisillons X + Vérins U & Base' };
      }

      addConcretePad(root, 4.0, 3.2);

      const towerCenters = [-0.68, 0.68];
      const frameHalfW = 0.34;
      const zs = [-0.82, 0.82];
      const rungYs = [0.28, 0.78, 1.28, 1.78, 2.28, 2.78];
      const legH = 2.68;

      const towersGroup = new THREE.Group();
      towerCenters.forEach((cx) => {
        const lx = [cx - frameHalfW, cx + frameHalfW];
        const tower = new THREE.Group();

        // 4 Vertical Galvanized Legs per tower with Base Screw Jacks & Top U-Heads
        lx.forEach((x) => {
          zs.forEach((z) => {
            const plate = box(0.15, 0.02, 0.15, mats.galv);
            plate.position.set(x, 0.01, z);
            const spindle = cyl(0.018, 0.018, 0.22, mats.chromeBolt, 10);
            spindle.position.set(x, 0.12, z);
            const wingNut = cyl(0.042, 0.042, 0.025, mats.galvForged, 10);
            wingNut.position.set(x, 0.14, z);
            const leg = cyl(0.026, 0.026, legH, mats.galv, 12);
            leg.position.set(x, 0.18 + legH / 2, z);

            // Top galvanized U-Head jack
            const uStem = cyl(0.018, 0.018, 0.18, mats.chromeBolt, 10);
            uStem.position.set(x, 2.94, z);
            const uNut = cyl(0.038, 0.038, 0.025, mats.galvForged, 10);
            uNut.position.set(x, 2.90, z);
            const uBase = box(0.14, 0.022, 0.16, mats.galv);
            uBase.position.set(x, 3.01, z);
            const uF = box(0.14, 0.09, 0.02, mats.galv); uF.position.set(x, 3.06, z + 0.07);
            const uB = box(0.14, 0.09, 0.02, mats.galv); uB.position.set(x, 3.06, z - 0.07);

            tower.add(plate, spindle, wingNut, leg, uStem, uNut, uBase, uF, uB);
          });
        });

        // Front & Rear Galvanized Ladder Frames (horizontal rungs + mid horizontal tie bars)
        zs.forEach((z) => {
          rungYs.forEach((ry, idx) => {
            const rung = buildStrutBetween(
              new THREE.Vector3(lx[0], ry, z),
              new THREE.Vector3(lx[1], ry, z),
              0.018,
              mats.galv
            );
            tower.add(rung);
            // Welded galvanized gusset bracket bar on alternating levels
            if (idx === 1 || idx === 3) {
              const gusset = box(0.32, 0.045, 0.035, mats.galvForged);
              gusset.position.set(cx, ry + 0.12, z);
              tower.add(gusset);
            }
          });
          // X-Diagonal braces across front & rear of each tower (2 tall lifts)
          [[0.28, 1.53], [1.53, 2.78]].forEach(([y0, y1]) => {
            const d1 = buildStrutBetween(new THREE.Vector3(lx[0], y0, z), new THREE.Vector3(lx[1], y1, z), 0.014, mats.galvForged);
            const d2 = buildStrutBetween(new THREE.Vector3(lx[1], y0, z), new THREE.Vector3(lx[0], y1, z), 0.014, mats.galvForged);
            tower.add(d1, d2);
          });
        });

        // Side Depth X-Bracing along Z (-0.82 to +0.82)
        lx.forEach((x) => {
          [[0.28, 1.53], [1.53, 2.78]].forEach(([y0, y1]) => {
            const dz1 = buildStrutBetween(new THREE.Vector3(x, y0, zs[0]), new THREE.Vector3(x, y1, zs[1]), 0.014, mats.galvForged);
            const dz2 = buildStrutBetween(new THREE.Vector3(x, y1, zs[0]), new THREE.Vector3(x, y0, zs[1]), 0.014, mats.galvForged);
            const hTie = buildStrutBetween(new THREE.Vector3(x, y1, zs[0]), new THREE.Vector3(x, y1, zs[1]), 0.015, mats.galv);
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

      return { root, part: '2 Tours échelles galvanisées Shorebrace + 8 vérins/têtes U + Double lit H20 jaunes' };
    }

    // 15. ACROW Bridge Table Form (Measured vs acrow-bridge-table-form-cover.webp & Handbook P12/P58: Concrete Box-Girder Winged Soffit + Yellow H20 Cantilever Cradles + Braced Red Shoring Tower + Angled Wing Brackets + Safety Guardrails)
    if (catalogId === 15) {
      addConcretePad(root, 4.8, 3.8);

      // Braced 2-Bay Red Heavy-Duty Shoring Tower beneath Bridge Soffit
      const shoring = new THREE.Group();
      const sxs = [-1.15, 0, 1.15];
      const szs = [-0.72, 0.72];
      sxs.forEach((x) => {
        szs.forEach((z) => {
          const plate = box(0.14, 0.02, 0.14, mats.galv); plate.position.set(x, 0.01, z);
          const leg = cyl(0.028, 0.028, 1.72, mats.red, 10); leg.position.set(x, 0.88, z);
          const head = box(0.14, 0.022, 0.14, mats.galv); head.position.set(x, 1.76, z);
          shoring.add(plate, leg, head);
        });
      });
      [0.32, 1.02, 1.70].forEach((ly) => {
        szs.forEach((z) => shoring.add(buildStrutBetween(new THREE.Vector3(sxs[0], ly, z), new THREE.Vector3(sxs[2], ly, z), 0.015, mats.red)));
        sxs.forEach((x) => shoring.add(buildStrutBetween(new THREE.Vector3(x, ly, szs[0]), new THREE.Vector3(x, ly, szs[1]), 0.015, mats.red)));
      });
      szs.forEach((z) => {
        for (let i = 0; i < sxs.length - 1; i++) {
          shoring.add(
            buildStrutBetween(new THREE.Vector3(sxs[i], 0.32, z), new THREE.Vector3(sxs[i + 1], 1.70, z), 0.014, mats.cobalt),
            buildStrutBetween(new THREE.Vector3(sxs[i + 1], 0.32, z), new THREE.Vector3(sxs[i], 1.70, z), 0.014, mats.cobalt)
          );
        }
      });
      tagExplode(shoring, 0, -0.25, 0);
      root.add(shoring);

      // Longitudinal Cobalt-Blue Primary Runners + Cantilevered Yellow H20 Girder Cradles + Wing Struts
      const carriage = new THREE.Group();
      szs.forEach((z) => {
        const blueBeam = box(3.45, 0.12, 0.09, mats.cobalt);
        blueBeam.position.set(0, 1.84, z);
        carriage.add(blueBeam);
      });
      for (let i = 0; i < 8; i++) {
        const bx = -1.52 + (i * 3.04) / 7;
        const h20 = buildH20(1.95);
        h20.rotation.y = Math.PI / 2;
        h20.position.set(bx, 2.02, 0);
        carriage.add(h20);

        [-1, 1].forEach((side) => {
          // Inclined H20 wing cradle following tapered box-girder soffit
          const wingH20 = buildH20(0.95);
          wingH20.rotation.y = Math.PI / 2;
          wingH20.rotation.x = side * 0.42;
          wingH20.position.set(bx, 2.22, side * 1.28);
          // Red telescopic wing-form prop supporting sloped deck wing
          const wProp = buildStrutBetween(new THREE.Vector3(bx, 1.84, side * 0.72), new THREE.Vector3(bx, 2.38, side * 1.62), 0.016, mats.red);
          const gPost = box(0.032, 0.85, 0.032, mats.red);
          gPost.position.set(bx, 2.86, side * 1.66);
          carriage.add(wingH20, wProp, gPost);
        });
      }
      [-1.66, 1.66].forEach((gz) => {
        const handrail = box(3.35, 0.032, 0.032, mats.galv);
        handrail.position.set(0, 3.24, gz);
        carriage.add(handrail);
      });
      tagExplode(carriage, 0, 0.28, 0);
      root.add(carriage);

      // Concrete Trapezoidal Box-Girder Bridge Deck & Cantilevered Wings above
      const bridgeDeck = new THREE.Group();
      const boxCore = box(3.6, 0.56, 1.78, mats.concrete);
      boxCore.position.y = 2.40;
      const topSlab = box(3.6, 0.18, 3.35, mats.concrete);
      topSlab.position.y = 2.74;
      bridgeDeck.add(boxCore, topSlab);
      tagExplode(bridgeDeck, 0, 0.78, 0);
      root.add(bridgeDeck);

      return { root, part: 'Bridge Table Form · Tour étaiement + Poutres H20 & ailes + Tablier caisson' };
    }

    // 16. ACROW Prop Table Form (Measured vs acrow-prop-table-form-cover.webp & Handbook P57: Concrete Shear Wall Context + 6 Red EN 1065 Props w/ Folding Blue Heads + Double Yellow P20 Grid + Flying Table Deck)
    if (catalogId === 16) {
      addConcretePad(root, 4.4, 3.4);
      const shearWall = box(0.24, 2.65, 2.8, mats.concrete);
      shearWall.position.set(-1.82, 1.325, 0);
      root.add(shearWall);

      const ply = box(3.35, 0.032, 2.35, mats.ply);
      ply.position.set(0.05, 2.58, 0);
      tagExplode(ply, 0, 0.85, 0);
      root.add(ply);

      const beams = new THREE.Group();
      for (let i = 0; i < 9; i++) {
        const z = -1.04 + (i * 2.08) / 8;
        const h20 = buildH20(3.32);
        h20.position.set(0.05, 2.46, z);
        beams.add(h20);
      }
      [-0.92, 0.92].forEach((pz) => {
        const pri = buildH20(3.35);
        pri.position.set(0.05, 2.25, pz);
        beams.add(pri);
      });
      tagExplode(beams, 0, 0.45, 0);
      root.add(beams);

      [-1.12, 0.08, 1.28].forEach((px) => {
        [-0.92, 0.92].forEach((pz) => {
          const prop = buildProp(2.12, mats.red, mats.galv, false, true, mats.cobalt);
          prop.position.set(px, 0, pz);
          tagExplode(prop, px * 0.16, 0, pz * 0.16);
          root.add(prop);
        });
      });
      return { root, part: 'Prop Table Form · 6 Étais rouges + Têtes bleues + 9 Poutrelles P20 + Table volante' };
    }

    // 17. ACROW Heavy Frame System (Measured vs acrow-frame-system-cover.webp & Handbook P49: 2-Tier Yellow Steel Shoring Frames w/ Corner Portal Gussets + Galv Base/U-Head Jacks + Node-to-Node Galv X-Braces + Work Planks & Slab Soffit)
    if (catalogId === 17) {
      addConcretePad(root, 4.4, 3.4);
      const xs = [-1.28, 0, 1.28];
      const zs = [-0.78, 0.78];

      // 2-tier Yellow Modular Shoring Frames with Base Screw Jacks, Corner Arch Gussets & Top U-Heads
      const frames = new THREE.Group();
      xs.forEach((x) => {
        zs.forEach((z) => {
          const plate = box(0.15, 0.02, 0.15, mats.galv); plate.position.set(x, 0.01, z);
          const uTop = box(0.15, 0.022, 0.15, mats.galv); uTop.position.set(x, 2.92, z);
          const uProngL = box(0.15, 0.08, 0.02, mats.galv); uProngL.position.set(x, 2.96, z - 0.06);
          const uProngR = box(0.15, 0.08, 0.02, mats.galv); uProngR.position.set(x, 2.96, z + 0.06);
          frames.add(plate, uTop, uProngL, uProngR);
        });
      });
      [0.14, 1.48].forEach((tierY) => {
        const tier = new THREE.Group();
        const th = 1.32;
        xs.forEach((x) => {
          zs.forEach((z) => {
            const post = cyl(0.032, 0.032, th, mats.yellowAlu, 12);
            post.position.set(x, tierY + th / 2, z);
            tier.add(post);
          });
          const topBar = buildStrutBetween(new THREE.Vector3(x, tierY + th - 0.04, zs[0]), new THREE.Vector3(x, tierY + th - 0.04, zs[1]), 0.024, mats.yellowAlu);
          const midBar = buildStrutBetween(new THREE.Vector3(x, tierY + th * 0.48, zs[0]), new THREE.Vector3(x, tierY + th * 0.48, zs[1]), 0.020, mats.yellowAlu);
          // Welded diagonal portal corner braces inside yellow frame
          const g1 = buildStrutBetween(new THREE.Vector3(x, tierY + th - 0.34, zs[0]), new THREE.Vector3(x, tierY + th - 0.04, zs[0] + 0.30), 0.015, mats.yellowAlu);
          const g2 = buildStrutBetween(new THREE.Vector3(x, tierY + th - 0.34, zs[1]), new THREE.Vector3(x, tierY + th - 0.04, zs[1] - 0.30), 0.015, mats.yellowAlu);
          tier.add(topBar, midBar, g1, g2);
        });
        // Real node-to-node Galvanized Cross-Bracing across both X bays
        for (let xi = 0; xi < xs.length - 1; xi++) {
          zs.forEach((z) => {
            tier.add(
              buildStrutBetween(new THREE.Vector3(xs[xi], tierY + 0.14, z), new THREE.Vector3(xs[xi + 1], tierY + th - 0.06, z), 0.015, mats.galv),
              buildStrutBetween(new THREE.Vector3(xs[xi + 1], tierY + 0.14, z), new THREE.Vector3(xs[xi], tierY + th - 0.06, z), 0.015, mats.galv)
            );
          });
        }
        tagExplode(tier, 0, tierY * 0.35, 0);
        frames.add(tier);
      });
      root.add(frames);

      // Timber working planks on tier 1 + H20 Grillage & Concrete Slab above tier 2
      const walkPlank = box(2.75, 0.04, 0.56, mats.timber);
      walkPlank.position.set(0, 1.48, 0.42);
      const pri = buildH20(2.95); pri.position.set(0, 3.04, -0.78);
      const pri2 = buildH20(2.95); pri2.position.set(0, 3.04, 0.78);
      const topSlab = box(3.25, 0.15, 2.05, mats.concrete);
      topSlab.position.y = 3.22;
      tagExplode(topSlab, 0, 0.75, 0);
      root.add(walkPlank, pri, pri2, topSlab);
      return { root, part: 'Heavy Frame · Cadres jaunes 2 niveaux + Croisillons X galva + Dalle supérieure' };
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

    // 19. ACROW Alu-Prop (Measured vs acrow-alu-prop-cover.webp: 4 Octagonal Cobalt-Blue Extruded Aluminum Legs + Welded Bracket Pockets + Chevron K-Truss Frames + Silver Threaded Screw Extensions + Flat Bearing Heads)
    if (catalogId === 19) {
      addConcretePad(root, 3.2, 3.2);
      const legXs = [-0.66, 0.66];
      const legZs = [-0.66, 0.66];
      const outerH = 1.42;
      const totalH = 2.95;

      legXs.forEach((x) => {
        legZs.forEach((z) => {
          const prop = new THREE.Group();
          const basePlate = box(0.18, 0.018, 0.18, mats.galv); basePlate.position.y = 0.009;
          // Thick octagonal extruded cobalt-blue aluminum leg housing (8 segments)
          const blueOuter = cyl(0.056, 0.056, outerH, mats.cobalt, 8);
          blueOuter.position.y = outerH / 2 + 0.018;
          // Welded blue frame-lock lug ears at y = 0.30, 0.85, 1.24
          [0.30, 0.85, 1.24].forEach((ey) => {
            const lug = box(0.15, 0.04, 0.15, mats.cobalt);
            lug.position.y = ey;
            prop.add(lug);
          });
          // Silver Heavy Forged Collar Nut & Fine-Threaded Ribbed Extension Tube
          const collar = cyl(0.072, 0.072, 0.048, mats.galv, 14);
          collar.position.y = outerH + 0.03;
          const innerH = totalH - outerH;
          const inner = cyl(0.036, 0.036, innerH, mats.alu, 16);
          inner.position.y = outerH + innerH / 2;
          // Ring ribs suggesting fine ACME thread texture on silver extension tube
          for (let ty = outerH + 0.12; ty < totalH - 0.12; ty += 0.10) {
            const ring = cyl(0.039, 0.039, 0.018, mats.galv, 12);
            ring.position.y = ty;
            prop.add(ring);
          }
          const topHead = box(0.17, 0.018, 0.17, mats.galv);
          topHead.position.y = totalH;
          const gPin = box(0.11, 0.012, 0.012, mats.galv);
          gPin.position.set(0, totalH - 0.16, 0);

          prop.add(basePlate, blueOuter, collar, inner, topHead, gPin);
          prop.position.set(x, 0, z);
          tagExplode(prop, x * 0.26, 0, z * 0.26);
          root.add(prop);
        });
      });

      // Signature Blue Aluminum K-Truss Bracing Frames wrapping all 4 faces (bottom horizontal + top horizontal + V/chevron diagonal struts!)
      const frame = new THREE.Group();
      const yBot = 0.30;
      const yTop = 1.24;
      const addKPanel = (p1, p2) => {
        const midTop = new THREE.Vector3().lerpVectors(
          new THREE.Vector3(p1.x, yTop, p1.z),
          new THREE.Vector3(p2.x, yTop, p2.z),
          0.5
        );
        const botA = new THREE.Vector3(p1.x, yBot, p1.z);
        const botB = new THREE.Vector3(p2.x, yBot, p2.z);
        const topA = new THREE.Vector3(p1.x, yTop, p1.z);
        const topB = new THREE.Vector3(p2.x, yTop, p2.z);
        frame.add(
          buildStrutBetween(botA, botB, 0.020, mats.cobalt),
          buildStrutBetween(topA, topB, 0.020, mats.cobalt),
          buildStrutBetween(botA, midTop, 0.016, mats.cobalt),
          buildStrutBetween(botB, midTop, 0.016, mats.cobalt)
        );
      };
      addKPanel({ x: -0.66, z: 0.66 }, { x: 0.66, z: 0.66 });
      addKPanel({ x: -0.66, z: -0.66 }, { x: 0.66, z: -0.66 });
      addKPanel({ x: -0.66, z: -0.66 }, { x: -0.66, z: 0.66 });
      addKPanel({ x: 0.66, z: -0.66 }, { x: 0.66, z: 0.66 });

      tagExplode(frame, 0, 0.35, 0);
      root.add(frame);
      return { root, part: 'Étais Alu-Prop bleus octogonaux + Cadres treillis K bleus + Tubes filetés' };
    }

    // 20. ACROW European Steel Prop (Measured vs acrow-european-prop-cover.webp: Concrete Wall/Column Edge + 6 EN 1065 Red & Galv Props w/ Tripods & Red Forkheads + Primary & Close-Spaced Yellow P20 Beams)
    if (catalogId === 20) {
      addConcretePad(root, 4.0, 3.2);
      const edgeWall = box(0.26, 2.65, 2.6, mats.concrete);
      edgeWall.position.set(-1.62, 1.325, 0);
      const edgeCol = box(0.32, 2.65, 0.32, mats.concrete);
      edgeCol.position.set(1.42, 1.325, -1.05);
      root.add(edgeWall, edgeCol);

      const beams = new THREE.Group();
      [-0.85, 0.85].forEach((pz) => {
        const pri = buildH20(3.15);
        pri.position.set(-0.05, 2.26, pz);
        beams.add(pri);
      });
      for (let i = 0; i < 8; i++) {
        const bx = -1.42 + (i * 2.84) / 7;
        const sec = buildH20(2.35);
        sec.rotation.y = Math.PI / 2;
        sec.position.set(bx, 2.47, 0);
        beams.add(sec);
      }
      tagExplode(beams, 0, 0.65, 0);
      root.add(beams);

      [-1.05, 0.05, 1.15].forEach((px, xi) => {
        [-0.85, 0.85].forEach((pz, zi) => {
          const isRed = (xi + zi) % 2 === 0;
          const hasTri = xi === 0 && zi === 1 || xi === 2 && zi === 0;
          const prop = buildProp(2.14, isRed ? mats.red : mats.galv, mats.galv, hasTri, true, mats.red);
          prop.position.set(px, 0, pz);
          tagExplode(prop, px * 0.2, 0, pz * 0.2);
          root.add(prop);
        });
      });
      return { root, part: 'Étais EN 1065 (Rouge & Galva) + Trépieds + Double lit H20 jaunes' };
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

    // 22. ACROW Crane Climbing System (Measured vs acrow-crane-climbing-system-cover.jpg: Concrete Shaft + 3 Timber Working Platforms + Cobalt CB Triangular Brackets + Galvanized Ladders + Top Formwork Panels + Inclined Red Struts + Pouring Guardrail)
    if (catalogId === 22) {
      addConcretePad(root, 4.8, 3.6);

      // Vertical concrete core/wall + protruding rebar crown
      const wallH = 3.25;
      const wallW = 2.95;
      const wall = box(wallW, wallH, 0.36, mats.concrete);
      wall.position.set(0, wallH / 2, -0.35);
      root.add(wall);

      const rebarCrown = new THREE.Group();
      for (let i = 0; i < 16; i++) {
        const rx = -wallW / 2 + 0.14 + (i * (wallW - 0.28)) / 15;
        const bar = cyl(0.010, 0.010, 1.45, mats.rebar, 8);
        bar.position.set(rx, wallH + 0.72, -0.35);
        rebarCrown.add(bar);
      }
      root.add(rebarCrown);

      // 3-Level Climbing Console Platforms (y = 0.78 recovery deck, 1.82 trailing deck, 2.75 main formwork deck)
      const decks = [
        { y: 0.72, d: 0.92, railH: 0.86 },
        { y: 1.78, d: 0.96, railH: 0.86 },
        { y: 2.86, d: 1.24, railH: 0.95 }
      ];
      const bracketXs = [-0.95, 0.95];

      const platforms = new THREE.Group();
      decks.forEach((dk, di) => {
        const zFront = -0.17 + dk.d;
        // Yellow timber plank deck + H20 edge beam
        const plank = box(wallW + 0.18, 0.055, dk.d, mats.timber);
        plank.position.set(0, dk.y, -0.17 + dk.d / 2);
        const edgeBeam = box(wallW + 0.20, 0.095, 0.055, mats.timber);
        edgeBeam.position.set(0, dk.y - 0.02, zFront);
        platforms.add(plank, edgeBeam);

        // Cobalt-blue vertical climbing masts + diagonal CB triangular support brackets anchored into concrete wall
        bracketXs.forEach((bx) => {
          const anchorCone = cyl(0.032, 0.032, 0.12, mats.galv, 10);
          anchorCone.rotation.x = Math.PI / 2;
          anchorCone.position.set(bx, dk.y - 0.04, -0.14);
          platforms.add(anchorCone);

          if (di > 0) {
            const pWall = new THREE.Vector3(bx, dk.y - 0.92, -0.15);
            const pDeck = new THREE.Vector3(bx, dk.y - 0.03, -0.17 + dk.d * 0.84);
            const pUnder = new THREE.Vector3(bx, dk.y - 0.04, -0.14);
            platforms.add(
              buildStrutBetween(pWall, pDeck, 0.026, mats.cobalt),
              buildStrutBetween(pUnder, pDeck, 0.022, mats.cobalt),
              buildStrutBetween(pWall, pUnder, 0.024, mats.cobalt)
            );
          }
        });

        // Silver 3-rail safety guardrails + red end return frames
        [-wallW / 2 + 0.15, -0.45, 0.45, wallW / 2 - 0.15].forEach((px) => {
          const post = cyl(0.015, 0.015, dk.railH, mats.galv, 8);
          post.position.set(px, dk.y + dk.railH / 2, zFront);
          platforms.add(post);
        });
        [0.16, 0.50, dk.railH].forEach((ry) => {
          const rail = cyl(0.012, 0.012, wallW + 0.16, mats.alu, 8);
          rail.rotation.z = Math.PI / 2;
          rail.position.set(0, dk.y + ry, zFront);
          platforms.add(rail);
        });
        const endPost = box(0.032, dk.railH, 0.032, mats.red);
        endPost.position.set(wallW / 2 + 0.08, dk.y + dk.railH / 2, zFront - 0.12);
        platforms.add(endPost);
      });

      // Galvanized inter-deck access ladders (staggered between decks 1->2 and 2->3)
      const addLadder = (lx, yBot, yTop, lz) => {
        const lh = yTop - yBot + 0.12;
        [-0.14, 0.14].forEach((dx) => {
          const stile = cyl(0.013, 0.013, lh, mats.alu, 8);
          stile.position.set(lx + dx, (yBot + yTop) / 2, lz);
          platforms.add(stile);
        });
        for (let r = yBot + 0.16; r < yTop; r += 0.22) {
          const rung = cyl(0.009, 0.009, 0.28, mats.galv, 8);
          rung.rotation.z = Math.PI / 2;
          rung.position.set(lx, r, lz);
          platforms.add(rung);
        }
      };
      addLadder(0.55, 0.72, 1.78, 0.35);
      addLadder(-0.55, 1.78, 2.86, 0.35);
      tagExplode(platforms, 0, -0.35, 0.55);
      root.add(platforms);

      // Top Working Lift Formwork Panels (Red frame + ACROW White Sheet + Blue Walers + Red Tilting Struts)
      const topForm = new THREE.Group();
      const formY = 2.88;
      const formH = 1.18;
      const p1 = buildPanel(1.42, formH, 0.085, mats.red, mats.whiteAcrow, 3);
      p1.position.set(-0.72, formY + formH / 2, -0.11);
      const p2 = buildPanel(1.42, formH, 0.085, mats.red, mats.whiteAcrow, 3);
      p2.position.set(0.72, formY + formH / 2, -0.11);
      topForm.add(p1, p2);

      // Cobalt twin-channel walers + red inclined tilt struts down to main working deck
      [formY + 0.32, formY + 0.88].forEach((wy) => {
        const waler = box(wallW - 0.1, 0.055, 0.06, mats.cobalt);
        waler.position.set(0, wy, -0.04);
        topForm.add(waler);
      });
      bracketXs.forEach((bx) => {
        const sTop = new THREE.Vector3(bx, formY + 0.96, -0.02);
        const sBot = new THREE.Vector3(bx, formY + 0.02, 0.62);
        topForm.add(buildStrutBetween(sTop, sBot, 0.022, mats.red));
      });

      // Top pouring rebar work guardrail above formwork
      for (let rx = -wallW / 2 + 0.15; rx <= wallW / 2 - 0.10; rx += 0.52) {
        const gPost = box(0.028, 0.98, 0.028, mats.red);
        gPost.position.set(rx, formY + formH + 0.48, -0.08);
        topForm.add(gPost);
      }
      [formY + formH + 0.25, formY + formH + 0.62, formY + formH + 0.95].forEach((gy) => {
        const tBoard = box(wallW + 0.05, 0.065, 0.024, mats.timber);
        tBoard.position.set(0, gy, -0.07);
        topForm.add(tBoard);
      });

      tagExplode(topForm, 0, 0.55, 0.35);
      root.add(topForm);

      return { root, part: 'ACROW Crane Climbing · Consoles CB bleues + 3 Plateformes + Échelles + Banches grimpantes' };
    }

    // 24. ACROW Tube & Collier (Exact Match to pdf/acrow-tube-collier.pdf: Ø48.3mm EN 39 Tubes, EN 74-1 Forged Fixed & Swivel Couplers, Perforated Steel Planks, EN 1999 Alu Lattice Beam, EN 131 Ladder & Base Jacks)
    if (catalogId === 24) {
      addConcretePad(root, 4.6, 3.2);

      const xs = [-1.45, 0, 1.45];
      const zs = [-0.62, 0.62];
      const ledgerYs = [0.32, 1.38, 2.44, 3.12, 3.48];
      const postH = 3.55;

      // 1. Timber Sills + Base Plates / Adjustable 600mm Screw Jacks + 6 Vertical Ø48.3mm Galvanized Posts
      const postsGroup = new THREE.Group();
      xs.forEach((x) => {
        const sill = box(0.24, 0.05, 1.66, mats.timber || mats.h20);
        sill.position.set(x, 0.025, 0);
        postsGroup.add(sill);

        zs.forEach((z) => {
          const basePlate = box(0.15, 0.018, 0.15, mats.galv);
          basePlate.position.set(x, 0.059, z);
          const spindle = cyl(0.019, 0.019, 0.24, mats.galv, 10);
          spindle.position.set(x, 0.18, z);
          const nut = cyl(0.040, 0.040, 0.026, mats.galv, 10);
          nut.position.set(x, 0.16, z);
          const post = cyl(0.0245, 0.0245, postH, mats.galv, 12);
          post.position.set(x, 0.16 + postH / 2, z);
          // Collier joint (manchon EN 74) at mid-height
          const manchon = cyl(0.031, 0.031, 0.11, mats.dark, 12);
          manchon.position.set(x, 1.92, z);
          postsGroup.add(basePlate, spindle, nut, post, manchon);
        });
      });
      tagExplode(postsGroup, 0, 0, 0);
      root.add(postsGroup);

      // 2. Runners (Longitudinal), Bearers (Transverse), Double Guardrails & Forged EN 74-1 Fixed Couplers
      const frameGroup = new THREE.Group();
      function addFixedCoupler(pt) {
        const body = box(0.068, 0.068, 0.068, mats.dark);
        body.position.copy(pt);
        const tBolt = cyl(0.010, 0.010, 0.105, mats.chromeBolt, 8);
        tBolt.rotation.x = Math.PI / 2;
        tBolt.position.copy(pt);
        frameGroup.add(body, tBolt);
      }

      ledgerYs.forEach((y, li) => {
        zs.forEach((z) => {
          const run = buildStrutBetween(new THREE.Vector3(xs[0] - 0.16, y, z), new THREE.Vector3(xs[2] + 0.16, y, z), 0.022, mats.galv);
          frameGroup.add(run);
          xs.forEach((x) => addFixedCoupler(new THREE.Vector3(x, y, z)));
        });
        if (li <= 2) {
          xs.forEach((x) => {
            const tr = buildStrutBetween(new THREE.Vector3(x, y + 0.038, zs[0] - 0.14), new THREE.Vector3(x, y + 0.038, zs[1] + 0.14), 0.021, mats.galv);
            frameGroup.add(tr);
          });
        }
      });

      // Cross Bracing & Diagonal Bracing w/ Swivel Couplers (Collier Tournant EN 74)
      const diagPairs = [
        [new THREE.Vector3(xs[0], 0.32, zs[1] + 0.045), new THREE.Vector3(xs[1], 2.44, zs[1] + 0.045)],
        [new THREE.Vector3(xs[1], 2.44, zs[1] + 0.045), new THREE.Vector3(xs[2], 0.32, zs[1] + 0.045)],
        [new THREE.Vector3(xs[0], 2.44, zs[0] - 0.045), new THREE.Vector3(xs[1], 0.32, zs[0] - 0.045)],
        [new THREE.Vector3(xs[1], 0.32, zs[0] - 0.045), new THREE.Vector3(xs[2], 2.44, zs[0] - 0.045)],
        [new THREE.Vector3(xs[0] - 0.04, 0.32, zs[0]), new THREE.Vector3(xs[0] - 0.04, 2.44, zs[1])],
        [new THREE.Vector3(xs[0] - 0.04, 2.44, zs[0]), new THREE.Vector3(xs[0] - 0.04, 0.32, zs[1])],
        [new THREE.Vector3(xs[2] + 0.04, 0.32, zs[0]), new THREE.Vector3(xs[2] + 0.04, 2.44, zs[1])],
        [new THREE.Vector3(xs[2] + 0.04, 2.44, zs[0]), new THREE.Vector3(xs[2] + 0.04, 0.32, zs[1])]
      ];
      diagPairs.forEach(([a, b]) => {
        frameGroup.add(buildStrutBetween(a, b, 0.019, mats.galv));
        addFixedCoupler(new THREE.Vector3().lerpVectors(a, b, 0.04));
        addFixedCoupler(new THREE.Vector3().lerpVectors(a, b, 0.96));
      });
      tagExplode(frameGroup, 0, 0.25, 0);
      root.add(frameGroup);

      // 3. Perforated Galvanized Steel Planks (EN 12810 / 12811-1) on Mid & Top Working Decks
      const plankGroup = new THREE.Group();
      function addSteelPlank(x0, x1, zC, yT, wZ) {
        const len = Math.abs(x1 - x0) - 0.04, cx = (x0 + x1) / 2;
        const pTop = box(len, 0.036, wZ, mats.galv); pTop.position.set(cx, yT, zC);
        plankGroup.add(pTop);
        const nS = Math.max(5, Math.round(len / 0.18));
        for (let k = 0; k < nS; k++) {
          const sx = cx - len / 2 + 0.10 + (k * (len - 0.20)) / (nS - 1);
          const slot = box(0.045, 0.008, wZ - 0.08, mats.dark);
          slot.position.set(sx, yT + 0.016, zC);
          plankGroup.add(slot);
        }
      }
      [1.44, 2.50].forEach((py) => {
        [-0.38, -0.02, 0.34].forEach((pz) => {
          addSteelPlank(xs[0], xs[1], pz, py, 0.31);
          addSteelPlank(xs[1], xs[2], pz, py, 0.31);
        });
      });
      const toe = box(2.96, 0.14, 0.024, mats.timber || mats.h20);
      toe.position.set(0, 2.58, zs[1] - 0.04);
      plankGroup.add(toe);
      tagExplode(plankGroup, 0, 0.55, 0);
      root.add(plankGroup);

      // 4. Aluminium Lattice Bridging Beam (Poutre de franchissement EN 1999-1-1, H=450mm) overhead
      const trussGroup = new THREE.Group();
      const tyB = 3.52, tyT = 3.94, tz = zs[1];
      trussGroup.add(
        buildStrutBetween(new THREE.Vector3(xs[0] - 0.18, tyB, tz), new THREE.Vector3(xs[2] + 0.18, tyB, tz), 0.022, mats.chromeBolt),
        buildStrutBetween(new THREE.Vector3(xs[0] - 0.18, tyT, tz), new THREE.Vector3(xs[2] + 0.18, tyT, tz), 0.022, mats.chromeBolt)
      );
      const nB = 8;
      for (let i = 0; i < nB; i++) {
        const ax = -1.60 + (i * 3.20) / nB;
        const bx = -1.60 + ((i + 1) * 3.20) / nB;
        const y0 = i % 2 === 0 ? tyB : tyT;
        const y1 = i % 2 === 0 ? tyT : tyB;
        trussGroup.add(buildStrutBetween(new THREE.Vector3(ax, y0, tz), new THREE.Vector3(bx, y1, tz), 0.014, mats.chromeBolt));
      }
      tagExplode(trussGroup, 0, 0.85, 0.25);
      root.add(trussGroup);

      // 5. Aluminium Non-Slip Access Ladder (EN 131-1,2&3) climbing up right bay
      const ladder = new THREE.Group();
      const lBL = new THREE.Vector3(0.45, 0.05, 0.96), lTL = new THREE.Vector3(0.45, 2.75, 0.42);
      const lBR = new THREE.Vector3(0.83, 0.05, 0.96), lTR = new THREE.Vector3(0.83, 2.75, 0.42);
      ladder.add(buildStrutBetween(lBL, lTL, 0.018, mats.chromeBolt));
      ladder.add(buildStrutBetween(lBR, lTR, 0.018, mats.chromeBolt));
      for (let r = 1; r <= 9; r++) {
        const f = r / 10;
        ladder.add(buildStrutBetween(new THREE.Vector3().lerpVectors(lBL, lTL, f), new THREE.Vector3().lerpVectors(lBR, lTR, f), 0.013, mats.chromeBolt));
      }
      root.add(ladder);

      return { root, part: 'Tube & Collier (EN 39 Ø48.3mm) · Colliers EN 74 + Plateaux perforés + Poutre Alu EN 1999 + Échelle EN 131' };
    }

    // 1. General Product Range (High-Detail Multi-System ACROW CAD Showroom: AluDeck + Perforated Beam + Tech-Form White-Logo Wall + TFC Clamps + PPS Props + Rebar)
    addConcretePad(root, 4.8, 3.6);

    // Left Zone: AluDeck Slab Bay (Perforated Yellow Beams + Dropheads + 4 High-Detail EN 1065 Props)
    const slab = buildPanel(1.75, 1.55, mats.yellowAlu, mats.ply, 4);
    slab.rotation.x = -Math.PI / 2;
    slab.position.set(-0.92, 2.42, 0.15);
    tagExplode(slab, -0.4, 0.7, 0);
    root.add(slab);

    [-0.58, 0.88].forEach((bz) => {
      const pBeam = box(2.05, 0.14, 0.08, mats.yellowAlu);
      pBeam.position.set(-0.88, 2.27, bz);
      root.add(pBeam);
      for (let hx = -1.72; hx <= 0.02; hx += 0.20) {
        const hole = cyl(0.024, 0.024, 0.086, mats.dark, 10);
        hole.rotation.x = Math.PI / 2;
        hole.position.set(hx, 2.27, bz);
        root.add(hole);
      }
    });

    [[-1.62, -0.58, true], [-0.18, -0.58, false], [-1.62, 0.88, false], [-0.18, 0.88, true]].forEach(([px, pz, tri]) => {
      const p = buildProp(2.16, mats.galv, mats.galv, tri, false);
      p.position.set(px, 0, pz);
      const dh = box(0.15, 0.09, 0.15, mats.yellowAlu);
      dh.position.y = 2.20;
      p.add(dh);
      tagExplode(p, px * 0.12, -0.05, pz * 0.12);
      root.add(p);
    });

    // Right Zone: Tech-Form Red Multi-Ribbed Twin Panel (White ACROW Logo Sheet + Clamps + Tie Rods + Double Push-Pull Prop + Rebar)
    const tfGroup = new THREE.Group();
    const wFront = buildPanel(1.22, 2.75, mats.red, mats.whiteAcrow, 8);
    wFront.rotation.y = Math.PI;
    wFront.position.set(0, 1.375, 0.14);
    const wBack = buildPanel(1.22, 2.75, mats.red, mats.whiteAcrow, 8);
    wBack.position.set(0, 1.375, -0.14);
    tfGroup.add(wFront, wBack);
    [0.52, 1.38, 2.24].forEach((ty) => {
      [-0.32, 0.32].forEach((tx) => {
        const rod = cyl(0.011, 0.011, 0.46, mats.chromeBolt, 8);
        rod.rotation.x = Math.PI / 2;
        rod.position.set(tx, ty, 0);
        const nut = cyl(0.042, 0.042, 0.024, mats.chromeBolt, 10);
        nut.rotation.x = Math.PI / 2;
        nut.position.set(tx, ty, 0.21);
        tfGroup.add(rod, nut);
      });
    });
    const pTopW = new THREE.Vector3(0, 2.15, 0.18);
    const pLowW = new THREE.Vector3(0, 0.36, 0.18);
    const pFloor = new THREE.Vector3(0, 0.02, 1.38);
    const pS1 = new THREE.Vector3().lerpVectors(pTopW, pFloor, 0.22);
    const pS2 = new THREE.Vector3().lerpVectors(pTopW, pFloor, 0.78);
    tfGroup.add(
      buildStrutBetween(pTopW, pS1, 0.016, mats.galv),
      buildStrutBetween(pS1, pS2, 0.023, mats.red),
      buildStrutBetween(pS2, pFloor, 0.016, mats.galv),
      buildStrutBetween(pLowW, pFloor, 0.016, mats.red)
    );
    const shoeG = box(0.14, 0.024, 0.20, mats.galv);
    shoeG.position.set(0, 0.012, 1.38);
    tfGroup.add(shoeG);
    tfGroup.rotation.y = -0.45;
    tfGroup.position.set(1.25, 0, -0.25);
    tagExplode(tfGroup, 0.55, 0, -0.3);
    root.add(tfGroup);

    const rebar = buildRebarCage(0.32, 0.32, 3.15, 8);
    rebar.position.set(1.22, 0, -0.22);
    root.add(rebar);

    return { root, part: 'Gamme complète · AluDeck + Étais trépieds + Tech-Form + Ferraillage' };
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
      } else if (id === 4) {
        btnVariant.hidden = false;
        btnVariant.innerHTML = ecoFormMode === 'column'
          ? '<i class="bi bi-layout-three-columns"></i> <span>Mur ECO-Form</span>'
          : '<i class="bi bi-box"></i> <span>Poteau ECO-Form</span>';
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
    if (id === 18 && variFormMode === 'circular') {
      built.root.userData.padSize = [5.2, 5.2];
    }
    attachAccessoryKit(built.root, id);
    modelRoot = built.root;
    if (partLabel) partLabel.textContent = built.part;
    if (accBar) {
      const spec = CATALOG_ACCESSORIES[id] || CATALOG_ACCESSORIES[1];
      accBar.innerHTML =
        '<span class="acrow-3d-acc-label"><i class="bi bi-tools"></i> Accessoires :</span>' +
        spec.labels.map((lbl) => `<span class="acrow-3d-acc-chip"><i class="bi bi-check2"></i> ${lbl}</span>`).join('');
    }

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
      } else if (id === 4 && ecoFormMode === 'column') {
        camera.position.set(3.85, 3.35, 4.95);
        controls.target.set(-0.12, 1.72, 0.25);
      } else if (id === 6) {
        const hSel = sizeSelect ? (parseFloat(sizeSelect.value.split('|')[1]) || 3.3) : 3.3;
        const dist = hSel >= 3.0 ? 6.75 : (hSel >= 2.0 ? 5.5 : 3.6);
        camera.position.set(dist * 0.68, hSel * 0.66 + 0.65, dist * 0.96);
        controls.target.set(0, hSel * 0.55, 0.25);
      } else if (id === 7 && h20Mode === 'column') {
        camera.position.set(4.15, 3.45, 5.45);
        controls.target.set(0, 1.86, 0);
      } else if (id === 14 && shorebraceMode === 'frame') {
        camera.position.set(4.35, 3.85, 5.45);
        controls.target.set(0, 2.28, 0);
      } else if (id === 21) {
        camera.position.set(4.95, 2.75, 5.65);
        controls.target.set(0, 1.25, 0);
      } else if (id === 5 || id === 8 || id === 9 || id === 10 || id === 13 || id === 15 || id === 17 || id === 19) {
        camera.position.set(4.55, 3.45, 5.75);
        controls.target.set(0, 1.72, 0);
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
      } else if (currentCatalogId === 5 || currentCatalogId === 8 || currentCatalogId === 9 || currentCatalogId === 10 || currentCatalogId === 13 || currentCatalogId === 15 || currentCatalogId === 17 || currentCatalogId === 19) {
        camera.position.set(4.55, 3.45, 5.75);
        controls.target.set(0, 1.72, 0);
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
      if (currentCatalogId === 4) {
        ecoFormMode = ecoFormMode === 'column' ? 'wall' : 'column';
      } else if (currentCatalogId === 6) {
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

  let pendingCatalog = null;
  window.addEventListener('acrow:catalog-change', (e) => {
    if (e.detail && e.detail.id) {
      pendingCatalog = { id: e.detail.id, title: e.detail.title };
      presets.forEach((btn) => {
        btn.classList.toggle('is-active', parseInt(btn.getAttribute('data-3d-id'), 10) === e.detail.id);
      });
      // Avoid rebuilding heavy WebGL geometries while the 3D viewer is hidden during mobile swipe
      if (isVisible) {
        loadModel(e.detail.id, e.detail.title);
      }
    }
  });

  const focus3DBtn = document.getElementById('kioskFocus3DBtn');
  const hero3DBtn = document.getElementById('heroOpen3DBtn');
  const close3DBtn = document.getElementById('acrow3dCloseBtn');

  function open3DStage() {
    if (!stageBox) return;
    stageBox.hidden = false;
    stageBox.classList.remove('is-revealed');
    void stageBox.offsetWidth;
    stageBox.classList.add('is-revealed');
    isVisible = true;
    if (pendingCatalog && pendingCatalog.id !== currentCatalogId) {
      loadModel(pendingCatalog.id, pendingCatalog.title);
    }
    if (focus3DBtn) {
      focus3DBtn.setAttribute('aria-expanded', 'true');
      focus3DBtn.innerHTML = '<i class="bi bi-eye-slash"></i> <span>Masquer Modèle 3D</span>';
    }
    window.dispatchEvent(new CustomEvent('acrow:pause-kiosk-autoplay'));
    requestAnimationFrame(() => resize());
    setTimeout(() => resize(), 90);
    stageBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    stageBox.classList.add('pulse-highlight');
    setTimeout(() => stageBox.classList.remove('pulse-highlight'), 900);
  }

  function close3DStage() {
    if (!stageBox) return;
    stageBox.classList.remove('is-fullscreen', 'is-revealed');
    stageBox.hidden = true;
    isVisible = false;
    if (btnExpand) {
      btnExpand.classList.remove('is-active');
      btnExpand.innerHTML = '<i class="bi bi-arrows-fullscreen"></i>';
    }
    if (focus3DBtn) {
      focus3DBtn.setAttribute('aria-expanded', 'false');
      focus3DBtn.innerHTML = '<i class="bi bi-box"></i> <span>Afficher Modèle 3D</span>';
    }
  }

  if (stageBox) {
    ['mouseenter', 'pointerdown'].forEach((ev) => {
      stageBox.addEventListener(ev, () => {
        window.dispatchEvent(new CustomEvent('acrow:pause-kiosk-autoplay'));
      }, { passive: true });
    });
  }
  if (focus3DBtn && stageBox) {
    focus3DBtn.addEventListener('click', () => {
      if (stageBox.hidden) open3DStage();
      else close3DStage();
    });
  }
  if (hero3DBtn) {
    hero3DBtn.addEventListener('click', () => {
      open3DStage();
    });
  }
  if (close3DBtn) {
    close3DBtn.addEventListener('click', () => {
      close3DStage();
    });
  }

  try {
    buildScene();
  } catch (err) {
    mount.innerHTML = '<div style="color:#cbd5e1; padding:24px; text-align:center;">Aperçu WebGL 3D indisponible sur ce navigateur.</div>';
  }
})();
