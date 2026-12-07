import * as THREE from "three";
import { TAU, V, clamp, lerp } from "../util.js";
import { VesselBuilder } from "../vessel-builder.js";
import { HullSculptor } from "../hull-sculptor.js";
import { paintLegendarySail } from "../legendary/paint.js";

Object.assign(VesselBuilder.prototype, {
  ensureSailMat() {
    if (!this.m.matSail) {
      const { map, ormMap } = paintLegendarySail(this.m, this.dna);
      this.m.ensureLegendarySail(map, ormMap);
    }
    return this.m.matSail;
  },

  /** Low-poly smooth billowing rectangular/trapezoidal sail with clean UVs (60 tris). */
  curvedSail(p00, p10, p01, p11, belly, segU = 6, segV = 5, parent = null) {
    const mat = this.ensureSailMat();
    const pos = [], uv = [], idx = [];
    for (let j = 0; j <= segV; j++) {
      const v = j / segV;
      const left = p00.clone().lerp(p01, v);
      const right = p10.clone().lerp(p11, v);
      const bv = Math.sin(Math.PI * v);
      for (let i = 0; i <= segU; i++) {
        const u = i / segU;
        const pt = left.clone().lerp(right, u);
        const swell = Math.sin(Math.PI * u * 0.92 + 0.12) * (0.28 + 0.72 * bv);
        pt.addScaledVector(belly, swell);
        pos.push(pt.x, pt.y, pt.z);
        uv.push(u, v);
      }
    }
    for (let j = 0; j < segV; j++) {
      for (let i = 0; i < segU; i++) {
        const a = j * (segU + 1) + i;
        const b = a + segU + 1;
        idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = this.p.mesh(geo, mat, [0, 0, 0], null, parent || this.rigGroup || this.root);
    mesh.castShadow = true;
    return mesh;
  },

  /** Low-poly smooth billowing triangular jib / lateen / crab-claw sail with UVs. */
  triSail(a, b, c, belly, seg = 5, parent = null) {
    const mat = this.ensureSailMat();
    const pos = [], uv = [], idx = [];
    for (let j = 0; j <= seg; j++) {
      const v = j / seg;
      const e0 = a.clone().lerp(c, v);
      const e1 = b.clone().lerp(c, v);
      for (let i = 0; i <= seg; i++) {
        const u = i / seg;
        const pt = e0.clone().lerp(e1, u);
        const swell = Math.sin(Math.PI * u) * Math.sin(Math.PI * v) * (1 - v * 0.45);
        pt.addScaledVector(belly, swell);
        pos.push(pt.x, pt.y, pt.z);
        uv.push(lerp(u, 0.5, v), v);
      }
    }
    for (let j = 0; j < seg; j++) {
      for (let i = 0; i < seg; i++) {
        const p0 = j * (seg + 1) + i;
        const p1 = p0 + seg + 1;
        idx.push(p0, p0 + 1, p1, p0 + 1, p1 + 1, p1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return this.p.mesh(geo, mat, [0, 0, 0], null, parent || this.rigGroup || this.root);
  },

  /** Compact hexagonal ornate brass & warm-glow lantern. */
  legendaryLantern(x, y, z, s, parent = this.root) {
    const p = this.p, m = this.m;
    p.cylinder(s * 0.42, s * 0.28, s * 0.14, x, y - s * 0.28, z, m.goldLeaf, parent, null, 6);
    p.cylinder(s * 0.44, s * 0.36, s * 0.56, x, y + s * 0.04, z, m.accentGlow, parent, null, 6);
    p.cylinder(s * 0.12, s * 0.58, s * 0.32, x, y + s * 0.46, z, m.goldLeaf, parent, null, 6);
    p.sphere(s * 0.11, s * 0.14, s * 0.11, x, y + s * 0.66, z, m.goldLeaf, parent);
  },

  /** Continuous gleaming metallic sheer bead & optional luminous cove ribbon (sits cleanly ABOVE sheer). */
  legendarySheerTrim() {
    const d = this.dna, p = this.p, m = this.m, h = this.hull;
    const u = clamp(d.L / 42, 0.25, 2.4);
    const beadR = clamp(h.th * 0.22, 0.014, 0.14);
    const steps = d.tier === 0 ? 18 : 26;
    for (const side of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        pts.push(h.railPoint(t, side, -h.guard * 0.42, beadR * 0.55));
      }
      p.pipe(pts, beadR, m.goldLeaf, this.root, false, steps, 4);

      if (d.arch.coveGlow && d.tier >= 1) {
        const glowPts = [];
        for (let i = 0; i <= 20; i++) {
          const t = lerp(0.06, 0.94, i / 20);
          const P = h.point(t, 1, side);
          const n = h.nrm(t, 1, side, -1);
          const l = Math.hypot(n.x, n.z);
          const ox = l > 1e-5 ? n.x / l : side;
          const oz = l > 1e-5 ? n.z / l : 0;
          const outD = h.guard + beadR * 1.45;
          glowPts.push(V(P.x + ox * outD, P.y + h.capH * 0.35, P.z + oz * outD));
        }
        p.pipe(glowPts, beadR * 0.5, m.accentGlow, this.root, false, 20, 4);
      }
    }
    // Delicate gilded bow pulpit railing for luxury yachts & clippers (Tier 2–4)
    if (d.tier >= 2 && !d.arch.shields) {
      const rh = clamp(0.85 * u, 0.72, 1.85);
      for (const side of [-1, 1]) {
        const rPts = [];
        for (let i = 0; i <= 6; i++) rPts.push(h.railPoint(lerp(0.76, 0.97, i / 6), side, h.th * 0.45, 0));
        this.railing(rPts, rh, this.root, clamp(0.018 * u, 0.016, 0.075), m.goldLeaf);
      }
    }
  },

  /** Sculpted bow ornaments seated cleanly at the stem head (t = 1). */
  legendaryBowOrnament() {
    const d = this.dna, p = this.p, m = this.m, h = this.hull;
    const kind = d.arch.bow;
    if (!kind) return;
    const bow = h.point(1, 1, 1);
    const y0 = bow.y + h.capH;
    const z0 = bow.z;
    const s = clamp(d.L * 0.068, 0.35, 11.5);

    if (kind === "ferro") {
      // Iconic Venetian state gondola ferro (arched metallic S-blade with 6 horizontal prongs)
      const pts = [
        [0, y0 - s * 0.35, z0 - s * 0.12],
        [0, y0 + s * 0.18, z0 + s * 0.12],
        [0, y0 + s * 0.9, z0 + s * 0.2],
        [0, y0 + s * 1.48, z0 + s * 0.02],
        [0, y0 + s * 1.78, z0 - s * 0.25],
      ];
      p.pipe(pts, s * 0.048, m.chrome, this.root, false, 14, 5);
      // Iconic sweeping dorsal axe-head crest
      const shape = new THREE.Shape([
        new THREE.Vector2(0, 0),
        new THREE.Vector2(s * 0.48, s * 0.1),
        new THREE.Vector2(s * 0.62, s * 0.42),
        new THREE.Vector2(s * 0.34, s * 0.66),
        new THREE.Vector2(-s * 0.08, s * 0.46),
      ]);
      const head = new THREE.ExtrudeGeometry(shape, { depth: s * 0.036, bevelEnabled: true, bevelSize: s * 0.012, bevelThickness: s * 0.012, bevelSegments: 1 });
      head.rotateY(-Math.PI / 2);
      head.translate(s * 0.018, y0 + s * 1.18, z0 + s * 0.24);
      p.mesh(head, m.goldLeaf);
      // Six forward-facing Venetian sestieri prongs
      for (let i = 0; i < 6; i++) {
        const py = y0 + s * (0.28 + i * 0.14);
        const len = s * (0.28 + 0.08 * Math.sin((i / 5) * Math.PI));
        p.box(s * 0.035, s * 0.055, len, 0, py, z0 + s * 0.2 + len * 0.46, i % 2 ? m.chrome : m.goldLeaf);
      }
      this.legendaryLantern(0, y0 + s * 0.48, z0 - s * 0.26, s * 0.24);
      this.equipment.add("Hand-forged Venetian ferro bow crest & brass lantern");
    } else if (kind === "dragon") {
      // Sweeping Nordic / Imperial dragon head prow with golden mane crests & glowing eyes
      const sc = d.tier >= 3 ? s * 0.58 : s * 1.05;
      const spine = [
        [0, y0 - sc * 0.2, z0 - sc * 0.1],
        [0, y0 + sc * 0.45, z0 + sc * 0.32],
        [0, y0 + sc * 1.18, z0 + sc * 0.48],
        [0, y0 + sc * 1.72, z0 + sc * 0.18],
        [0, y0 + sc * 1.92, z0 + sc * 0.56],
      ];
      p.pipe(spine, sc * 0.095, m.goldLeaf, this.root, false, 14, 6);
      // Sculpted dragon snout & lower jaw
      p.round(sc * 0.24, sc * 0.22, sc * 0.48, 0, y0 + sc * 1.96, z0 + sc * 0.72, m.goldLeaf, this.root, sc * 0.06, [0.18, 0, 0]);
      p.round(sc * 0.18, sc * 0.12, sc * 0.38, 0, y0 + sc * 1.78, z0 + sc * 0.7, m.goldLeaf, this.root, sc * 0.04, [-0.28, 0, 0]);
      // Swept horns & dorsal mane blades
      for (const e of [-1, 1]) {
        p.rod([e * sc * 0.1, y0 + sc * 2.02, z0 + sc * 0.52], [e * sc * 0.28, y0 + sc * 2.38, z0 + sc * 0.12], sc * 0.03, m.accent, this.root, 5);
        p.sphere(sc * 0.045, sc * 0.045, sc * 0.045, e * sc * 0.12, y0 + sc * 2.0, z0 + sc * 0.72, m.accentGlow);
      }
      for (let i = 0; i < 4; i++) {
        const fy = y0 + sc * (0.55 + i * 0.3);
        const fz = z0 + sc * (0.14 + Math.sin(i * 0.8) * 0.14);
        p.box(sc * 0.04, sc * 0.12, sc * 0.34, 0, fy, fz - sc * 0.06, m.accent, this.root, [0.35, 0, 0]);
      }
      this.equipment.add("Carved gilded dragon-prow figurehead with luminous eyes");
    } else if (kind === "swan") {
      // Graceful S-curved imperial swan neck, golden crown, and swept carved wing rails
      const neck = [
        [0, y0 - s * 0.15, z0 - s * 0.08],
        [0, y0 + s * 0.55, z0 + s * 0.22],
        [0, y0 + s * 1.35, z0 + s * 0.08],
        [0, y0 + s * 1.78, z0 + s * 0.32],
        [0, y0 + s * 1.62, z0 + s * 0.54],
      ];
      p.pipe(neck, s * 0.085, m.body, this.root, false, 14, 6);
      p.sphere(s * 0.13, s * 0.11, s * 0.18, 0, y0 + s * 1.66, z0 + s * 0.46, m.body);
      p.cylinder(0.005 * s, s * 0.075, s * 0.26, 0, y0 + s * 1.56, z0 + s * 0.68, m.goldLeaf, this.root, [Math.PI * 0.62, 0, 0], 6);
      p.torus(s * 0.09, s * 0.022, 0, y0 + s * 1.78, z0 + s * 0.44, m.goldLeaf, this.root, [Math.PI * 0.45, 0, 0], TAU, 5, 10);
      // Sweeping carved wing-rails arching gracefully above the mid-sheer
      for (const side of [-1, 1]) {
        const wPts = [];
        for (let i = 0; i <= 8; i++) {
          const t = lerp(0.28, 0.88, i / 8);
          const lift = Math.sin(((i / 8) * Math.PI)) * s * 0.62;
          const flare = Math.sin(((i / 8) * Math.PI)) * s * 0.22;
          const rp = h.railPoint(t, side, -flare, lift);
          wPts.push(rp);
        }
        p.pipe(wPts, s * 0.055, m.goldLeaf, this.root, false, 12, 5);
        for (let k = 1; k < 7; k++) {
          const t = lerp(0.32, 0.84, k / 7);
          const lo = h.railPoint(t, side, 0, 0);
          p.rod(lo, wPts[k], s * 0.024, m.body, this.root, 5);
        }
      }
      this.equipment.add("Sculpted imperial swan prow & flared gilded wing rails");
    } else if (kind === "lotus") {
      // Egyptian / Kyoto royal crescent lotus finial with radiant golden sun-disc
      const stem = [
        [0, y0 - s * 0.12, z0 - s * 0.06],
        [0, y0 + s * 0.55, z0 + s * 0.3],
        [0, y0 + s * 1.25, z0 + s * 0.14],
        [0, y0 + s * 1.5, z0 - s * 0.24],
      ];
      p.pipe(stem, s * 0.08, m.goldLeaf, this.root, false, 12, 6);
      const lx = 0, ly = y0 + s * 1.52, lz = z0 - s * 0.28;
      p.cylinder(s * 0.26, s * 0.07, s * 0.34, lx, ly, lz, m.goldLeaf, this.root, [-0.55, 0, 0], 8);
      p.sphere(s * 0.18, s * 0.18, s * 0.18, lx, ly + s * 0.16, lz - s * 0.1, m.accentGlow);
      this.equipment.add("Crowned lotus-bud stem finial with solar orb");
    } else if (kind === "bowsprit") {
      // Long raked royal bowsprit + golden starburst figurehead + bobstay
      const len = clamp(d.L * (d.arch.sailRig ? 0.21 : 0.12), 1.6, 22);
      const rBase = clamp(d.B * 0.024, 0.055, 0.48);
      const start = V(0, y0 + rBase * 0.6, z0 - len * 0.14);
      const tip = V(0, y0 + len * 0.32, z0 + len * 0.88);
      const mid = start.clone().lerp(tip, 0.5);
      p.rod(start, tip, rBase * 0.72, m.wood, this.root, 8);
      p.cylinder(rBase * 1.05, rBase * 1.15, len * 0.07, mid.x, mid.y, mid.z, m.goldLeaf, this.root, [Math.PI * 0.39, 0, 0], 8);
      p.sphere(rBase * 1.15, rBase * 1.15, rBase * 1.15, tip.x, tip.y, tip.z, m.goldLeaf);
      // Bobstay & dolphin striker anchoring bowsprit to stem near waterline
      const waterStem = h.point(1, 0.38, 1);
      const striker = V(0, y0 - len * 0.08, z0 + len * 0.42);
      p.rod(mid, striker, rBase * 0.35, m.goldLeaf, this.root, 5);
      p.rod(waterStem, striker, rBase * 0.18, m.rope, this.root, 4);
      p.rod(striker, tip, rBase * 0.18, m.rope, this.root, 4);
      // Gilded winged starburst figurehead directly under the bowsprit root
      const fh = h.point(0.995, 0.84, 1).add(V(0, 0, rBase * 1.2));
      p.sphere(rBase * 1.35, rBase * 2.1, rBase * 1.6, fh.x, fh.y, fh.z, m.goldLeaf);
      for (const e of [-1, 1]) {
        p.box(rBase * 0.28, rBase * 1.4, rBase * 3.1, e * rBase * 0.85, fh.y + rBase * 0.2, fh.z - rBase * 0.95, m.goldLeaf, this.root, [0.35, e * 0.28, e * 0.15]);
      }
      this.bowspritTip = tip;
      this.bowspritMid = mid;
      this.equipment.add("Tapered bowsprit & gilded winged figurehead");
    } else if (kind === "spear") {
      // Sleek Riva / Art Deco / Grand Liner bow spear & raked burgee jackstaff
      const spLen = clamp(d.L * 0.075, 0.55, 8.5);
      const rad = clamp(d.B * 0.011, 0.02, 0.22);
      p.rod([0, y0 + rad, z0 - spLen * 0.7], [0, y0 + rad * 1.8, z0 + spLen * 0.32], rad, m.goldLeaf, this.root, 6);
      const mastH = clamp(d.L * 0.055, 0.55, 9.5);
      p.rod([0, y0, z0 - spLen * 0.18], [0, y0 + mastH, z0 + mastH * 0.2], rad * 0.75, m.goldLeaf, this.root, 6);
      p.sphere(rad * 1.6, rad * 1.6, rad * 1.6, 0, y0 + mastH, z0 + mastH * 0.2, m.goldLeaf);
      p.box(rad * 0.25, mastH * 0.22, mastH * 0.42, 0, y0 + mastH * 0.84, z0 + mastH * 0.2 - mastH * 0.21, m.accent);
      this.equipment.add("Inlaid metallic bow spear & sovereign jackstaff");
    } else if (kind === "diamond") {
      // Sculpted futuristic wave-piercer blade + luminous jewel bow beacon
      const bh = clamp(d.F * 0.38, 0.35, 3.6);
      const br = clamp(d.B * 0.015, 0.04, 0.35);
      p.rod([0, y0 - bh * 0.4, z0 - br * 2], [0, y0 + bh * 0.72, z0 + bh * 0.45], br, m.goldLeaf, this.root, 6);
      p.sphere(br * 1.25, br * 1.8, br * 1.4, 0, y0 + bh * 0.78, z0 + bh * 0.48, m.accentGlow);
      this.equipment.add("Illuminated wave-piercing bow crest");
    }
  },

  /** Sculpted stern architecture: baroque galleries, lanterns, curled tails, infinity pools, swim decks. */
  legendarySternOrnament() {
    const d = this.dna, p = this.p, m = this.m, h = this.hull;
    const kind = d.arch.stern;
    if (!kind) return;
    const sternP = h.point(0, 1, 1);
    const y0 = sternP.y + h.capH;
    const z0 = sternP.z;
    const s = clamp(d.L * 0.065, 0.34, 10.5);

    if (kind === "scroll") {
      const pts = [
        [0, y0 - s * 0.15, z0 + s * 0.06],
        [0, y0 + s * 0.55, z0 - s * 0.18],
        [0, y0 + s * 1.05, z0 - s * 0.06],
        [0, y0 + s * 0.96, z0 + s * 0.18],
      ];
      p.pipe(pts, s * 0.055, m.goldLeaf, this.root, false, 12, 5);
      p.sphere(s * 0.09, s * 0.09, s * 0.09, 0, y0 + s * 0.96, z0 + s * 0.18, m.goldLeaf);
    } else if (kind === "dragonTail") {
      const sc = d.tier >= 3 ? s * 0.55 : s * 0.96;
      const pts = [
        [0, y0 - sc * 0.15, z0 + sc * 0.08],
        [0, y0 + sc * 0.58, z0 - sc * 0.28],
        [0, y0 + sc * 1.28, z0 - sc * 0.36],
        [0, y0 + sc * 1.56, z0 - sc * 0.05],
        [0, y0 + sc * 1.32, z0 + sc * 0.16],
        [0, y0 + sc * 1.18, z0 - sc * 0.02],
      ];
      p.pipe(pts, sc * 0.08, m.goldLeaf, this.root, false, 14, 6);
      p.sphere(sc * 0.11, sc * 0.11, sc * 0.11, 0, y0 + sc * 1.18, z0 - sc * 0.02, m.accent);
    } else if (kind === "lotus") {
      const pts = [
        [0, y0 - s * 0.12, z0 + s * 0.06],
        [0, y0 + s * 0.55, z0 - s * 0.3],
        [0, y0 + s * 1.22, z0 - s * 0.14],
        [0, y0 + s * 1.46, z0 + s * 0.22],
      ];
      p.pipe(pts, s * 0.075, m.goldLeaf, this.root, false, 12, 6);
      p.cylinder(s * 0.22, s * 0.06, s * 0.28, 0, y0 + s * 1.48, z0 + s * 0.24, m.goldLeaf, this.root, [0.5, 0, 0], 8);
    } else if (kind === "wings") {
      for (const e of [-1, 1]) {
        p.pipe(
          [
            [0, y0, z0],
            [e * s * 0.18, y0 + s * 0.35, z0 - s * 0.2],
            [e * s * 0.34, y0 + s * 0.68, z0 - s * 0.35],
          ],
          s * 0.045,
          m.goldLeaf,
          this.root,
          false,
          8,
          5,
        );
      }
    } else if (kind === "lantern") {
      const hw = Math.max(s * 0.45, h.transomHalf * 0.72);
      const lh = s * 0.95;
      if (h.hasTransom) {
        for (const e of [-1, 1]) {
          p.rod([e * hw, y0, z0], [e * hw, y0 + lh, z0 - s * 0.08], s * 0.045, m.accent, this.root, 6);
          this.legendaryLantern(e * hw, y0 + lh - s * 0.24, z0 - s * 0.22, s * 0.22);
        }
        p.round(hw * 2.24, s * 0.09, s * 0.14, 0, y0 + lh, z0 - s * 0.08, m.goldLeaf, this.root, s * 0.02);
      } else {
        p.rod([0, y0, z0], [0, y0 + lh, z0 - s * 0.12], s * 0.05, m.goldLeaf, this.root, 6);
        this.legendaryLantern(0, y0 + lh - s * 0.16, z0 - s * 0.24, s * 0.24);
      }
      this.equipment.add("Twin illuminated stern imperial lanterns");
    } else if (kind === "swim" && h.hasTransom) {
      const pw = h.transomHalf * 1.72;
      const pd = clamp(d.L * 0.058, 0.55, 2.2);
      const py = Math.max(h.waterBand + 0.12, h.sheerAt(0) * 0.38);
      const pz = h.atY(0, py, 1).z - pd * 0.5 - 0.02;
      p.round(pw, clamp(d.F * 0.1, 0.09, 0.24), pd, 0, py, pz, m.deck, this.root, 0.04);
      p.box(pw + 0.04, 0.05, pd + 0.04, 0, py + 0.02, pz, m.goldLeaf);
      for (const e of [-1, 1]) {
        p.rod([e * pw * 0.38, py, pz + pd * 0.42], [e * pw * 0.38, y0, z0], 0.03, m.chrome, this.root, 5);
      }
      this.equipment.add("Inlaid teak transom swim platform");
    } else if (kind.startsWith("gallery") && h.hasTransom) {
      // Ornate Baroque / Royal Clipper stern castle gallery protruding cleanly AFT of t = 0
      const grand = kind === "galleryGrand";
      const rows = grand ? 2 : 1;
      const gw = h.transomHalf * 1.88;
      const gd = clamp(d.L * (grand ? 0.036 : 0.022), 0.32, 3.2);
      const rowH = clamp(d.F * (grand ? 0.44 : 0.34), 0.42, 3.4);
      const baseY = y0 - rowH * 0.35;
      const gz = z0 - gd * 0.55;
      for (let rIdx = 0; rIdx < rows; rIdx++) {
        const ry = baseY + rIdx * rowH * 1.05;
        const rw = gw * (1 - rIdx * 0.11);
        // Main balcony floor & gilded cornice
        p.round(rw + gd * 0.4, rowH * 0.18, gd * 1.15, 0, ry, gz, m.goldLeaf, this.root, 0.03);
        p.round(rw + gd * 0.48, rowH * 0.16, gd * 1.22, 0, ry + rowH * 0.96, gz, m.goldLeaf, this.root, 0.03);
        // Sculpted gallery backing wall
        p.box(rw, rowH * 0.84, gd * 0.78, 0, ry + rowH * 0.5, gz + gd * 0.16, m.hull);
        // Row of warm candlelit windows framed by golden pilasters
        const panes = grand ? 6 : 4;
        const pw = (rw * 0.78) / panes;
        for (let k = 0; k < panes; k++) {
          const wx = lerp(-rw * 0.39 + pw * 0.5, rw * 0.39 - pw * 0.5, panes === 1 ? 0.5 : k / (panes - 1));
          p.box(pw * 0.72, rowH * 0.64, gd * 0.14, wx, ry + rowH * 0.52, gz - gd * 0.25, m.windowGlow);
          p.box(pw * 0.16, rowH * 0.82, gd * 0.2, wx - pw * 0.46, ry + rowH * 0.5, gz - gd * 0.25, m.goldLeaf);
        }
        p.box(pw * 0.16, rowH * 0.82, gd * 0.2, rw * 0.39, ry + rowH * 0.5, gz - gd * 0.25, m.goldLeaf);
      }
      // Crown arched taffrail & triple towering brass stern lanterns!
      const topY = baseY + rows * rowH * 1.05;
      const topW = gw * (1 - (rows - 1) * 0.11);
      const lanS = clamp(rowH * 0.38, 0.22, 1.8);
      const count = kind === "gallerySmall" ? 1 : 3;
      for (let k = 0; k < count; k++) {
        const lx = count === 1 ? 0 : (k - 1) * topW * 0.32;
        const boost = count === 3 && k === 1 ? lanS * 0.45 : 0;
        p.rod([lx, topY, gz], [lx, topY + lanS * 0.9 + boost, gz - lanS * 0.25], lanS * 0.1, m.goldLeaf, this.root, 5);
        this.legendaryLantern(lx, topY + lanS * 1.3 + boost, gz - lanS * 0.28, lanS * (k === 1 ? 1.15 : 0.92));
      }
      this.equipment.add(grand ? "Double-deck gilded stern gallery & triple brass lanterns" : "Illuminated gilded stern gallery & lantern");
    } else if (kind === "pool") {
      // Aft beach-club infinity pool seated strictly on the flat aft main deck (checked via deckFit!)
      const aftStart = -d.L * 0.45;
      const aftEnd = this.houseBack - Math.max(0.8, d.L * 0.025);
      const availL = aftEnd - aftStart;
      if (availL > 2.2) {
        const zc = lerp(aftStart, aftEnd, 0.45);
        const pl = clamp(availL * 0.56, 1.8, d.L * 0.16);
        const roomW = this.maxWidth(zc - pl * 0.5, zc + pl * 0.5, 0.6, 0.35);
        const pw = clamp(roomW * 0.62, 1.4, d.B * 0.48);
        const dk = this.deckFit(0, zc, pw + 0.4, pl + 0.4, 0.5, 0.2);
        if (dk !== null && this.rectFree(0, zc, pw + 0.6, pl + 0.6, 0.2)) {
          const rimH = clamp(d.F * 0.11, 0.16, 0.72);
          // Raised gold-and-ivory infinity coping basin
          p.round(pw + rimH * 1.3, rimH, pl + rimH * 1.3, 0, dk + rimH * 0.5, zc, m.body, this.root, rimH * 0.18);
          p.box(pw + rimH * 1.45, rimH * 0.16, pl + rimH * 1.45, 0, dk + rimH * 0.2, zc, m.accentGlow);
          p.box(pw + rimH * 1.42, rimH * 0.18, pl + rimH * 1.42, 0, dk + rimH * 0.94, zc, m.goldLeaf);
          // Gleaming luminous turquoise pool water plane
          p.box(pw, rimH * 0.14, pl, 0, dk + rimH * 0.98, zc, m.pool);
          this.reserve(0, zc, pw + rimH * 1.6, pl + rimH * 1.6, "pool");
          this.equipment.add("Illuminated aft beach-club infinity pool");
        }
      }
      // Subtle stepped stern terrace if transom exists
      if (h.hasTransom) {
        const pw = h.transomHalf * 1.62;
        const pd = clamp(d.L * 0.032, 0.7, 5.5);
        const py = Math.max(h.waterBand + 0.18, h.sheerAt(0) * 0.32);
        const pz = h.atY(0, py, 1).z - pd * 0.5 - 0.02;
        p.round(pw, clamp(d.F * 0.09, 0.16, 0.8), pd, 0, py, pz, m.deck, this.root, 0.06);
        p.box(pw, clamp(d.F * 0.03, 0.05, 0.22), pd + 0.06, 0, py + 0.02, pz, m.accentGlow);
      }
    }
  },

  /** Alternating heraldic round Viking shields locked STRICTLY outside the outer gunwale rail. */
  legendaryShieldWall() {
    const d = this.dna, p = this.p, m = this.m, h = this.hull;
    const count = d.tier === 0 ? 7 : 12;
    const rad = clamp((d.L * 0.56) / (count * 2.15), 0.15, 0.95);
    const thick = rad * 0.14;
    const shieldA = { material: m.matPaint, color: d.palette.accent };
    const shieldB = { material: m.matPaint, color: d.palette.body };
    for (const side of [-1, 1]) {
      for (let i = 0; i < count; i++) {
        const t = lerp(0.18, 0.82, i / (count - 1));
        const P = h.point(t, 1, side);
        const n = h.nrm(t, 1, side, -1);
        const ox = Math.hypot(n.x, n.z) > 1e-4 ? n.x / Math.hypot(n.x, n.z) : side;
        const oz = Math.hypot(n.x, n.z) > 1e-4 ? n.z / Math.hypot(n.x, n.z) : 0;
        const pos = V(P.x + ox * (h.guard + thick * 1.15), P.y + h.capH + rad * 0.18, P.z + oz * (h.guard + thick * 1.15));
        const g = new THREE.Group();
        g.position.copy(pos);
        g.rotation.y = Math.atan2(ox, oz) - Math.PI * 0.5;
        this.root.add(g);
        p.cylinder(rad, rad, thick, 0, 0, 0, i % 2 === 0 ? shieldA : shieldB, g, [0, 0, Math.PI / 2], 10);
        p.torus(rad * 0.96, thick * 0.42, 0, 0, 0, m.goldLeaf, g, [0, Math.PI / 2, 0], TAU, 5, 10);
        p.sphere(thick * 1.1, rad * 0.25, rad * 0.25, thick * 0.45, 0, 0, m.goldLeaf, g);
      }
    }
    this.equipment.add("Alternating heraldic shield-wall along both gunwales");
  },

  /** Bespoke multi-mast sail rigs across clippers, galleons, junks, ketches, drakkars, DynaRig & solar wing-ships. */
  legendarySails() {
    const d = this.dna, p = this.p, m = this.m, h = this.hull;
    const rig = d.arch.sailRig;
    if (!rig) return;
    const G = this.rigGroup || (this.rigGroup = this.liveGroup("Heraldic sail rig"));
    const belly = V(d.B * 0.12, 0, d.L * 0.025);
    const windYaw = 0.22; // Graceful slight 3/4 wind angle so sails show breathtaking volume from hero angle!

    const bBack = this.bridgeZ - this.D * 0.62;
    const bFront = this.bridgeZ + this.D * 0.62;
    const clearBridgeZ = (z) => {
      if (d.tier === 0 || z < bBack || z > bFront) return z;
      const pushFwd = bFront + Math.max(0.5, d.L * 0.025);
      const pushAft = bBack - Math.max(0.5, d.L * 0.025);
      const cand = Math.abs(z - pushFwd) <= Math.abs(z - pushAft) ? pushFwd : pushAft;
      return clamp(cand, -d.L * 0.39, d.L * 0.36);
    };
    const safeDeckY = (z) => {
      if (z >= this.bridgeZ - this.D * 0.55 && z <= this.bridgeZ + this.D * 0.55) {
        return this.bridgeFloor + this.H + 0.14 * this.unit;
      }
      if (z >= this.houseBack - 0.3 && z <= this.houseFront + 0.3 && d.tiers > 0) {
        return h.mainDeckY + d.tiers * d.tierH;
      }
      return h.deckHeight(z);
    };

    const addSquareMast = (zRaw, mastH, maxYardW, tiers, rBase, isDyna = false) => {
      const z = clearBridgeZ(zRaw);
      const yBase = safeDeckY(z);
      const rakeZ = -mastH * 0.04;
      const top = V(0, yBase + mastH, z + rakeZ);
      p.rod([0, yBase, z], top, rBase, isDyna ? m.dark : m.wood, G, 8);
      p.cylinder(rBase * 1.6, rBase * 1.9, rBase * 2.2, 0, yBase + rBase, z, m.goldLeaf, G, null, 8);
      // Gilded masthead orb & flowing pennant
      p.sphere(rBase * 1.4, rBase * 1.4, rBase * 1.4, top.x, top.y, top.z, m.goldLeaf, G);
      p.box(rBase * 0.2, mastH * 0.055, mastH * 0.18, 0, top.y - mastH * 0.04, top.z - mastH * 0.1, m.accent, G);

      // Side shrouds anchored to cap rails (staying strictly ABOVE sheer!)
      if (!isDyna) {
        const t = clamp(z / d.L + 0.5, 0.08, 0.92);
        const topShroudY = yBase + mastH * 0.72;
        for (const s of [-1, 1]) {
          for (const dt of [-0.025, 0.015]) {
            const anchor = h.railPoint(clamp(t + dt, 0.06, 0.94), s, h.th * 0.4, 0.02);
            p.rod(anchor, [0, topShroudY, z + rakeZ * 0.72], Math.max(0.014, rBase * 0.14), m.rope, G, 4);
          }
        }
        // Ornate crow's nest ring
        p.torus(rBase * 3.2, rBase * 0.42, 0, yBase + mastH * 0.62, z + rakeZ * 0.62, m.goldLeaf, G, [Math.PI / 2, 0, 0], TAU, 5, 10);
      }

      const cosY = Math.cos(windYaw), sinY = Math.sin(windYaw);
      const yardPt = (halfW, yy, zz) => V(halfW * cosY, yy, zz + halfW * sinY);
      const bDir = V(-sinY * d.B * 0.14, 0, cosY * d.B * 0.18);

      for (let k = 0; k < tiers; k++) {
        const f0 = lerp(0.18, 0.88, k / tiers);
        const f1 = lerp(0.18, 0.88, (k + 1) / tiers) - (isDyna ? 0.008 : 0.042);
        const yLo = yBase + mastH * f0;
        const yHi = yBase + mastH * f1;
        const zLo = z + rakeZ * f0;
        const zHi = z + rakeZ * f1;
        const wLo = maxYardW * lerp(1.0, 0.48, k / Math.max(1, tiers - 0.3));
        const wHi = maxYardW * lerp(0.88, 0.36, k / Math.max(1, tiers - 0.3));
        const yMat = isDyna ? m.goldLeaf : m.wood;
        p.rod(yardPt(-wHi * 0.56, yHi, zHi), yardPt(wHi * 0.56, yHi, zHi), rBase * (isDyna ? 0.42 : 0.46), yMat, G, 6);
        if (k === 0 || isDyna) {
          p.rod(yardPt(-wLo * 0.54, yLo, zLo), yardPt(wLo * 0.54, yLo, zLo), rBase * 0.34, yMat, G, 6);
        }
        // Gold yardarm tips
        for (const e of [-1, 1]) {
          const tipP = yardPt(e * wHi * 0.56, yHi, zHi);
          p.sphere(rBase * 0.52, rBase * 0.52, rBase * 0.52, tipP.x, tipP.y, tipP.z, m.goldLeaf, G);
        }
        this.curvedSail(
          yardPt(-wLo * 0.5, yLo, zLo),
          yardPt(wLo * 0.5, yLo, zLo),
          yardPt(-wHi * 0.5, yHi, zHi),
          yardPt(wHi * 0.5, yHi, zHi),
          bDir.clone().multiplyScalar(isDyna ? 1.15 : lerp(1.1, 0.65, k / tiers)),
          6,
          4,
          G,
        );
      }
      return top;
    };

    const addJibs = (foreTop) => {
      if (!this.bowspritTip || !foreTop) return;
      const bow = h.point(1, 1, 1);
      const jB = V(d.B * 0.12, 0, 0);
      p.rod(foreTop, this.bowspritTip, Math.max(0.015, d.B * 0.004), m.rope, G, 4);
      this.triSail(
        this.bowspritTip.clone().lerp(bow, 0.08),
        this.bowspritMid.clone().add(V(0, d.F * 0.25, -d.L * 0.04)),
        foreTop.clone().lerp(V(0, h.mainDeckY, foreTop.z), 0.14),
        jB,
        4,
        G,
      );
      this.triSail(
        this.bowspritMid.clone(),
        bow.clone().add(V(0, d.F * 0.22, -d.L * 0.04)),
        foreTop.clone().lerp(V(0, h.mainDeckY, foreTop.z), 0.34),
        jB.clone().multiplyScalar(0.85),
        4,
        G,
      );
    };

    if (rig === "clipper3" || rig === "armada3") {
      const mFore = d.L * 0.25, mMain = d.L * 0.03, mMiz = clamp(this.houseBack - d.L * 0.055, -d.L * 0.38, -d.L * 0.14);
      const H0 = d.L * (rig === "armada3" ? 0.56 : 0.62);
