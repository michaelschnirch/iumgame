// Bitania 3D – Entwurf einer begehbaren Low-Poly-Insel (three.js, ohne Build-Schritt).
// Liest dieselben Daten wie die 2D-Karte (content/places.js) und den Spielstand bitania.v1.
// Quests selbst laufen weiter in der 2D-Oberfläche: "Hineingehen" springt nach ../index.html#eX.
(function () {
  "use strict";
  const B = window.BITANIA || {};
  const T = window.THREE;
  const $ = (s) => document.querySelector(s);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const params = new URLSearchParams(location.search);

  // ---------- Spielstand (nur lesen) ----------
  let state = { player: null, q: {} };
  try { state = JSON.parse(localStorage.getItem("bitania.v1")) || state; } catch (e) { /* ohne Spielstand */ }
  const placeDone = (id) => !!(B[id] && B[id].quests.every((q) => state.q && state.q[q.id] && state.q[q.id].done));
  const stamps = (B.places || []).filter((p) => placeDone(p.id)).length;
  $("#who").textContent = (state.player ? state.player + " · " : "") + "Stempel " + stamps + "/10";

  // ---------- WebGL vorhanden? ----------
  let renderer;
  try {
    if (!T) throw new Error("three.js fehlt");
    renderer = new T.WebGLRenderer({ antialias: params.get("q") !== "low", powerPreference: "low-power" });
  } catch (e) {
    $("#fallback").hidden = false;
    return;
  }

  // ---------- Grundgerüst ----------
  const stage = $("#stage");
  const SKY = 0xbfe3f5;
  const scene = new T.Scene();
  scene.background = new T.Color(SKY);
  scene.fog = new T.Fog(SKY, 70, 150);
  const camera = new T.PerspectiveCamera(45, 1, 0.5, 300);
  stage.appendChild(renderer.domElement);
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  let eco = params.get("q") === "low";
  function resize() {
    renderer.setPixelRatio(eco ? Math.min(pixelRatio, 0.75) : pixelRatio);
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    need = true;
  }
  addEventListener("resize", resize);

  scene.add(new T.HemisphereLight(0xffffff, 0x5a7a4a, 1.6));
  const sun = new T.DirectionalLight(0xfff3d6, 1.8);
  sun.position.set(-30, 60, 25);
  scene.add(sun);

  const mat = {};
  const M = (hex) => (mat[hex] = mat[hex] || new T.MeshLambertMaterial({ color: hex, flatShading: true }));

  // Kartenkoordinaten (SVG 1000 x 600) -> Welt (100 x 60 Einheiten)
  const wx = (x) => (x - 500) * 0.1;
  const wz = (y) => (y - 300) * 0.1;

  // ---------- Meer ----------
  const seaGeo = new T.PlaneGeometry(240, 240, 48, 48);
  seaGeo.rotateX(-Math.PI / 2);
  const sea = new T.Mesh(seaGeo, new T.MeshLambertMaterial({ color: 0x2f7fb5, flatShading: true }));
  scene.add(sea);
  const seaPos = seaGeo.attributes.position;
  const seaBase = Float32Array.from(seaPos.array);
  function waves(t) {
    for (let i = 0; i < seaPos.count; i++) {
      const x = seaBase[i * 3], z = seaBase[i * 3 + 2];
      seaPos.array[i * 3 + 1] = Math.sin(x * 0.35 + t * 1.1) * 0.18 + Math.cos(z * 0.3 + t * 0.8) * 0.18;
    }
    seaPos.needsUpdate = true;
  }
  waves(0);

  // ---------- Inseln (Umrisse wie auf der 2D-Karte) ----------
  const OUTLINE = {
    westSand: "M90 330 C70 200 170 110 300 110 C420 105 530 170 535 300 C540 430 460 560 300 565 C170 570 105 460 90 330Z",
    westGrass: "M115 330 C100 215 185 135 300 135 C405 132 505 190 508 300 C512 420 440 535 300 538 C185 540 128 445 115 330Z",
    eastSand: "M585 260 C585 150 680 85 790 95 C900 105 965 190 955 300 C945 420 870 535 760 535 C650 535 585 380 585 260Z",
    eastGrass: "M610 262 C612 170 690 118 790 122 C885 128 935 200 928 298 C920 405 855 508 760 508 C670 508 610 370 610 262Z"
  };
  // Nur M, C, Z mit absoluten Koordinaten – mehr brauchen die Karten-Umrisse nicht.
  function shapeFrom(d) {
    const n = d.match(/-?\d+(\.\d+)?/g).map(Number);
    const s = new T.Shape();
    const P = (i) => [wx(n[i]), -wz(n[i + 1])];
    s.moveTo(...P(0));
    for (let i = 2; i + 5 < n.length + 0; i += 6) s.bezierCurveTo(...P(i), ...P(i + 2), ...P(i + 4));
    return s;
  }
  function slab(d, height, color, bevel) {
    const g = new T.ExtrudeGeometry(shapeFrom(d), { depth: height, curveSegments: 7, bevelEnabled: !!bevel, bevelSize: 0.6, bevelThickness: 0.4, bevelSegments: 1 });
    g.rotateX(-Math.PI / 2);
    const m = new T.Mesh(g, M(color));
    m.position.y = -1.2;
    scene.add(m);
    return shapeFrom(d).getPoints(16).map((p) => [p.x, -p.y]);
  }
  const SAND_Y = 0.5, GRASS_Y = 1.1;
  const westSand = slab(OUTLINE.westSand, 1.2 + SAND_Y, 0xf4dfae, true);
  const eastSand = slab(OUTLINE.eastSand, 1.2 + SAND_Y, 0xf4dfae, true);
  const westGrass = slab(OUTLINE.westGrass, 1.2 + GRASS_Y, 0x8fca6b);
  const eastGrass = slab(OUTLINE.eastGrass, 1.2 + GRASS_Y, 0xa3d17f);

  function inPoly(poly, x, z) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, zi] = poly[i], [xj, zj] = poly[j];
      if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  }

  // ---------- Brücke ----------
  const BR = { x0: wx(522), x1: wx(600), z: wz(289), half: 1.1, y: 0.75 };
  const bridge = new T.Group();
  const deck = new T.Mesh(new T.BoxGeometry(BR.x1 - BR.x0, 0.3, BR.half * 2), M(0x9a6a3c));
  deck.position.set((BR.x0 + BR.x1) / 2, BR.y, BR.z);
  bridge.add(deck);
  for (const side of [-1, 1]) {
    const rail = new T.Mesh(new T.BoxGeometry(BR.x1 - BR.x0, 0.15, 0.15), M(0xc48a52));
    rail.position.set((BR.x0 + BR.x1) / 2, BR.y + 0.9, BR.z + side * BR.half);
    bridge.add(rail);
    for (let x = BR.x0 + 0.5; x < BR.x1; x += 1.6) {
      const post = new T.Mesh(new T.BoxGeometry(0.18, 2.2, 0.18), M(0x7a5230));
      post.position.set(x, BR.y - 0.2, BR.z + side * BR.half);
      bridge.add(post);
    }
  }
  scene.add(bridge);
  const onBridge = (x, z) => x > BR.x0 - 0.5 && x < BR.x1 + 0.5 && Math.abs(z - BR.z) < BR.half - 0.2;

  function region(x, z) {
    if (inPoly(westSand, x, z)) return "w";
    if (inPoly(eastSand, x, z)) return "e";
    if (onBridge(x, z)) return "b";
    return null;
  }
  function groundY(x, z) {
    if (inPoly(westGrass, x, z) || inPoly(eastGrass, x, z)) return GRASS_Y;
    if (onBridge(x, z) && !inPoly(westSand, x, z) && !inPoly(eastSand, x, z)) return BR.y + 0.15;
    if (region(x, z)) return SAND_Y;
    return 0;
  }

  // ---------- Bäume, Hügel, Wolken (gebündelt, damit es schnell bleibt) ----------
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const treeSpots = [];
  const placeXY = (B.places || []).map((p) => [wx(p.x), wz(p.y)]);
  const nearPlace = (x, z, r) => placeXY.some(([px, pz]) => Math.hypot(px - x, pz - z) < r);
  for (let k = 0; k < 400 && treeSpots.length < 70; k++) {
    const x = -46 + rnd() * 92, z = -22 + rnd() * 44;
    if (!(inPoly(westGrass, x, z) || inPoly(eastGrass, x, z))) continue;
    if (nearPlace(x, z, 4.2) || Math.abs(z - BR.z) < 3 && x > -4 && x < 14) continue;
    if (treeSpots.some(([a, b]) => Math.hypot(a - x, b - z) < 2.2)) continue;
    treeSpots.push([x, z, 0.7 + rnd() * 0.6]);
  }
  const crownGeo = new T.ConeGeometry(1.1, 2.6, 6);
  const trunkGeo = new T.CylinderGeometry(0.18, 0.25, 1, 5);
  const crowns = new T.InstancedMesh(crownGeo, M(0x4f9a3f), treeSpots.length);
  const trunks = new T.InstancedMesh(trunkGeo, M(0x7a5230), treeSpots.length);
  const tmp = new T.Object3D();
  treeSpots.forEach(([x, z, s], i) => {
    tmp.position.set(x, GRASS_Y + 0.5 * s, z); tmp.scale.set(s, s, s); tmp.rotation.set(0, rnd() * 3, 0); tmp.updateMatrix();
    trunks.setMatrixAt(i, tmp.matrix);
    tmp.position.y = GRASS_Y + 2 * s; tmp.updateMatrix();
    crowns.setMatrixAt(i, tmp.matrix);
  });
  scene.add(crowns, trunks);

  for (const [x, z, r, h] of [[-30, -10, 5, 2.2], [-10, 16, 4, 1.6], [38, 12, 5, 2.4], [24, -10, 3.5, 1.4]]) {
    if (nearPlace(x, z, r + 3)) continue;
    const hill = new T.Mesh(new T.ConeGeometry(r, h, 7), M(0x6db352));
    hill.position.set(x, GRASS_Y + h / 2 - 0.05, z);
    scene.add(hill);
  }

  const clouds = [];
  for (let i = 0; i < 6; i++) {
    const c = new T.Group();
    for (let j = 0; j < 3; j++) {
      const puff = new T.Mesh(new T.IcosahedronGeometry(1.6 + rnd(), 0), M(0xffffff));
      puff.position.set(j * 1.8 - 1.8, rnd() * 0.6, rnd() - 0.5);
      puff.scale.y = 0.6;
      c.add(puff);
    }
    c.position.set(-60 + i * 22, 18 + rnd() * 5, -30 + rnd() * 40);
    scene.add(c); clouds.push(c);
  }

  // ---------- Gebäude je Ort ----------
  function house(w, d, h, wall, roof) {
    const g = new T.Group();
    const body = new T.Mesh(new T.BoxGeometry(w, h, d), M(wall));
    body.position.y = h / 2; g.add(body);
    const r = new T.Mesh(new T.ConeGeometry(Math.max(w, d) * 0.78, h * 0.7, 4), M(roof));
    r.position.y = h + h * 0.35; r.rotation.y = Math.PI / 4; g.add(r);
    const door = new T.Mesh(new T.BoxGeometry(w * 0.28, h * 0.5, 0.1), M(0x7a5230));
    door.position.set(0, h * 0.25, d / 2 + 0.03); g.add(door);
    return g;
  }
  const anim = []; // kleine Bewegungen (Leuchtfeuer, Zahnrad, Fahnen)
  const BUILD = {
    e1(roof) { // Hafen: Steg und Boot
      const g = house(2.4, 2, 1.8, 0xffffff, roof);
      const pier = new T.Mesh(new T.BoxGeometry(1.2, 0.2, 5), M(0x9a6a3c)); pier.position.set(-2.6, -0.3, 2.5); g.add(pier);
      const boat = new T.Mesh(new T.CylinderGeometry(0.9, 0.5, 0.6, 6, 1, false, 0, Math.PI), M(0xd8402b));
      boat.rotation.set(0, 0, Math.PI / 2); boat.scale.z = 2; boat.position.set(-4.4, -0.6, 4); g.add(boat);
      anim.push((t) => { boat.position.y = -0.6 + Math.sin(t * 1.5) * 0.12; });
      return g;
    },
    e2(roof) { // Suchturm mit Lupe
      const g = new T.Group();
      const tower = new T.Mesh(new T.CylinderGeometry(0.9, 1.2, 5, 7), M(0xe9eef3)); tower.position.y = 2.5; g.add(tower);
      const cap = new T.Mesh(new T.ConeGeometry(1.3, 1.4, 7), M(roof)); cap.position.y = 5.7; g.add(cap);
      const lens = new T.Mesh(new T.TorusGeometry(0.7, 0.16, 5, 10), M(0xF5B921)); lens.position.set(0, 4.2, 1.1); g.add(lens);
      return g;
    },
    e3: (roof) => house(3.4, 2.4, 2.2, 0xfdf6e3, roof), // Druckerei
    e4(roof) { // Markt: drei Stände
      const g = new T.Group();
      [0xd8402b, 0xF5B921, 0x2f8a7d].forEach((c, i) => {
        const s = new T.Group();
        const table = new T.Mesh(new T.BoxGeometry(1.6, 0.8, 1), M(0x9a6a3c)); table.position.y = 0.4; s.add(table);
        const top = new T.Mesh(new T.ConeGeometry(1.3, 0.8, 4), M(c)); top.position.y = 2.1; top.rotation.y = Math.PI / 4; s.add(top);
        const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1.7, 4), M(0x7a5230)); pole.position.y = 1; s.add(pole);
        s.position.set((i - 1) * 2.1, 0, i === 1 ? -0.8 : 0); g.add(s);
      });
      return g;
    },
    e5(roof) { // Plauderplatz: Bänke und Sprechblase
      const g = new T.Group();
      for (const a of [0, 2.1, 4.2]) {
        const bench = new T.Mesh(new T.BoxGeometry(1.8, 0.35, 0.6), M(0x9a6a3c));
        bench.position.set(Math.cos(a) * 1.8, 0.4, Math.sin(a) * 1.8); bench.rotation.y = -a + Math.PI / 2; g.add(bench);
      }
      const bub = new T.Mesh(new T.SphereGeometry(0.9, 7, 5), M(0xffffff)); bub.scale.set(1.3, 0.9, 0.5); bub.position.y = 3; g.add(bub);
      anim.push((t) => { bub.position.y = 3 + Math.sin(t * 2) * 0.2; });
      void roof; return g;
    },
    e6(roof) { // Leuchtturm mit drehendem Lichtkegel
      const g = new T.Group();
      for (let i = 0; i < 4; i++) {
        const seg = new T.Mesh(new T.CylinderGeometry(1.05 - i * 0.12 - 0.12, 1.05 - i * 0.12, 1.5, 8), M(i % 2 ? 0xd8402b : 0xffffff));
        seg.position.y = 0.75 + i * 1.5; g.add(seg);
      }
      const lamp = new T.Mesh(new T.CylinderGeometry(0.6, 0.6, 0.9, 8), new T.MeshBasicMaterial({ color: 0xF5B921 })); lamp.position.y = 6.45; g.add(lamp);
      const cap = new T.Mesh(new T.ConeGeometry(0.9, 0.9, 8), M(roof)); cap.position.y = 7.35; g.add(cap);
      const beamGeo = new T.ConeGeometry(1.6, 9, 10, 1, true); beamGeo.translate(0, -4.5, 0); beamGeo.rotateZ(Math.PI / 2);
      const beam = new T.Mesh(beamGeo, new T.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide }));
      const pivot = new T.Group(); pivot.position.y = 6.45; pivot.add(beam); g.add(pivot);
      anim.push((t) => { pivot.rotation.y = t * 0.8; });
      return g;
    },
    e7(roof) { // Roboterwerkstatt mit Zahnrad
      const g = house(3.2, 2.6, 2.2, 0xe9eef3, roof);
      const gear = new T.Mesh(new T.TorusGeometry(0.8, 0.28, 4, 8), M(0xF28C28));
      gear.position.set(0, 2.1, 1.38); g.add(gear);
      anim.push((t) => { gear.rotation.z = t * 1.2; });
      return g;
    },
    e8(roof) { // Gerüchteküche mit Schornstein
      const g = house(2.8, 2.4, 2, 0xfdf6e3, roof);
      const ch = new T.Mesh(new T.BoxGeometry(0.5, 1.4, 0.5), M(0x9a4a3c)); ch.position.set(0.8, 3.1, 0); g.add(ch);
      return g;
    },
    e9(roof) { // Datenpost mit Antenne
      const g = house(3, 2.4, 2, 0xffffff, roof);
      const mast = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 3, 4), M(0x52606d)); mast.position.set(-0.9, 3.5, 0); g.add(mast);
      const dish = new T.Mesh(new T.SphereGeometry(0.45, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2), M(0xF28C28)); dish.position.set(-0.9, 5, 0); g.add(dish);
      return g;
    },
    e10(roof) { // Festbühne
      const g = new T.Group();
      const stage3 = new T.Mesh(new T.BoxGeometry(4, 0.6, 2.6), M(0x9a6a3c)); stage3.position.y = 0.3; g.add(stage3);
      const back = new T.Mesh(new T.BoxGeometry(4, 2.6, 0.2), M(roof)); back.position.set(0, 1.9, -1.2); g.add(back);
      [0xd8402b, 0xF5B921, 0x2f8a7d, 0xffffff].forEach((c, i) => {
        const flag = new T.Mesh(new T.ConeGeometry(0.25, 0.5, 3), M(c)); flag.rotation.x = Math.PI; flag.position.set(-1.5 + i, 3.1, -1.1); g.add(flag);
      });
      return g;
    }
  };

  // ---------- Schilder (Text auf Leinwand) ----------
  function label(text, sub, state3) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 160;
    const x = c.getContext("2d");
    const bg = state3 === "done" ? "#F5B921" : state3 === "play" ? "#1F4E79" : "#52606d";
    x.fillStyle = bg; x.beginPath(); x.roundRect(8, 8, 496, 112, 40); x.fill();
    x.beginPath(); x.moveTo(236, 118); x.lineTo(256, 150); x.lineTo(276, 118); x.fill();
    x.fillStyle = state3 === "done" ? "#14202b" : "#fff";
    x.textAlign = "center";
    x.font = "800 46px ui-rounded, 'Segoe UI', system-ui, sans-serif";
    x.fillText(text, 256, 64, 470);
    x.font = "700 30px ui-rounded, 'Segoe UI', system-ui, sans-serif";
    x.fillText(sub, 256, 102, 470);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthWrite: false }));
    sp.scale.set(6.4, 2, 1);
    sp.center.set(0.5, 0);
    return sp;
  }

  // ---------- Orte setzen ----------
  const places = [];
  const pickables = [];
  (B.places || []).forEach((p) => {
    const st = placeDone(p.id) ? "done" : p.status;
    const roof = p.island === 5 ? 0x1F4E79 : 0x2f8a7d;
    const g = (BUILD[p.id] || ((r) => house(2.6, 2.2, 2, 0xffffff, r)))(roof);
    const x = wx(p.x), z = wz(p.y), y = groundY(x, z);
    g.position.set(x, y, z);
    g.rotation.y = Math.atan2(-x * 0.2, 6); // grob zur Mitte gedreht
    scene.add(g);
    const sub = st === "done" ? "geschafft" : st === "play" ? "offen" : "noch gesperrt";
    const lab = label("E" + p.n + " " + p.name, sub, st);
    lab.position.set(x, y + (p.id === "e6" ? 8.4 : 5.2), z);
    scene.add(lab);
    const ring = new T.Mesh(new T.RingGeometry(2.8, 3.3, 24), new T.MeshBasicMaterial({ color: st === "locked" ? 0x52606d : 0xF5B921, transparent: true, opacity: st === "locked" ? 0.35 : 0.85 }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + 0.05, z);
    scene.add(ring);
    const P = { meta: p, st, x, z, y, group: g, ring, label: lab };
    g.traverse((o) => { if (o.isMesh) o.userData.place = P; });
    lab.userData.place = P;
    pickables.push(g, lab);
    places.push(P);
  });

  // ---------- Lena (Bild-Sprite, schaut immer zur Kamera) ----------
  const loader = new T.TextureLoader();
  const poseTex = {};
  function poseTexture(pose) {
    if (!poseTex[pose]) {
      poseTex[pose] = loader.load("../assets/lena/" + pose + ".webp", () => { need = true; });
      poseTex[pose].colorSpace = T.SRGBColorSpace;
    }
    return poseTex[pose];
  }
  const lenaMat = new T.SpriteMaterial({ map: poseTexture("winkt"), alphaTest: 0.5 });
  const lena = new T.Sprite(lenaMat);
  lena.center.set(0.5, 0);
  lena.scale.set(1.75, 3, 1);
  lenaMat.depthTest = false; lena.renderOrder = 10; // Lena bleibt sichtbar, auch hinter Bäumen
  const shadow = new T.Mesh(new T.CircleGeometry(0.7, 12), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  scene.add(lena, shadow);
  const L = { x: wx(470), z: wz(300), path: [], goal: null, speed: 7 };
  function setPose(pose) {
    const ratio = { daumen: 152, denkt: 139, stopp: 145, tipp: 156, winkt: 175, lupe: 160 }[pose] / 300 || 0.58;
    lenaMat.map = poseTexture(pose); lenaMat.needsUpdate = true;
    lena.scale.set(3 * ratio, 3, 1);
  }

  // ---------- Glitchi (hüpft auf der Ostinsel herum) ----------
  const glitchi = new T.Group();
  const gBody = new T.Mesh(new T.IcosahedronGeometry(0.7, 0), M(0x7ac943));
  glitchi.add(gBody);
  for (const s of [-1, 1]) {
    const eye = new T.Mesh(new T.SphereGeometry(0.16, 6, 4), new T.MeshBasicMaterial({ color: 0xffffff }));
    eye.position.set(s * 0.25, 0.2, 0.58); glitchi.add(eye);
    const pupil = new T.Mesh(new T.SphereGeometry(0.08, 5, 3), new T.MeshBasicMaterial({ color: 0x14202b }));
    pupil.position.set(s * 0.25, 0.2, 0.71); glitchi.add(pupil);
    const ear = new T.Mesh(new T.ConeGeometry(0.15, 0.5, 4), M(0x5aa933));
    ear.position.set(s * 0.4, 0.75, 0); ear.rotation.z = -s * 0.4; glitchi.add(ear);
  }
  gBody.userData.glitchi = true;
  glitchi.children.forEach((o) => { o.userData.glitchi = true; });
  scene.add(glitchi);
  pickables.push(glitchi);
  const G = { x: wx(840), z: wz(360), tx: wx(840), tz: wz(360), wait: 0 };

  // ---------- Sprechblase ----------
  function say(text, pose) {
    $("#talkText").textContent = text;
    $("#talkImg").src = "../assets/lena/" + (pose || "winkt") + ".webp";
    if (pose) setPose(pose);
  }

  // ---------- Laufen ----------
  const BW = [BR.x0 - 1.2, BR.z], BE = [BR.x1 + 1.2, BR.z];
  function walkTo(x, z, place) {
    const from = region(L.x, L.z) || "w";
    const to = region(x, z);
    if (!to) return;
    const path = [];
    if (from === "w" && to === "e") path.push(BW, BE);
    else if (from === "e" && to === "w") path.push(BE, BW);
    else if (from === "b") path.push(to === "e" ? BE : to === "w" ? BW : [x, z]);
    path.push([x, z]);
    L.path = path; L.goal = place || null;
    $("#card").hidden = true;
    setPose("winkt");
    need = true;
  }
  function arrive(P) {
    const m = P.meta;
    $("#cardUnit").textContent = "E" + m.n + " · Klasse " + m.island;
    $("#cardName").textContent = m.name;
    const go = $("#cardGo");
    if (P.st === "locked") {
      $("#cardInfo").textContent = m.unit + ". Dieser Ort ist noch gesperrt.";
      go.textContent = "Gesperrt"; go.setAttribute("aria-disabled", "true"); go.removeAttribute("href");
      say("Hier ist noch zu. Deine Lehrkraft schaltet " + m.name + " frei, wenn ihr so weit seid.", "stopp");
    } else {
      $("#cardInfo").textContent = m.unit;
      go.textContent = P.st === "done" ? "Nochmal spielen" : "Hineingehen";
      go.removeAttribute("aria-disabled"); go.href = "../index.html#" + m.id;
      say(P.st === "done" ? "Hier hast du den Stempel schon. Super!" : "Wir sind da: " + m.name + ". Komm, wir gehen rein!", P.st === "done" ? "daumen" : "tipp");
    }
    $("#card").hidden = false;
  }
  function stepLena(dt) {
    if (!L.path.length) return false;
    const [tx, tz] = L.path[0];
    const dx = tx - L.x, dz = tz - L.z, dist = Math.hypot(dx, dz);
    const last = L.path.length === 1;
    const stopAt = last && L.goal ? 3.4 : 0.05;
    if (dist <= stopAt + 0.001) {
      L.path.shift();
      if (!L.path.length && L.goal) arrive(L.goal);
      return true;
    }
    const step = Math.min(L.speed * dt, dist - stopAt);
    const nx = L.x + (dx / dist) * step, nz = L.z + (dz / dist) * step;
    if (!region(nx, nz)) { L.path = []; return false; } // Ufer erreicht: stehen bleiben
    L.x = nx; L.z = nz;
    return true;
  }

  // ---------- Kamera ----------
  const cam = { yaw: 0, pitch: 0.95, dist: 30, tx: L.x, tz: L.z, over: false };
  function placeCamera(snap) {
    const fx = cam.over ? 0 : L.x, fz = cam.over ? 0 : L.z;
    const k = snap ? 1 : 0.12;
    cam.tx += (fx - cam.tx) * k; cam.tz += (fz - cam.tz) * k;
    const d = cam.over ? 85 : cam.dist;
    camera.position.set(cam.tx + Math.sin(cam.yaw) * Math.cos(cam.pitch) * d, Math.sin(cam.pitch) * d, cam.tz + Math.cos(cam.yaw) * Math.cos(cam.pitch) * d);
    camera.lookAt(cam.tx, 1, cam.tz);
    return Math.abs(fx - cam.tx) + Math.abs(fz - cam.tz) > 0.01;
  }
  const btn = (id, f) => $(id).addEventListener("click", () => { f(); need = true; });
  btn("#rotL", () => { cam.yaw -= Math.PI / 6; });
  btn("#rotR", () => { cam.yaw += Math.PI / 6; });
  btn("#zoomIn", () => { cam.over = false; setOver(); cam.dist = Math.max(14, cam.dist - 6); });
  btn("#zoomOut", () => { cam.dist = Math.min(60, cam.dist + 6); });
  function setOver() { $("#over").setAttribute("aria-pressed", String(cam.over)); }
  btn("#over", () => { cam.over = !cam.over; setOver(); });
  btn("#eco", () => { eco = !eco; $("#eco").setAttribute("aria-pressed", String(eco)); resize(); });
  $("#eco").setAttribute("aria-pressed", String(eco));

  // ---------- Zeigen, Tippen, Ziehen ----------
  const ray = new T.Raycaster();
  const ndc = new T.Vector2();
  const ptrs = new Map();
  let drag = null, pinch = null;
  const cv = renderer.domElement;
  cv.addEventListener("pointerdown", (e) => {
    cv.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), dist: cam.dist }; drag = null; }
    else drag = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch, moved: false };
  });
  cv.addEventListener("pointermove", (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      cam.dist = Math.min(60, Math.max(14, pinch.dist * pinch.d / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1]))));
      need = true; return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 8) drag.moved = true;
    if (drag.moved) {
      cam.yaw = drag.yaw - dx * 0.006;
      cam.pitch = Math.min(1.35, Math.max(0.45, drag.pitch + dy * 0.004));
      need = true;
    }
  });
  const up = (e) => {
    ptrs.delete(e.pointerId);
    if (ptrs.size < 2) pinch = null;
    if (drag && !drag.moved && e.type === "pointerup") tap(e.clientX, e.clientY);
    drag = null;
  };
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", (e) => { e.preventDefault(); cam.dist = Math.min(60, Math.max(14, cam.dist + Math.sign(e.deltaY) * 3)); need = true; }, { passive: false });

  const groundPlane = new T.Plane(new T.Vector3(0, 1, 0), -SAND_Y);
  function tap(cx, cy) {
    ndc.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pickables, true)[0];
    if (hit && hit.object.userData.place) return goPlace(hit.object.userData.place);
    if (hit && hit.object.userData.glitchi) return say("Glitchi! Was hast du jetzt wieder durcheinandergebracht?", "denkt");
    const pt = new T.Vector3();
    if (!ray.ray.intersectPlane(groundPlane, pt)) return;
    if (region(pt.x, pt.z)) walkTo(pt.x, pt.z);
    else say("Da ist Wasser. Ich kann nicht schwimmen!", "stopp");
  }
  function goPlace(P) {
    if (cam.over) { cam.over = false; setOver(); }
    walkTo(P.x, P.z, P);
  }

  // Tastatur: Pfeiltasten oder WASD
  const keys = new Set();
  addEventListener("keydown", (e) => {
    if (/^(Arrow|Key[WASD]$)/.test(e.code) && !e.target.closest("button,a")) { keys.add(e.code); e.preventDefault(); need = true; }
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  function keyMove(dt) {
    let f = 0, s = 0;
    if (keys.has("ArrowUp") || keys.has("KeyW")) f += 1;
    if (keys.has("ArrowDown") || keys.has("KeyS")) f -= 1;
    if (keys.has("ArrowLeft") || keys.has("KeyA")) s -= 1;
    if (keys.has("ArrowRight") || keys.has("KeyD")) s += 1;
    if (!f && !s) return false;
    L.path = []; L.goal = null; $("#card").hidden = true;
    const len = Math.hypot(f, s);
    const dx = (-Math.sin(cam.yaw) * f + Math.cos(cam.yaw) * s) / len, dz = (-Math.cos(cam.yaw) * f - Math.sin(cam.yaw) * s) / len;
    const nx = L.x + dx * L.speed * dt, nz = L.z + dz * L.speed * dt;
    if (region(nx, nz)) { L.x = nx; L.z = nz; }
    const near = places.find((P) => Math.hypot(P.x - L.x, P.z - L.z) < 4);
    if (near) arrive(near);
    return true;
  }

  // Ortsliste unten (auch für Tastatur und Bildschirmleser)
  $("#places").innerHTML = places.map((P, i) => `<button type="button" class="${P.st}" data-i="${i}">E${P.meta.n} ${P.meta.name.replace(/[<>&"]/g, "")}</button>`).join("") + `<span class="lic">CC BY-NC-SA 4.0</span>`;
  $("#places").addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (b) goPlace(places[+b.dataset.i]);
  });

  // ---------- Schleife (mit Sparmodus und Bildraten-Wächter) ----------
  let need = true, last = performance.now(), acc = 0, frames = 0, fpsT = 0, slow = 0;
  const showFps = params.has("fps");
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - last) / 1000);
    if (eco && dt < 1 / 32) return; // im Sparmodus höchstens ~30 Bilder pro Sekunde
    last = now; acc += dt;
    const t = now / 1000;
    let moving = stepLena(dt) | keyMove(dt);
    // Glitchi hüpft gemütlich zu zufälligen Punkten
    if ((G.wait -= dt) < 0) {
      const dx = G.tx - G.x, dz = G.tz - G.z, d = Math.hypot(dx, dz);
      if (d < 0.2) { G.wait = 1 + rnd() * 2; const a = rnd() * 6.28; G.tx = wx(800) + Math.cos(a) * 8; G.tz = wz(330) + Math.sin(a) * 6; }
      else { G.x += dx / d * Math.min(d, 2.2 * dt); G.z += dz / d * Math.min(d, 2.2 * dt); }
    }
    glitchi.position.set(G.x, groundY(G.x, G.z) + 0.7 + Math.abs(Math.sin(t * 5)) * (G.wait > 0 ? 0.1 : 0.7), G.z);
    glitchi.lookAt(camera.position.x, glitchi.position.y, camera.position.z);
    const gy = groundY(L.x, L.z);
    lena.position.set(L.x, gy + (L.path.length ? Math.abs(Math.sin(t * 10)) * 0.18 : 0), L.z);
    shadow.position.set(L.x, gy + 0.03, L.z);
    moving = placeCamera(false) || moving;
    if (!reduce) {
      anim.forEach((f) => f(t));
      clouds.forEach((c, i) => { c.position.x += dt * (0.6 + i * 0.1); if (c.position.x > 70) c.position.x = -70; });
      if (!eco) waves(t);
      places.forEach((P) => { if (P.st === "play") P.ring.scale.setScalar(1 + Math.sin(t * 3) * 0.05); });
    }
    renderer.render(scene, camera);
    need = false; void moving;
    // Bildraten-Wächter: wenn es dauerhaft ruckelt, schaltet sich der Sparmodus selbst ein
    frames++; fpsT += dt;
    if (fpsT > 2) {
      const fps = frames / fpsT;
      if (showFps) { $("#fps").hidden = false; $("#fps").textContent = Math.round(fps) + " FPS" + (eco ? " · Sparmodus" : ""); }
      if (!eco && fps < 24 && ++slow >= 2) { eco = true; $("#eco").setAttribute("aria-pressed", "true"); resize(); }
      frames = 0; fpsT = 0;
    }
  }

  resize();
  placeCamera(true);
  if (!state.player) say("Hallo, ich bin Lena! Tippe auf die Insel, dann laufe ich hin. Zum Spielen meldest du dich auf der 2D-Karte an.");
  requestAnimationFrame(loop);
})();
