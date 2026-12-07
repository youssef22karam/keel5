          p.rod([sx * cw * 0.45, sole + 0.05, cz + sz * cl * 0.44], [sx * cw * 0.48, roofY, cz + sz * cl * 0.44], 0.022, isPag ? m.accent : m.goldLeaf, this.root, 6);
        }
      }
      if (isPag) {
        const pg = new THREE.Group();
        pg.position.set(0, 0, cz);
        this.root.add(pg);
        this.pagodaEaves(pg, roofY, cw * 1.05, cl * 1.05, clamp(d.L / 6, 0.55, 1.1));
        p.round(cw * 0.72, 0.14, cl * 0.76, 0, roofY + 0.14, 0, m.body, pg, 0.04);
        p.box(0.06, 0.08, cl * 0.95, 0, roofY + 0.24, 0, m.goldLeaf, pg);
        this.legendaryLantern(0, roofY - 0.16, cl * 0.56, 0.14, pg);
        this.equipment.add("Arched vermilion-and-gold lacquer pagoda canopy");
      } else {
        // Venetian brocade arched felze roof
        const ribs = 5;
        for (let k = 0; k <= ribs; k++) {
          const rz = lerp(cz - cl * 0.5, cz + cl * 0.5, k / ribs);
          p.pipe(
            [
              [-cw * 0.52, roofY, rz],
              [-cw * 0.32, roofY + 0.22, rz],
              [0, roofY + 0.28, rz],
              [cw * 0.32, roofY + 0.22, rz],
              [cw * 0.52, roofY, rz],
            ],
            0.018,
            m.goldLeaf,
            this.root,
            false,
            10,
            4,
          );
        }
        p.round(cw * 1.04, 0.12, cl * 1.06, 0, roofY + 0.16, cz, cushionMat, this.root, 0.05);
        p.box(cw * 1.08, 0.028, cl * 1.1, 0, roofY + 0.02, cz, m.goldLeaf);
        this.equipment.add("Velvet-draped Venetian felze pavilion with gold ribs");
      }
    }

    // Optional single secondary outrigger float (ama) for Gilded Pearl Outrigger
    if (d.arch.outriggerAma) {
      const gAma = new THREE.Group();
      const ox = d.B * 1.55;
      gAma.position.set(ox, 0, -d.L * 0.02);
      this.root.add(gAma);
      const ama = new HullSculptor(d, {
        L: d.L * 0.78,
        B: d.B * 0.34,
        D: d.D * 0.68,
        F: d.F * 0.55,
        bowRise: d.F * 0.45,
        sternRise: d.F * 0.35,
        sternWidth: 0,
        sheerType: "sweep",
        focsle: 0,
        deckDrop: 0.02,
        sectionCount: 22,
        yMin: h.yMin,
        yMax: h.yMax,
      });
      ama.build(p, m, gAma, h);
      this.hulls.push(ama);
      this.foams.push(this.foamRing(ama, gAma));
      for (const zf of [-0.18, 0.18]) {
        const z = d.L * zf;
        const yIn = h.sheerAt(0.5 + zf) + h.capH;
        const yOut = ama.sheerAt(0.5) + ama.capH;
        p.pipe(
          [
            [-h.innerHalf(0.5 + zf, yIn) * 0.7, yIn + 0.02, z],
            [ox * 0.48, Math.max(yIn, yOut) + d.F * 0.48, z],
            [ox, yOut + 0.02, z],
          ],
          clamp(d.L * 0.0085, 0.028, 0.065),
          m.goldLeaf,
          this.root,
          false,
          12,
          5,
        );
      }
      this.equipment.add("Sculpted single outrigger ama & twin arched gilded crossbeams");
    }

    // Optional mythic sail on Tier 0 craft
    if (d.arch.sailKind) {
      const mz = d.L * 0.08;
      const mh = d.L * 0.92;
      const rB = clamp(d.L * 0.009, 0.032, 0.075);
      p.rod([0, sole, mz], [0, sole + mh, mz], rB, m.wood, this.rigGroup, 8);
      p.sphere(rB * 1.5, rB * 1.5, rB * 1.5, 0, sole + mh, mz, m.goldLeaf, this.rigGroup);
      if (d.arch.sailKind === "crabclaw") {
        // Sweeping oceanic crab-claw curved lateen sail!
        const tack = V(0, sole + mh * 0.16, mz + d.L * 0.12);
        const topP = V(d.B * 0.25, sole + mh * 1.04, mz - d.L * 0.26);
        const lowP = V(-d.B * 0.22, sole + mh * 0.36, mz - d.L * 0.48);
        p.pipe([tack, tack.clone().lerp(topP, 0.5).add(V(0, mh * 0.12, d.L * 0.08)), topP], rB * 0.55, m.goldLeaf, this.rigGroup, false, 10, 5);
        p.pipe([tack, tack.clone().lerp(lowP, 0.5).add(V(0, -mh * 0.08, 0)), lowP], rB * 0.55, m.goldLeaf, this.rigGroup, false, 10, 5);
        this.triSail(tack, lowP, topP, V(d.B * 0.34, 0, 0), 5, this.rigGroup);
        this.equipment.add("Sculpted oceanic crab-claw patterned sail");
      } else {
        const yw = d.B * 1.65;
        const yLo = sole + mh * 0.24, yHi = sole + mh * 0.9;
        const ang = 0.24;
        const pt = (hw, yy) => V(hw * Math.cos(ang), yy, mz + hw * Math.sin(ang));
        p.rod(pt(-yw * 0.54, yHi), pt(yw * 0.54, yHi), rB * 0.55, m.goldLeaf, this.rigGroup, 6);
        p.rod(pt(-yw * 0.52, yLo), pt(yw * 0.52, yLo), rB * 0.42, m.goldLeaf, this.rigGroup, 6);
        this.curvedSail(pt(-yw * 0.5, yLo), pt(yw * 0.5, yLo), pt(-yw * 0.48, yHi), pt(yw * 0.48, yHi), V(-0.18, 0, d.B * 0.26), 6, 5, this.rigGroup);
        this.equipment.add("Square heraldic silk-canvas sail with gold yardarms");
      }
    } else {
      // Animated painted & gilded feathering oars!
      const oz = d.L * 0.06;
      const grip = clamp(d.B * 0.34, 0.35, 0.62);
      const outboard = clamp(d.L * 0.38, 1.25, 2.2);
      const bLen = clamp(outboard * 0.28, 0.32, 0.52);
      const bW = clamp(d.B * 0.16, 0.14, 0.26);
      for (const side of [-1, 1]) {
        const s = h.measure(oz);
        const lockX = side * (s.width - h.th * 0.5);
        const lockY = s.sheer + h.capH + 0.08;
        p.cylinder(0.052, 0.052, 0.026, lockX, s.sheer + h.capH + 0.012, oz, m.goldLeaf, this.root, null, 8);
        const pivot = this.liveGroup("Gilded oar", this.root, [lockX, lockY, oz]);
        pivot.rotation.y = -side * 0.28;
        pivot.rotation.z = side * 0.06;
        p.rod([-side * grip, 0, 0], [side * (outboard - bLen * 0.6), 0, 0], 0.022, m.wood, pivot, 6);
        p.rod([-side * grip, 0, 0], [-side * grip * 0.5, 0, 0], 0.026, m.goldLeaf, pivot, 6);
        const bl = this.liveGroup("Painted oar blade", pivot, [side * (outboard - bLen), 0, 0]);
        p.round(bLen, 0.022, bW, side * bLen * 0.5, 0, 0, m.accent, bl, 0.01);
        p.box(bLen * 0.22, 0.026, bW * 0.96, side * bLen * 0.85, 0, 0, m.goldLeaf, bl);
        const dip = Math.asin(clamp((s.sheer + 0.06) / (outboard - bLen * 0.5), 0.1, 0.55));
        this.animators.push({ kind: "oar", object: pivot, blade: bl, side, dip, phase: 0.2 });
      }
      this.equipment.add("Hand-gilded feathering ceremonial oars");
    }

    this.legendarySheerTrim();
    this.legendaryBowOrnament();
    this.legendarySternOrnament();
    if (d.arch.shields) this.legendaryShieldWall();

    this.equipment.add(d.material);
    this.equipment.add("Livery / " + d.legendPatternInfo.name + " with metallic leaf map");
    const b0 = benches.reduce((best, b) => (Math.abs(b.z - seats.eyeZ) < Math.abs(best.z - seats.eyeZ) ? b : best), benches[0]);
    const eye = V(0, b0.ty + 0.82, b0.z);
    this.helm = {
      group: this.root,
      start: eye,
      minX: -d.B * 0.2,
      maxX: d.B * 0.2,
      minZ: -d.L * 0.3,
      maxZ: d.L * 0.22,
      unit: 1,
      open: true,
    };
    this.tourViews = [{ name: "Cockpit", group: this.root, eye: eye.clone() }];
  },

  /** Main assembly entry for Tier 1–4 Legendary vessels. */
  legendaryOutfit() {
    const d = this.dna;
    this.rigGroup = this.liveGroup("Heraldic sail rig");
    this.legendarySheerTrim();
    this.legendaryBowOrnament();
    this.legendarySternOrnament();
    if (d.arch.shields) this.legendaryShieldWall();
    if (d.arch.sailRig) this.legendarySails();
    this.legendaryApexFeatures();
  },
});
