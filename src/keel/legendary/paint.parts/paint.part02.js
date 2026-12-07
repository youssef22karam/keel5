  } else if (pat === "prism") {
    // Avant-garde luxury stealth geometric shards: matte vs mirror lacquer + glowing metallic edge vectors
    drawOnSides((s) => {
      const pr = d.stream("prism-mesh");
      const cols = 12, rows = 4;
      const grid = [];
      for (let i = 0; i <= cols; i++) {
        const col = [];
        for (let j = 0; j <= rows; j++) {
          const t = clamp(i / cols + (i > 0 && i < cols ? pr.range(-0.035, 0.035) : 0), -0.02, 1.02);
          const fy = clamp(j / rows + (j > 0 && j < rows ? pr.range(-0.1, 0.1) : 0), -0.05, 1.05);
          col.push([px(t, s), Y(wl + topH(clamp(t, 0, 1)) * fy)]);
        }
        grid.push(col);
      }
      const tones = [P.hull, P.hull2, P.trim, P.hull, P.hull2, rgba(P.accent, 0.72)];
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], dd = grid[i][j + 1];
          for (const tri of [[a, b, c], [a, c, dd]]) {
            const k = pr.int(0, tones.length - 1);
            const isGloss = pr.next() < 0.48;
            const isAccent = k === 5 && i >= 6;
            x.fillStyle = isAccent ? P.accent : tones[k % 5];
            x.globalAlpha = isAccent ? 0.55 : pr.range(0.55, 0.95);
            x.beginPath();
            x.moveTo(tri[0][0], tri[0][1]);
            x.lineTo(tri[1][0], tri[1][1]);
            x.lineTo(tri[2][0], tri[2][1]);
            x.closePath();
            x.fill();

            ox.fillStyle = isGloss ? mirrorORM : satinORM;
            ox.beginPath();
            ox.moveTo(tri[0][0], tri[0][1]);
            ox.lineTo(tri[1][0], tri[1][1]);
            ox.lineTo(tri[2][0], tri[2][1]);
            ox.closePath();
            ox.fill();

            if (pr.next() < 0.36) {
              x.globalAlpha = 0.85;
              x.strokeStyle = P.metal;
              x.lineWidth = 1.7;
              x.stroke();
              ox.strokeStyle = leafORM;
              ox.lineWidth = 2.4;
              ox.stroke();
            }
          }
        }
      }
      x.globalAlpha = 1;
    });
    strokeSheer((t) => sheer(t) - topH(t) * 0.06, P.metal, 2.8, leafORM);
    strokeSheer((t) => lerp(wl + topH(0) * 0.15, sheer(1) - topH(1) * 0.14, Math.pow(t, 1.3)), P.metal, 3.0, leafORM, 0.18, 0.99);
  } else if (pat === "imperialRibbon") {
    // Calligraphic triple S-curve sweep band with internal guilloché hatching & bow crest
    const center = (t) => lerp(wl + topH(t) * 0.16, sheer(t) - topH(t) * 0.2, Math.pow(t, 1.35) + Math.sin(t * Math.PI) * 0.14);
    const halfW = (t) => topH(t) * (0.08 + 0.16 * Math.sin(t * Math.PI * 0.88));
    fillBand((t) => center(t) + halfW(t), (t) => center(t) - halfW(t), P.accent, mirrorORM, 0.02, 0.98, 0.9);
    fillBand((t) => center(t) + halfW(t) * 0.42, (t) => center(t) - halfW(t) * 0.42, P.metal, leafORM, 0.08, 0.96, 0.95);
    strokeSheer((t) => center(t) + halfW(t) + topH(t) * 0.028, P.metal, 2.2, leafORM, 0.02, 0.99);
    strokeSheer((t) => center(t) - halfW(t) - topH(t) * 0.028, P.metal, 2.2, leafORM, 0.02, 0.99);
    strokeSheer((t) => sheer(t) - topH(t) * 0.06, P.metal, 3.0, leafORM);
    drawOnSides((s) => {
      drawAstrolabe(px(0.87, s), Y(wl + topH(0.87) * 0.48), clamp(midBandH * 0.2, 11, 24), P.metal, 8);
    });
  } else {
    // greekKey — Classical Meander frieze along sheer + golden bow laurel & eye (oculus)
    fillBand((t) => sheer(t) - topH(t) * 0.05, (t) => sheer(t) - topH(t) * 0.27, rgba(P.trim, 0.8), satinORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.05, P.metal, 2.8, leafORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.27, P.metal, 2.8, leafORM);
    drawOnSides((s) => {
      const cells = 38;
      for (const [ctx, col, lw] of [[x, P.metal, 2.0], [ox, leafORM, 2.6]]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        for (let k = 0; k < cells; k++) {
          const t0 = k / cells, t1 = (k + 1) / cells;
          const x0 = px(t0, s), x1 = px(t1, s), dx = x1 - x0;
          const yHi = Y(sheer((t0 + t1) * 0.5) - topH((t0 + t1) * 0.5) * 0.095);
          const yLo = Y(sheer((t0 + t1) * 0.5) - topH((t0 + t1) * 0.5) * 0.225);
          const yMid = (yHi + yLo) * 0.5;
          if (k === 0) ctx.moveTo(x0, yLo);
          ctx.lineTo(x0 + dx * 0.16, yLo);
          ctx.lineTo(x0 + dx * 0.16, yHi);
          ctx.lineTo(x0 + dx * 0.84, yHi);
          ctx.lineTo(x0 + dx * 0.84, yMid + (yLo - yHi) * 0.18);
          ctx.lineTo(x0 + dx * 0.42, yMid + (yLo - yHi) * 0.18);
          ctx.lineTo(x0 + dx * 0.42, yMid - (yLo - yHi) * 0.14);
          ctx.lineTo(x0 + dx * 0.62, yMid - (yLo - yHi) * 0.14);
          ctx.moveTo(x0 + dx * 0.62, yLo);
          ctx.lineTo(x1, yLo);
        }
        ctx.stroke();
      }
      // Classical bow laurel spray & gilded oculus
      const tb = 0.85, bx = px(tb, s), by = Y(wl + topH(tb) * 0.46), dir = s < 0 ? -1 : 1;
      for (let i = 0; i < 6; i++) {
        const lx = bx + dir * (16 + i * 11);
        const ly = by + Math.sin(i * 0.45) * 4;
        for (const [ctx, col] of [[x, P.metal], [ox, leafORM]]) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.ellipse(lx, ly - 5, 7, 2.7, -0.45 * dir, 0, TAU);
          ctx.ellipse(lx, ly + 5, 7, 2.7, 0.45 * dir, 0, TAU);
          ctx.fill();
        }
      }
      drawAstrolabe(bx, by, clamp(midBandH * 0.16, 10, 20), P.metal, 6);
    });
    // Mid-hull double gilded stripe
    strokeSheer((t) => wl + topH(t) * 0.22, P.metal, 2.2, leafORM);
    strokeSheer((t) => wl + topH(t) * 0.17, P.accent, 2.0, mirrorORM);
  }

  // 3. CRISP ANTIFOULING + TRIPLE-PINSTRIPE GILDED BOOT-TOP
  x.fillStyle = P.bottom;
  x.fillRect(0, Y(0), W, H - Y(0));
  ox.fillStyle = ormColor(0.36, 0.24);
  ox.fillRect(0, Y(0), W, H - Y(0));

  // Boot-top base + gleaming metallic leaf waterline pinstripe!
  const yWl = Y(wl), yZero = Y(0), bH = Math.max(4, yZero - yWl);
  x.fillStyle = P.trim;
  x.fillRect(0, yWl, W, bH);
  ox.fillStyle = mirrorORM;
  ox.fillRect(0, yWl, W, bH);

  x.fillStyle = P.metal;
  x.fillRect(0, yWl - 2.5, W, 3.6);
  x.fillRect(0, yWl + bH * 0.45, W, Math.max(2, bH * 0.26));
  ox.fillStyle = leafORM;
  ox.fillRect(0, yWl - 3, W, 4.5);
  ox.fillRect(0, yWl + bH * 0.42, W, Math.max(2.5, bH * 0.3));

  // Crisp subtle horizontal specular rim right under gunwale guard
  strokeSheer((t) => sheer(t) - h.guardH * 0.6, "rgba(255,250,232,0.28)", 2.2, leafORM);

  // 4. BRASS-RIMMED ILLUMINATED HULL PORTHOLES (for Tier 1+ ships!)
  if (d.tier >= 1) {
    const count = d.tier === 1 ? 4 : d.tier === 2 ? 7 : d.tier === 3 ? 11 : 15;
    const isModern = ["stealth", "superyacht", "triYacht", "aetherTri", "solarWing", "hydrosport", "streamliner"].includes(d.arch?.hull);
    const pr = clamp(F * 0.085, 0.08, 0.65);
    for (const s of [-1, 1]) {
      for (let k = 0; k < count; k++) {
        const t = lerp(0.14, 0.8, (k + 0.5) / count);
        const yM = wl + topH(t) * (h.focsle && t > h.focsle ? 0.56 : 0.62);
        const cx = px(t, s), cy = Y(yM);
        const rx = Math.max(2.5, pr * kx * (isModern ? 2.4 : 1.05));
        const ry = Math.max(2.2, pr * ky * (isModern ? 0.68 : 0.92));
        // Smoked glass with warm golden amber interior glint
        const pg = x.createRadialGradient(cx, cy - ry * 0.15, ry * 0.1, cx, cy, Math.max(rx, ry));
        pg.addColorStop(0, rgba(P.glow || "#ffd990", 0.72));
        pg.addColorStop(0.55, "#1d2c3a");
        pg.addColorStop(1, "#0b131a");
        x.fillStyle = pg;
        x.beginPath();
        if (isModern) {
          x.roundRect ? x.roundRect(cx - rx, cy - ry, rx * 2, ry * 2, Math.min(rx, ry) * 0.45) : x.rect(cx - rx, cy - ry, rx * 2, ry * 2);
        } else {
          x.ellipse(cx, cy, rx, ry, 0, 0, TAU);
        }
        x.fill();
        x.lineWidth = Math.max(1.3, ry * 0.28);
        x.strokeStyle = P.metal;
        x.stroke();

        ox.fillStyle = ormColor(0.06, 0.85);
        ox.beginPath();
        ox.ellipse(cx, cy, rx * 1.15, ry * 1.15, 0, 0, TAU);
        ox.fill();
      }
    }
  }

  // 5. ORNATE GILDED TRANSOM FRAME & REFINED SERIF LETTERING
  const lumAt = (X, Yp) => {
    const q = x.getImageData(clamp(X | 0, 0, W - 1), clamp(Yp | 0, 0, H - 1), 1, 1).data;
    return (q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11) / 255;
  };
  const serifText = (str, X, Yc, hm, k, maxW, isGold = true) => {
    if (!str) return;
    let fs = Math.max(7, hm * ky);
    const font = () => `600 ${fs}px "Cormorant Garamond",Georgia,serif`;
    const drawOn = (ctx, fill, shadow) => {
      ctx.save();
      ctx.translate(X, Yc);
      ctx.scale(k / ky, 1);
      ctx.font = font();
      const wdt = ctx.measureText(str).width * (k / ky);
      if (wdt > maxW) {
        fs *= maxW / wdt;
        ctx.font = font();
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (shadow) {
        ctx.fillStyle = "rgba(0,0,0,0.48)";
        ctx.fillText(str, 1.3, 1.5);
      }
      ctx.fillStyle = fill;
      ctx.fillText(str, 0, 0);
      ctx.restore();
    };
    const darkBg = lumAt(X, Yc) < 0.58;
    const fillCol = isGold ? (darkBg ? P.metal : P.trim) : darkBg ? "#f8f3e4" : "#151a20";
    drawOn(x, fillCol, darkBg);
    if (isGold && darkBg) drawOn(ox, leafORM, false);
  };

  // Side ship name in refined serif leaf near forward quarter
  for (const s of [-1, 1]) {
    const nt = d.tier >= 2 ? 0.72 : 0.62;
    const label = d.name.toUpperCase().split("").join(" ");
    serifText(label, px(nt, s), Y(wl + topH(nt) * 0.42), Math.min(topH(nt) * 0.15, h.L * 0.017), kx, SW * 0.24, true);
  }

  // Transom ornate cartouche plaque
  if (h.hasTransom) {
    const tx0 = W - TW + 14;
    const twIn = TW - 28;
    const tyTop = Y(sheer(0) - topH(0) * 0.12);
    const tyBot = Y(wl + topH(0) * 0.12);
    const thIn = Math.max(18, tyBot - tyTop);
    for (const [ctx, col, lw] of [[x, P.metal, 2.8], [ox, leafORM, 3.6]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.strokeRect(tx0, tyTop, twIn, thIn);
      ctx.lineWidth = lw * 0.45;
      ctx.strokeRect(tx0 + 6, tyTop + 6, Math.max(4, twIn - 12), Math.max(4, thIn - 12));
    }
    const kT = (TW - 2 * PAINT.pad) / (2 * h.transomHalf);
    const X = W - TW * 0.5;
    serifText(d.name.toUpperCase(), X, Y(wl + topH(0) * 0.58), topH(0) * 0.21, kT, TW * 0.72, true);
    serifText(d.livery.port, X, Y(wl + topH(0) * 0.34), topH(0) * 0.1, kT, TW * 0.56, false);
  }

  // Subtle vertical sculpted studio shade for depth
  const vig = x.createLinearGradient(0, 0, 0, H);
  vig.addColorStop(0, "rgba(255,252,242,0.06)");
  vig.addColorStop(0.65, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.12)");
  x.fillStyle = vig;
  x.fillRect(0, 0, W, H);

  const map = M.texture(cv);
  map.anisotropy = 8;
  const ormMap = M.dataTexture(ocv);
  ormMap.anisotropy = 4;
  return { map, ormMap };
}

/**
 * Luxury inlaid deck textures (256x256 tiling): herringbone parquet, holly-inlaid yacht teak,
 * ebony-and-gold caulked decking, or porcelain travertine with brushed gold seams.
 */
export function paintLegendaryDeck(M, d) {
  const S = 256;
  const [cv, x] = M.canvas(S, S);
  const r = d.stream("leg-deck");
  const style = d.palette.deckStyle || "herringbone";

  if (style === "herringbone") {
    x.fillStyle = "#e6d8be";
    x.fillRect(0, 0, S, S);
    const step = 32;
    for (let y = -S; y < S * 2; y += step) {
      for (let i = 0; i < 8; i++) {
        const px = i * step;
        const flip = i % 2 === 0;
        x.fillStyle = flip ? `rgba(110,74,38,${r.range(0.05, 0.14)})` : `rgba(255,244,218,${r.range(0.06, 0.16)})`;
        x.beginPath();
        x.moveTo(px, y);
        x.lineTo(px + step, y + (flip ? step * 0.5 : -step * 0.5));
        x.lineTo(px + step, y + step + (flip ? step * 0.5 : -step * 0.5));
        x.lineTo(px, y + step);
        x.closePath();
        x.fill();
        x.strokeStyle = "rgba(42,26,12,0.45)";
        x.lineWidth = 1.4;
        x.stroke();
      }
    }
    for (let i = 0; i < 8; i++) {
      x.fillStyle = "rgba(218,184,96,0.38)";
      x.fillRect(i * step - 0.6, 0, 1.2, S);
    }
  } else if (style === "holly") {
    x.fillStyle = "#e8dac4";
    x.fillRect(0, 0, S, S);
    for (let i = 0; i < 8; i++) {
      x.fillStyle = `rgba(${r.pick(["110,66,30", "145,92,46", "255,242,216"])},${r.range(0.05, 0.15)})`;
      x.fillRect(i * 32, 0, 32, S);
      // Bright blonde holly inlay seam between mahogany/teak planks
      x.fillStyle = "rgba(250,245,226,0.85)";
      x.fillRect(i * 32, 0, 2.2, S);
      x.fillStyle = "rgba(40,20,8,0.28)";
      x.fillRect(i * 32 + 2.2, 0, 0.8, S);
      for (let k = 0; k < 4; k++) {
        x.strokeStyle = `rgba(72,38,16,${r.range(0.05, 0.13)})`;
        x.beginPath();
        const a = i * 32 + r.range(5, 27);
        x.moveTo(a, 0);
        x.bezierCurveTo(a + 2.5, 85, a - 2.5, 175, a, S);
        x.stroke();
      }
    }
  } else if (style === "ebony") {
    x.fillStyle = "#cfd2d6";
    x.fillRect(0, 0, S, S);
    for (let i = 0; i < 8; i++) {
      x.fillStyle = i % 2 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.06)";
      x.fillRect(i * 32, 0, 32, S);
      // Warm hairline brass caulking!
      x.fillStyle = "rgba(232,196,98,0.68)";
      x.fillRect(i * 32, 0, 1.6, S);
    }
  } else {
    // porcelain travertine & gold grid
    x.fillStyle = "#f2efe8";
    x.fillRect(0, 0, S, S);
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        x.fillStyle = (i + j) % 2 ? "rgba(215,205,188,0.22)" : "rgba(255,255,255,0.18)";
        x.fillRect(i * 64, j * 64, 64, 64);
      }
    }
    x.strokeStyle = "rgba(210,178,104,0.58)";
    x.lineWidth = 1.6;
    for (let i = 0; i <= 4; i++) {
      x.beginPath();
      x.moveTo(i * 64, 0);
      x.lineTo(i * 64, S);
      x.moveTo(0, i * 64);
      x.lineTo(S, i * 64);
      x.stroke();
    }
  }
  const tex = M.texture(cv, [1, 1]);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Shared 512x512 patterned sail texture + 256x256 linear metalness/roughness map
 * so golden compass emblems, stripes, waves, and braids catch sunlight on every sail.
 */
