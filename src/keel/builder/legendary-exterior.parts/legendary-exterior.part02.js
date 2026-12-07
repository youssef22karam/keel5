      const rB = clamp(d.B * 0.025, 0.12, 0.65);
      const tFore = addSquareMast(mFore, H0 * 0.88, d.B * 1.48, 3, rB * 0.92);
      const tMain = addSquareMast(mMain, H0, d.B * 1.65, 3, rB);
      const tMiz = addSquareMast(mMiz, H0 * 0.72, d.B * 1.15, 2, rB * 0.78);
      p.rod(tFore, tMain, rB * 0.16, m.rope, G, 4);
      p.rod(tMain, tMiz, rB * 0.16, m.rope, G, 4);
      addJibs(tFore);
      this.equipment.add("Three-masted royal square-rig with gold-leaf heraldic sails");
    } else if (rig === "brigantine") {
      const mFore = d.L * 0.22, mMain = -d.L * 0.02;
      const H0 = d.L * 0.58;
      const rB = clamp(d.B * 0.026, 0.12, 0.52);
      const tFore = addSquareMast(mFore, H0 * 0.9, d.B * 1.48, 3, rB * 0.94);
      const tMain = addSquareMast(mMain, H0, d.B * 1.56, 2, rB);
      p.rod(tFore, tMain, rB * 0.16, m.rope, G, 4);
      addJibs(tFore);
      this.equipment.add("Twin-masted royal brigantine rig with gilded sails");
    } else if (rig === "drakkar") {
      const mMain = d.L * 0.07;
      const H0 = d.L * 0.54;
      const rB = clamp(d.B * 0.032, 0.12, 0.46);
      const top = addSquareMast(mMain, H0, d.B * 1.72, 1, rB);
      p.rod(top, h.point(0.98, 1, 1), rB * 0.16, m.rope, G, 4);
      p.rod(top, h.point(0.02, 1, 1), rB * 0.16, m.rope, G, 4);
      this.equipment.add("Colossal single-mast striped sovereign Viking square sail");
    } else if (rig === "dynarig") {
      const zs = [d.L * 0.28, d.L * 0.04, -d.L * 0.2];
      const hs = [0.88, 1.0, 0.82];
      const H0 = d.L * 0.56;
      const rB = clamp(d.B * 0.022, 0.18, 0.72);
      const tops = zs.map((z, i) => addSquareMast(z, H0 * hs[i], d.B * (1.42 + (i === 1 ? 0.22 : 0)), 4, rB, true));
      addJibs(tops[0]);
      this.equipment.add("Three-masted carbon-gold DynaRig curved airfoil sails");
    } else if (rig === "ketch") {
      const rB = clamp(d.B * 0.025, 0.06, 0.28);
      const addGaff = (z, mh, footLen) => {
        const yb = safeDeckY(z);
        const top = V(0, yb + mh, z - mh * 0.05);
        p.rod([0, yb, z], top, rB, m.wood, G, 8);
        p.sphere(rB * 1.4, rB * 1.4, rB * 1.4, top.x, top.y, top.z, m.goldLeaf, G);
        const tack = V(0, yb + mh * 0.15, z);
        const clew = V(footLen * 0.22, yb + mh * 0.18, z - footLen);
        p.rod(tack, clew, rB * 0.55, m.goldLeaf, G, 6);
        this.triSail(tack, clew, top.clone().add(V(0, -mh * 0.04, 0)), V(footLen * 0.16, 0, 0), 5, G);
        return top;
      };
      const tF = addGaff(d.L * 0.18, d.L * 0.68, d.L * 0.34);
      addGaff(-d.L * 0.28, d.L * 0.44, d.L * 0.2);
      addJibs(tF);
      this.equipment.add("Twin-masted corsair ketch rig with billowing gold-bordered sails");
    } else if (rig === "junk") {
      // Iconic horizontal bamboo/gold battened imperial junk lug-sails!
      const zs = (d.tier >= 2 ? [d.L * 0.25, d.L * 0.02] : [d.L * 0.22, -d.L * 0.02]).map(clearBridgeZ);
      const rB = clamp(d.B * 0.028, 0.065, 0.42);
      zs.forEach((z, idx) => {
        const yb = safeDeckY(z);
        const mh = d.L * (idx === 0 ? 0.56 : 0.64);
        const top = V(0, yb + mh, z + (idx === 0 ? mh * 0.08 : 0));
        p.rod([0, yb, z], top, rB, m.accent, G, 8);
        p.sphere(rB * 1.5, rB * 1.5, rB * 1.5, top.x, top.y, top.z, m.goldLeaf, G);
        const sw = d.L * (idx === 0 ? 0.26 : 0.31);
        const tack = V(sw * 0.14, yb + mh * 0.16, z + sw * 0.32);
        const clew = V(-sw * 0.18, yb + mh * 0.24, z - sw * 0.68);
        const head = V(sw * 0.1, yb + mh * 0.88, z + sw * 0.22);
        const peak = V(-sw * 0.24, yb + mh * 1.04, z - sw * 0.52);
        this.curvedSail(tack, clew, head, peak, belly.clone().multiplyScalar(0.75), 6, 5, G);
        // 6 gleaming horizontal battens across the junk sail
        for (let b = 0; b <= 5; b++) {
          const f = b / 5;
          const b0 = tack.clone().lerp(head, f);
          const b1 = clew.clone().lerp(peak, f);
          const mid = b0.clone().lerp(b1, 0.5).addScaledVector(belly, 0.75 * Math.sin(Math.PI * (0.28 + 0.72 * Math.sin(Math.PI * f))));
          p.pipe([b0, mid, b1], rB * 0.26, m.goldLeaf, G, false, 6, 4);
        }
      });
      this.equipment.add("Twin battened imperial junk lug-sails with gilded spars");
    } else if (rig === "solarWing") {
      // Four colossal aerodynamic rigid photovoltaic solar wing-sails!
      const zs = [d.L * 0.31, d.L * 0.11, -d.L * 0.11, -d.L * 0.31].map(clearBridgeZ);
      const H0 = d.L * 0.34;
      const wBase = d.B * 0.38;
      zs.forEach((z, idx) => {
        const yb = safeDeckY(z);
        const wh = H0 * (idx === 1 || idx === 2 ? 1.08 : 0.88);
        const sideAng = 0.28;
        const dx = Math.sin(sideAng) * wBase;
        const dz = Math.cos(sideAng) * wBase;
        const p00 = V(-dx * 0.5, yb + wh * 0.04, z + dz * 0.5);
        const p10 = V(dx * 0.5, yb + wh * 0.04, z - dz * 0.5);
        const p01 = V(-dx * 0.22, yb + wh, z + dz * 0.16);
        const p11 = V(dx * 0.28, yb + wh * 0.92, z - dz * 0.32);
        const camber = V(Math.cos(sideAng) * wBase * 0.28, 0, Math.sin(sideAng) * wBase * 0.28);
        this.curvedSail(p00, p10, p01, p11, camber, 6, 6, G);
        // Sculpted golden leading edge, glowing trailing edge & pedestal
        p.cylinder(wBase * 0.08, wBase * 0.14, wh * 0.1, 0, yb + wh * 0.04, z, m.goldLeaf, G, null, 8);
        p.rod(p00, p01, wBase * 0.045, m.goldLeaf, G, 6);
        p.rod(p10, p11, wBase * 0.028, m.accentGlow, G, 5);
        for (const f of [0.25, 0.5, 0.75, 1.0]) {
          p.rod(p00.clone().lerp(p01, f), p10.clone().lerp(p11, f), wBase * 0.02, m.goldLeaf, G, 4);
        }
      });
      this.equipment.add("Four rigid photovoltaic gold-grid solar wing-sails");
    }
  },

  /** Grand streamlined multi-funnel stack with house band & twin gleaming 24K gold crown rings. */
  legendaryFunnel(x, y, z, R, fh) {
    const p = this.p, m = this.m;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.x = -0.18;
    this.root.add(g);
    // Streamlined oval casing (scaled 12-sided cylinder = silky & light!)
    const body = p.cylinder(R * 0.82, R * 1.06, fh, 0, fh * 0.5, 0, m.body, g, null, 12);
    body.scale.set(0.76, 1, 1.38);
    const band = p.cylinder(R * 0.9, R * 0.96, fh * 0.26, 0, fh * 0.62, 0, m.accent, g, null, 12);
    band.scale.set(0.78, 1, 1.4);
    for (const fy of [0.47, 0.77, 0.9]) {
      const ring = p.cylinder(R * lerp(1.02, 0.86, fy), R * lerp(1.04, 0.88, fy), fh * 0.045, 0, fh * fy, 0, m.goldLeaf, g, null, 12);
      ring.scale.set(0.8, 1, 1.43);
    }
    const cap = p.cylinder(R * 0.8, R * 0.86, fh * 0.14, 0, fh * 0.98, 0, m.dark, g, null, 12);
    cap.scale.set(0.77, 1, 1.39);
  },

  /** Upturned winged Kyoto/Imperial pagoda roof eaves around any rectangular house tier. */
  pagodaEaves(parent, y, w, len, su) {
    const p = this.p, m = this.m;
    const ov = clamp(su * 0.65, 0.25, 2.2);
    p.slab(p.footprint(w + ov * 1.9, len + ov * 1.9, 0.03), y, 0.09 * su, m.accent, parent, 0.02 * su);
    p.slab(p.footprint(w + ov * 2.05, len + ov * 2.05, 0.03), y + 0.08 * su, 0.04 * su, m.goldLeaf, parent, 0);
    // Four upturned golden corner roof horns
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const a = [sx * (w * 0.5 + ov * 0.45), y + 0.06 * su, sz * (len * 0.5 + ov * 0.45)];
        const b = [sx * (w * 0.5 + ov * 1.35), y + 0.42 * su, sz * (len * 0.5 + ov * 1.35)];
        p.rod(a, b, 0.055 * su, m.goldLeaf, parent, 5);
        p.sphere(0.075 * su, 0.075 * su, 0.075 * su, b[0], b[1], b[2], m.goldLeaf, parent);
      }
    }
  },

  /** Refined Legendary superstructure with gilded cornices, glowing cove bands, bridge wings, pagoda eaves & multi-funnels. */
  legendarySuperstructure() {
    const d = this.dna, h = this.hull, p = this.p, m = this.m, su = this.su();
    const n = d.tiers;
    let y = h.mainDeckY;
    let topTier = null;

    for (let i = 0; i < n; i++) {
      const frac = i / Math.max(1, n);
      const front = this.houseFront - i * d.tierStep * 0.48;
      const len = Math.max(this.D * 1.18, this.houseL * (1 - 0.16 * i));
      const ht = d.tierH;
      const zc = front - len * 0.5;
      let w = this.houseW * (1 - 0.085 * i);
      if (i === 0) {
        const room = this.sideRoom(zc - len * 0.5, zc + len * 0.5, y + 0.08, h.sheerMax);
        if (room > 0.6) w = Math.min(w, Math.max(this.W * 0.85, 2 * (room - 0.18 * su)));
      }
      const g = new THREE.Group();
      g.position.set(0, y, zc);
      this.root.add(g);

      // Swept sculpted tier body with generous chamfered corners
      p.slab(p.footprint(w, len, 0.08), 0, ht - 0.05 * su, m.body, g, 0.025 * su);
      // Overhanging promenade deck slab
      const over = d.arch.pagoda ? 0.35 * su : 0.42 * su;
      p.slab(p.footprint(w + over, len + over, 0.08), ht - 0.07 * su, 0.07 * su, m.deck, g, 0.01 * su);
      // Twin gleaming gold-leaf crown & base moulding bands
      p.slab(p.footprint(w + over + 0.06 * su, len + over + 0.06 * su, 0.08), ht - 0.09 * su, 0.065 * su, m.goldLeaf, g, 0);
      p.slab(p.footprint(w + 0.08 * su, len + 0.08 * su, 0.08), 0.02 * su, 0.09 * su, i % 2 === 0 ? m.accent : m.goldLeaf, g, 0);

      // Subtle architectural under-deck cove light strip (glows gorgeously at golden hour/twilight/night!)
      if (d.arch.coveGlow || d.tier >= 3) {
        p.slab(p.footprint(w + over * 0.72, len + over * 0.72, 0.08), ht - 0.13 * su, 0.04 * su, m.accentGlow, g, 0);
      }

      // Upturned pagoda eaves for Japanese / Dragon imperial ships
      if (d.arch.pagoda) this.pagodaEaves(g, ht - 0.05 * su, w, len, su);

      // Illuminated panoramic glass strip or grand arched promenade windows with gold mullions
      const wy = ht * 0.56, wh = Math.min(0.88 * su, ht * 0.42), off = 0.04 * su;
      const glassMat = d.tier >= 2 ? m.windowGlow : m.pane;
      for (const s of [-1, 1]) {
        if (d.windowShape === "strip") {
          p.box(0.03 * su, wh, len * 0.8, s * (w * 0.5 + off), wy, 0, glassMat, g);
          p.box(0.035 * su, 0.04 * su, len * 0.82, s * (w * 0.5 + off * 1.1), wy + wh * 0.52, 0, m.goldLeaf, g);
          p.box(0.035 * su, 0.04 * su, len * 0.82, s * (w * 0.5 + off * 1.1), wy - wh * 0.52, 0, m.goldLeaf, g);
          const muls = Math.max(3, Math.min(10, Math.floor(len / (2.8 * su))));
          for (let k = 0; k <= muls; k++) {
            p.box(0.042 * su, wh + 0.06 * su, 0.06 * su, s * (w * 0.5 + off * 1.15), wy, lerp(-len * 0.4, len * 0.4, k / muls), m.goldLeaf, g);
          }
        } else {
          const nS = Math.max(3, Math.min(14, Math.floor((len * 0.82) / (1.8 * su))));
          const ww = Math.min(1.0 * su, ((len * 0.82) / nS) * 0.62);
          for (let k = 0; k < nS; k++) {
            const wz = lerp(-len * 0.39, len * 0.39, k / (nS - 1));
            p.box(0.032 * su, wh, ww, s * (w * 0.5 + off), wy, wz, glassMat, g);
            p.box(0.038 * su, wh * 0.12, ww * 1.12, s * (w * 0.5 + off * 1.1), wy + wh * 0.54, wz, m.goldLeaf, g);
          }
        }
      }
      // Forward curved panorama band
      if (!(i === 0 && h.focsle && d.forward)) {
        p.box(w * 0.72, wh, 0.032 * su, 0, wy, len * 0.5 + off, glassMat, g);
        p.box(w * 0.74, 0.042 * su, 0.038 * su, 0, wy + wh * 0.52, len * 0.5 + off * 1.1, m.goldLeaf, g);
      }

      // Gilded balustrade promenade railings
      const hw = w * 0.5 + over * 0.44, hl = len * 0.5 + over * 0.44;
      const rh = Math.max(0.88, su * 0.82);
      const isTop = i === n - 1;
      const zb = isTop ? len * 0.5 - this.D * 1.05 : hl;
      if (isTop && w - this.W < 2.2 * su) {
        if (zb > -hl + 0.6 * su) {
          this.railing([[-hw, ht, zb], [-hw, ht, -hl], [hw, ht, -hl], [hw, ht, zb]], rh, g, 0.02 * su, m.goldLeaf);
        }
      } else {
        this.railing([[-hw, ht, hl], [-hw, ht, -hl], [hw, ht, -hl], [hw, ht, hl], [-hw, ht, hl]], rh, g, 0.02 * su, m.goldLeaf);
      }
      if (isTop) topTier = { y: y + ht, back: zc - len * 0.5, front: zc + len * 0.5, z0: zc + zb, w, len, zc };
      y += ht;
      void frac;
    }

    this.tierTop = topTier;
    this.bridgeFloor = y;
    const cabin = new THREE.Group();
    cabin.name = "Sovereign walk-in wheelhouse";
    cabin.position.set(0, y, this.bridgeZ);
    this.root.add(cabin);
    this.bridge = cabin;
    this.cabin(cabin);

    // Extra gilded roof eave or pagoda crown on wheelhouse roof
    if (d.arch.pagoda && this.roof) {
      this.pagodaEaves(this.roof, this.H + 0.08 * this.unit, this.W * 1.04, this.D * 1.04, this.unit);
    }

    // Cantilevered sculpted bridge wings for liners, superyachts & apex flagships
    if (d.arch.bridgeWings && d.tier >= 2) {
      const wingSpan = Math.min(d.B * 0.56, this.W * 0.5 + clamp(d.B * 0.14, 1.5, 11));
      const wingW = wingSpan - this.W * 0.46;
      if (wingW > 0.6) {
        const wy = y + this.H * 0.14;
        const wz = this.bridgeZ + this.D * 0.16;
        for (const s of [-1, 1]) {
          const wx = s * (this.W * 0.46 + wingW * 0.5);
          p.round(wingW, this.H * 0.24, this.D * 0.34, wx, wy, wz, m.body, this.root, 0.08 * su);
          p.box(wingW * 1.02, this.H * 0.06, this.D * 0.36, wx, wy + this.H * 0.12, wz, m.goldLeaf);
          p.box(wingW * 0.96, this.H * 0.04, this.D * 0.32, wx, wy - this.H * 0.12, wz, m.accentGlow);
          // Wingtip nav beacon
          p.sphere(0.14 * su, 0.14 * su, 0.14 * su, s * wingSpan, wy + this.H * 0.24, wz, s === 1 ? m.green : m.port);
        }
        this.equipment.add("Cantilevered sculpted bridge navigation wings");
      }
    }

    if (d.cabinStyle !== "console") {
      if (d.arch.hardtop) this.hardtop();
      if (d.arch.fly) this.flybridge();
    }

    // Edwardian tall fluted brass funnel for Tier 1 steam launch
    if (d.arch.brassFunnel) {
      const fz = this.bridgeZ - this.D * 0.72;
      const dk = this.deckFit(0, fz, 0.8, 0.8, 2, 0.1);
      if (dk !== null) {
        const R = clamp(d.B * 0.085, 0.18, 0.42);
        const fh = R * 6.4;
        p.cylinder(R * 0.92, R, fh, 0, dk + fh * 0.5, fz, m.goldLeaf, this.root, [-0.08, 0, 0], 12);
        p.torus(R * 1.04, R * 0.12, 0, dk + fh * 0.88, fz - fh * 0.03, m.goldLeaf, this.root, [Math.PI / 2 - 0.08, 0, 0], TAU, 6, 12);
        p.cylinder(R * 0.96, R * 0.96, fh * 0.1, 0, dk + fh * 0.98, fz - fh * 0.04, m.dark, this.root, [-0.08, 0, 0], 12);
        this.reserve(0, fz, R * 2.4, R * 2.4, "funnel");
        this.hasFunnel = true;
        this.equipment.add("Tall fluted solid-brass Edwardian steam funnel");
      }
    }

    // Grand multi-funnel raked crown stacks for liners, superyachts & mega-liners
    const fCount = d.arch.funnels || 0;
    if (fCount > 0 && topTier) {
      const room = topTier.z0 - topTier.back;
      if (room > 1.8 * su) {
        const R = clamp(Math.min(topTier.w * 0.18, (room / (fCount + 0.7)) * 0.36), 0.55 * su, 3.8 * su);
        const fh = R * (fCount >= 3 ? 2.9 : 2.55);
        for (let k = 0; k < fCount; k++) {
          const frac = fCount === 1 ? 0.5 : lerp(0.18, 0.84, k / (fCount - 1));
          const fz = lerp(topTier.back + R * 1.1, topTier.z0 - R * 1.1, frac);
          this.legendaryFunnel(0, topTier.y, fz, R, fh);
        }
        this.hasFunnel = true;
        this.equipment.add(fCount === 1 ? "Streamlined gilded crown funnel" : `${fCount} grand raked sovereign funnels with 24K crown bands`);
      }
    }

    // Refined gilded spire mast on wheelhouse roof (only compact for full tall ships so it doesn't clash with sails)
    if (!d.arch.sailRig) {
      this.mast();
    } else if (this.roof) {
      const u = this.unit;
      const my = (this.roofMount?.y ?? this.H + 0.12 * u) + 0.02 * u;
      p.cylinder(0.03 * u, 0.06 * u, 1.35 * u, 0, my + 0.68 * u, 0, m.goldLeaf, this.roof, null, 8);
      p.sphere(0.09 * u, 0.09 * u, 0.09 * u, 0, my + 1.38 * u, 0, m.accentGlow, this.roof);
    }

    this.equipment.add(d.hullLabel.charAt(0) + d.hullLabel.slice(1).toLowerCase());
    this.equipment.add("Bespoke " + d.finish + " sovereign walk-in wheelhouse");
    this.equipment.add("Livery / " + d.legendPatternInfo.name + " with metallic leaf map");
  },

  /** Sweeping aero arches, catenary ribs, crystal skylight domes, Art Deco fins & illuminated bow helideck. */
  legendaryApexFeatures() {
    const d = this.dna, p = this.p, m = this.m, h = this.hull, su = this.su();
    const arch = d.arch;

    // Sweeping radar / flying-wing arch over bridge roof
    if (arch.archWing && this.roof) {
      const W = this.W, H = this.H, u = this.unit;
      const ay = H + 0.08 * u;
      const az = -this.D * 0.28;
      const pts = [
        [-W * 0.56, ay - 0.1 * u, az - 0.25 * u],
        [-W * 0.44, ay + 1.35 * u, az - 0.75 * u],
        [0, ay + 1.85 * u, az - 0.95 * u],
        [W * 0.44, ay + 1.35 * u, az - 0.75 * u],
        [W * 0.56, ay - 0.1 * u, az - 0.25 * u],
      ];
      p.pipe(pts, 0.14 * u, m.body, this.roof, false, 16, 6);
      p.pipe(pts.map((q) => [q[0], q[1] + 0.13 * u, q[2]]), 0.045 * u, m.goldLeaf, this.roof, false, 16, 4);
      this.equipment.add("Swept aerodynamic flying-wing arch");
    }

    // Soaring gilded catenary ribs arching over grand decks (Eclipse, Aetherion, Valhalla, Leviathan)
    if (arch.archRibs && this.tierTop) {
      const count = arch.archRibs;
      const peakY = this.bridgeFloor + this.H + clamp(d.L * 0.052, 2.5, 16);
      const ribR = clamp(d.L * 0.0048, 0.16, 1.35);
      for (let i = 0; i < count; i++) {
        const z = lerp(this.houseBack + this.houseL * 0.12, this.houseFront - this.houseL * 0.2, count === 1 ? 0.5 : i / (count - 1));
        const t = clamp(z / d.L + 0.5, 0.12, 0.88);
        const railPt = h.railPoint(t, 1, h.th * 0.45, 0);
        const spanW = d.multi ? d.B * 0.4 : Math.max(this.houseW * 0.52, railPt.x);
        const baseY = d.multi ? h.mainDeckY + 0.1 : railPt.y;
        const sweep = (i - (count - 1) * 0.5) * -ribR * 1.4;
        const safeBaseY = baseY + ribR * 0.55;
        const pts = [
          [-spanW, safeBaseY, z],
          [-spanW * 0.84, lerp(safeBaseY, peakY, 0.66), z + sweep * 0.5],
          [0, peakY, z + sweep],
          [spanW * 0.84, lerp(safeBaseY, peakY, 0.66), z + sweep * 0.5],
          [spanW, safeBaseY, z],
        ];
        p.pipe(pts, ribR, m.goldLeaf, this.root, false, 18, 6);
        p.pipe(
          pts.map((q, idx) => [q[0], idx === 0 || idx === 4 ? safeBaseY + ribR * 0.15 : q[1] - ribR * 0.82, q[2]]),
          ribR * 0.34,
          m.accentGlow,
          this.root,
          false,
          16,
          4,
        );
      }
      this.equipment.add(`${count} soaring gilded catenary wing-arch ribs`);
    }

    // Faceted jewel observation glass dome atop deckhouse
    if (arch.dome && this.tierTop) {
      const T = this.tierTop;
      const dz = lerp(T.back, T.z0, 0.28);
      const dr = clamp(Math.min(T.w * 0.24, (T.z0 - T.back) * 0.24), 1.0, 9.5);
      if (T.z0 - T.back > dr * 2.2) {
        p.cylinder(dr * 1.08, dr * 1.14, dr * 0.18, 0, T.y + dr * 0.09, dz, m.goldLeaf, this.root, null, 12);
        p.sphere(dr, dr * 0.62, dr, 0, T.y + dr * 0.15, dz, m.windowGlow);
        for (let k = 0; k < 4; k++) {
          p.torus(dr * 1.01, dr * 0.032, 0, T.y + dr * 0.15, dz, m.goldLeaf, this.root, [0, (k * Math.PI) / 4, 0], Math.PI, 4, 12);
        }
        p.torus(dr * 1.09, dr * 0.04, 0, T.y + dr * 0.16, dz, m.accentGlow, this.root, [Math.PI / 2, 0, 0], TAU, 4, 12);
        this.equipment.add("Crystalline geodesic sky-observatory dome");
      }
    }

    // Twin sculpted Art Deco swept dorsal fins seated along the stern gunwale cap
    if (arch.decoFins) {
      const fh = clamp(d.F * 0.56, 0.34, 4.2);
      const depth = clamp(h.th * 0.55, 0.04, 0.45);
      for (const side of [-1, 1]) {
        const a = h.railPoint(0.06, side, h.th * 0.45, 0.01);
        const b = h.railPoint(0.21, side, h.th * 0.45, 0.01);
        const fl = Math.hypot(b.x - a.x, b.z - a.z);
        const shape = new THREE.Shape([
          new THREE.Vector2(0, 0),
          new THREE.Vector2(fl, 0),
          new THREE.Vector2(fl * 0.2, fh),
          new THREE.Vector2(-fl * 0.08, fh * 0.82),
        ]);
        const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.012 * su, bevelThickness: 0.012 * su, bevelSegments: 1 });
        geo.rotateY(-Math.PI / 2);
        geo.translate(depth * 0.5, 0, 0);
        const yaw = Math.atan2(b.x - a.x, b.z - a.z);
        p.mesh(geo, m.goldLeaf, [a.x, Math.max(a.y, b.y), a.z], [0, yaw, 0]);
      }
      this.equipment.add("Twin swept Art Deco gilded dorsal fins");
    }

    // Classic Riva / Streamliner inlaid chrome foredeck centerline spine & twin transom exhaust rings
    if (d.tier === 1 && ["torpedo", "streamliner"].includes(arch.id)) {
      const zStart = this.houseFront + 0.25;
      const zEnd = d.L * 0.455;
      if (zEnd > zStart + 0.8) {
        const dy = h.mainDeckY + 0.025;
        p.rod([0, dy, zStart], [0, dy, zEnd], 0.028, m.goldLeaf, this.root, 6);
        for (const e of [-1, 1]) {
          p.round(0.08, 0.04, 0.42, e * Math.min(d.B * 0.14, 0.55), dy + 0.01, lerp(zStart, zEnd, 0.45), m.chrome, this.root, 0.015);
        }
      }
      if (h.hasTransom) {
        const ey = Math.max(h.waterBand + 0.08, h.sheerAt(0) * 0.24);
        const ez = h.atY(0, ey, 1).z - 0.03;
        for (const e of [-1, 1]) {
          p.torus(0.09, 0.024, e * h.transomHalf * 0.36, ey, ez, m.chrome, this.root, null, TAU, 5, 10);
        }
      }
    }

    // Twin iconic raked fore & aft signal masts + wireless catenary stay on Grand Ocean Liners & Mega-Liners
    if (["liner", "megaLiner"].includes(arch.id) && d.tier >= 3) {
      const mH = clamp(d.L * 0.15, 12, 46);
      const rM = clamp(d.B * 0.012, 0.14, 0.55);
      const zF = arch.helideck ? this.houseFront - Math.max(1.2, d.L * 0.02) : Math.min(d.L * 0.37, this.houseFront + d.L * 0.06);
      const zA = Math.max(-d.L * 0.38, this.houseBack - d.L * 0.05);
      const yF = arch.helideck ? h.mainDeckY + d.tierH : h.deckHeight(zF);
      const yA = h.deckHeight(zA);
      const topF = V(0, yF + mH, zF - mH * 0.1);
      const topA = V(0, yA + mH * 0.92, zA - mH * 0.1);
      for (const [zM, yM, topM] of [[zF, yF, topF], [zA, yA, topA]]) {
        p.rod([0, yM, zM], topM, rM, m.body, this.root, 8);
        p.rod([0, lerp(yM, topM.y, 0.55), lerp(zM, topM.z, 0.55)], [0, topM.y, topM.z], rM * 0.65, m.goldLeaf, this.root, 6);
        const cy = lerp(yM, topM.y, 0.66), cz = lerp(zM, topM.z, 0.66);
        p.rod([-mH * 0.16, cy, cz], [mH * 0.16, cy, cz], rM * 0.36, m.goldLeaf, this.root, 5);
        p.sphere(rM * 1.4, rM * 1.4, rM * 1.4, topM.x, topM.y, topM.z, m.accentGlow);
      }
      // Subtle twin wireless dress-ship stays arching cleanly above the funnels
      const midTop = topF.clone().lerp(topA, 0.5);
      midTop.y -= mH * 0.07;
      p.pipe([topF, midTop, topA], rM * 0.12, m.goldLeaf, this.root, false, 12, 4);
      this.equipment.add("Twin raked ocean-liner signal masts & golden aerial stay");
    }

    // Illuminated bow helideck with glowing perimeter ring & golden H emblem
    if (arch.helideck && d.tier >= 2) {
      const zc = Math.max(d.L * 0.34, this.houseFront + d.B * 0.24 + 0.8 * su);
      const R = clamp(Math.min(h.measure(zc).half * 1.15, d.B * 0.25), 2.2, 16);
      if (zc + R < d.L * 0.5 + R * 0.3 && zc - R > this.houseFront + 0.35 * su) {
        const hy = Math.max(h.sheerAt(clamp(zc / d.L + 0.5, 0, 1)) + h.capH + 0.45 * su, h.deckHeight(zc) + 0.9 * su);
        const dk = h.deckHeight(zc);
        p.cylinder(R * 0.32, R * 0.42, Math.max(0.2, hy - dk), 0, (hy + dk) * 0.5, zc, m.dark, this.root, null, 10);
        p.cylinder(R, R * 0.94, 0.22 * su, 0, hy, zc, m.dark, this.root, null, 12);
        p.torus(R * 0.98, 0.055 * su, 0, hy + 0.12 * su, zc, m.accentGlow, this.root, [Math.PI / 2, 0, 0], TAU, 5, 16);
        p.torus(R * 0.72, 0.045 * su, 0, hy + 0.13 * su, zc, m.goldLeaf, this.root, [Math.PI / 2, 0, 0], TAU, 4, 16);
        // Golden H marker
        const hl = R * 0.42, hw = R * 0.26, ht = 0.04 * su;
        for (const e of [-1, 1]) p.box(R * 0.07, ht, hl, e * hw, hy + 0.13 * su, zc, m.goldLeaf);
        p.box(hw * 2, ht, R * 0.07, 0, hy + 0.13 * su, zc, m.goldLeaf);
        this.reserve(0, zc, R * 1.6, R * 1.6, "helideck");
        this.equipment.add("Illuminated circular sovereign helideck");
      }
    }
  },

  /** Sculpted aero wing-deck trimaran amas for Tier 3–4 multihulls (with outboard glowing crossbeams). */
  legendaryMultihull() {
    this.multihull();
    const d = this.dna, p = this.p, m = this.m, h = this.hull;
    const y = h.mainDeckY - Math.max(0.28, d.L * 0.0022);
    const beamR = clamp(d.F * 0.085, 0.14, 0.88);
    for (const s of [-1, 1]) {
      for (const zf of [-0.21, 0.17]) {
        const zIn = d.L * (zf + (zf > 0 ? 0.06 : -0.05));
        const zOut = d.L * zf;
        const xIn = s * (Math.abs(h.atY(clamp(zIn / d.L + 0.5, 0.08, 0.92), h.sheerAt(0.5), 1).x) + h.guard + beamR * 0.8);
        const xOut = s * d.B * 0.395;
        const xMid = lerp(xIn, xOut, 0.5);
        const zMid = lerp(zIn, zOut, 0.5);
        p.pipe(
          [
            [xIn, y - d.F * 0.06, zIn],
            [xMid, y + d.F * 0.14, zMid],
            [xOut, y - d.F * 0.02, zOut],
          ],
          beamR,
          m.goldLeaf,
          this.root,
          false,
          10,
          6,
        );
        p.pipe(
          [
            [xIn, y - d.F * 0.14, zIn],
            [xMid, y + d.F * 0.04, zMid],
            [xOut, y - d.F * 0.1, zOut],
          ],
          beamR * 0.36,
          m.accentGlow,
          this.root,
          false,
          10,
          4,
        );
      }
    }
  },

  /** Tier 0 Mythic open craft: Gondola, Swan Skiff, Nordic Drakkar, Kyoto Sampan, Solaris Barque, Pearl Outrigger. */
  legendarySkiff() {
    const d = this.dna, p = this.p, m = this.m, h = this.hull;
    const sole = h.mainDeckY;
    const T = (z, y = sole + 0.2) => h.stationAt(z, y);
    const half = (z, y) => h.innerHalf(T(z, y), y);
    const fit = (z, y, l) =>
      2 * Math.max(0, Math.min(half(z, y), half(z - l * 0.5, y), half(z + l * 0.5, y), half(z, y - 0.03)) - 0.008);

    this.rigGroup = this.liveGroup("Heraldic sail rig");

    // Steam-bent gilded hardwood ribs
    const nf = 8;
    for (let i = 0; i < nf; i++) {
      const t = lerp(0.14, 0.86, i / (nf - 1));
      const s = h.section(t);
      for (const side of [-1, 1]) {
        const pts = [];
        for (let k = 0; k <= 4; k++) {
          const y = lerp(s.sheer, Math.max(s.deck, s.bottom + h.th * 2), k / 4);
          const P = h.atY(t, y, 1);
          pts.push([side * Math.max(0, Math.abs(P.x) - h.th - 0.01), y, P.z]);
        }
        p.pipe(pts, 0.012, m.wood, this.root, false, 6, 4);
      }
    }

    // Velvet-cushioned throne thwarts with gold piping
    const seats = this.skiffSeats();
    const cushionMat = { material: m.matFabric, color: d.palette.accent };
    const benches = [];
    for (const z of seats.zs) {
      const ty = this.seatTop(z);
      const w = fit(z, ty, d.L * 0.075);
      if (w < 0.18) continue;
      p.box(w, 0.035, d.L * 0.075, 0, ty, z, m.wood);
      p.round(w * 0.86, 0.042, d.L * 0.064, 0, ty + 0.036, z, cushionMat, this.root, 0.016);
      p.box(w * 0.92, 0.012, 0.014, 0, ty + 0.016, z + d.L * 0.038, m.goldLeaf);
      benches.push({ z, ty });
    }
    if (!benches.length) {
      const z = seats.eyeZ, ty = this.seatTop(z);
      p.box(Math.max(0.2, fit(z, ty, d.L * 0.07)), 0.035, d.L * 0.07, 0, ty, z, m.wood);
      benches.push({ z, ty });
    }

    // Optional inlaid bow & stern decking platform
    for (const zf of [-0.36, 0.36]) {
      const z = d.L * zf, ty = this.seatTop(z) - 0.01, w = fit(z, ty, d.L * 0.09);
      if (w > 0.16) {
        p.box(w, 0.03, d.L * 0.09, 0, ty, z, m.wood);
        p.box(w * 0.9, 0.01, 0.018, 0, ty + 0.018, z - Math.sign(zf) * d.L * 0.042, m.goldLeaf);
      }
    }

    // Optional open canopy: Kyoto pagoda pavilion or Venetian velvet felze
    if (d.arch.canopy) {
      const cz = -d.L * 0.04;
      const cl = d.L * 0.3;
      const cw = Math.max(0.42, fit(cz, sole + 0.25, cl) * 0.92);
      const ch = clamp(d.L * 0.2, 0.85, 1.45);
      const baseY = h.sheerAt(0.46) + h.capH;
      const roofY = baseY + ch * 0.72;
      const isPag = d.arch.canopy === "pagoda";
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