export function paintLegendarySail(M, d) {
  const S = 512;
  const [cv, x] = M.canvas(S, S);
  const [ocv, ox] = M.canvas(S >> 1, S >> 1);
  ox.scale(0.5, 0.5);

  const P = d.palette;
  const pat = d.legendPattern || "filigree";
  const isSolar = d.arch?.sailRig === "solarWing";
  const leafORM = ormColor(0.18, 0.94);

  // Base woven silk-canvas gradient
  const bg = x.createLinearGradient(0, 0, 0, S);
  if (isSolar) {
    bg.addColorStop(0, P.hull);
    bg.addColorStop(0.5, P.hull2 || P.hull);
    bg.addColorStop(1, P.trim);
  } else {
    bg.addColorStop(0, P.sailA || "#f6f1e4");
    bg.addColorStop(1, rgba(P.sailA || "#f0e7d0", 1));
  }
  x.fillStyle = bg;
  x.fillRect(0, 0, S, S);
  ox.fillStyle = isSolar ? ormColor(0.16, 0.58) : ormColor(0.76, 0.04);
  ox.fillRect(0, 0, S, S);

  // Subtle horizontal sailcloth stitching seams
  x.strokeStyle = isSolar ? rgba(P.metal, 0.45) : "rgba(60,46,28,0.1)";
  x.lineWidth = isSolar ? 1.8 : 1.2;
  for (let y = 32; y < S; y += 32) {
    x.beginPath();
    x.moveTo(0, y);
    x.lineTo(S, y);
    x.stroke();
  }

  if (isSolar) {
    // Photovoltaic diamond gold micro-grid + central solar sun-disc
    x.strokeStyle = rgba(P.metal, 0.55);
    ox.strokeStyle = leafORM;
    x.lineWidth = 1.6;
    ox.lineWidth = 2.4;
    for (let i = -S; i < S * 2; i += 48) {
      for (const ctx of [x, ox]) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + S, S);
        ctx.moveTo(i + S, 0);
        ctx.lineTo(i, S);
        ctx.stroke();
      }
    }
  } else if (pat === "nordic" || d.arch?.sailRig === "drakkar" || d.arch?.id === "drakkar") {
    // Bold vertical Viking royal stripes with gold seam fillets
    for (let i = 0; i < 7; i++) {
      if (i % 2 === 1) {
        x.fillStyle = P.sailB || P.accent;
        x.fillRect((i * S) / 7, 0, S / 7, S);
      }
      x.fillStyle = P.metal;
      x.fillRect((i * S) / 7 - 2, 0, 4, S);
      ox.fillStyle = leafORM;
      ox.fillRect((i * S) / 7 - 2, 0, 4, S);
    }
  } else if (pat === "seigaiha" || d.arch?.sailRig === "junk") {
    // Deep hem waves + horizontal accent bands
    x.fillStyle = P.sailB || P.hull;
    x.fillRect(0, S * 0.72, S, S * 0.28);
    x.fillStyle = rgba(P.accent, 0.85);
    x.fillRect(0, S * 0.68, S, S * 0.04);
    for (let cx = 0; cx <= S; cx += 64) {
      for (let rr = 48; rr >= 16; rr -= 14) {
        x.strokeStyle = P.metal;
        x.lineWidth = 2.6;
        x.beginPath();
        x.arc(cx, S * 0.92, rr, Math.PI, 0);
        x.stroke();
        ox.strokeStyle = leafORM;
        ox.lineWidth = 3;
        ox.beginPath();
        ox.arc(cx, S * 0.92, rr, Math.PI, 0);
        ox.stroke();
      }
    }
  } else {
    // Heraldic corner bands & royal side framing
    x.fillStyle = P.sailB || P.hull;
    x.fillRect(0, 0, S, 44);
    x.fillRect(0, S - 44, S, 44);
    x.fillStyle = rgba(P.accent, 0.85);
    x.fillRect(0, 44, S, 12);
    x.fillRect(0, S - 56, S, 12);
  }

  // Double gold-braided sail border
  for (const [ctx, col, lw] of [[x, P.metal, 9], [ox, leafORM, 11]]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.strokeRect(14, 14, S - 28, S - 28);
    ctx.lineWidth = lw * 0.45;
    ctx.strokeRect(28, 28, S - 56, S - 56);
  }

  // Central sovereign sunburst / compass rose emblem
  const cx = S * 0.5, cy = S * 0.48, R = isSolar ? 124 : 112;
  x.fillStyle = isSolar ? rgba(P.accent, 0.28) : P.sailB || P.hull;
  x.beginPath();
  x.arc(cx, cy, R * 0.62, 0, TAU);
  x.fill();

  for (const [ctx, col] of [[x, P.metal], [ox, leafORM]]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.86, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.62, 0, TAU);
    ctx.stroke();
    const rays = 12;
    for (let i = 0; i < rays; i++) {
      const a = (i * TAU) / rays;
      const tip = i % 2 === 0 ? R * 1.18 : R * 0.84;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.14) * R * 0.25, Math.sin(a - 0.14) * R * 0.25);
      ctx.lineTo(Math.cos(a) * tip, Math.sin(a) * tip);
      ctx.lineTo(Math.cos(a + 0.14) * R * 0.25, Math.sin(a + 0.14) * R * 0.25);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  x.fillStyle = P.accent;
  x.beginPath();
  x.arc(cx, cy, R * 0.22, 0, TAU);
  x.fill();

  const map = M.texture(cv);
  map.anisotropy = 4;
  const ormMap = M.dataTexture(ocv);
  return { map, ormMap };
}
