import * as THREE from "three";
import { TAU, clamp, lerp } from "../util.js";
import { PAINT, paintX } from "../hull-sculptor.js";

const ormColor = (rough, metal) =>
  `rgb(255,${clamp(Math.round(rough * 255), 10, 250)},${clamp(Math.round(metal * 255), 0, 255)})`;

const rgba = (hex, a = 1) => {
  const c = new THREE.Color(hex);
  return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
};

/**
 * Single-pass legendary hull synthesis: paints rich multi-tone lacquer & vector patterns onto
 * the 2048x512 color canvas AND simultaneously paints packed Green=roughness, Blue=metalness
 * onto a 1024x256 linear data canvas so gold/platinum/rose-gold leaf genuinely shimmers.
 */
export function paintLegendaryHull(M, d, h) {
  const { W, H, side: SW, transom: TW } = PAINT;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const x = cv.getContext("2d", { willReadFrequently: true });

  const ocv = document.createElement("canvas");
  ocv.width = W >> 1;
  ocv.height = H >> 1;
  const ox = ocv.getContext("2d");
  ox.scale(0.5, 0.5);

  const P = d.palette;
  const pat = d.legendPattern || "filigree";
  const r = d.stream("leg-paint");
  const ky = H / (h.yMax - h.yMin);
  const kx = (SW - 2 * PAINT.pad) / h.L;
  const Y = (y) => (h.yMax - y) * ky;
  const n = 56;
  const wl = h.waterBand;
  const F = h.F;
  const sheer = (t) => h.sheerAt(clamp(t, 0, 1));
  const top0 = (t) => sheer(t) + F * 0.45;
  const topH = (t) => Math.max(0.05, sheer(t) - wl);

  const baseRough = P.rough ?? 0.15;
  const baseMetal = P.metallic ?? 0.28;
  const leafORM = ormColor(0.15, 0.96);
  const satinORM = ormColor(0.58, 0.08);
  const mirrorORM = ormColor(0.1, 0.38);

  // Mirror-friendly side space: u in [0..1] goes stern->bow, y in meters
  const px = (t, s) => paintX(clamp(t, -0.015, 1.015), s);

  // Helper to clip strictly to a side's topsides between waterline and sheer
  const clipSide = (ctx, s, botOff = 0, topOff = 0) => {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const t = lerp(-0.008, 1.008, i / n);
      ctx.lineTo(px(t, s), Y(sheer(clamp(t, 0, 1)) + topOff));
    }
    for (let i = n; i >= 0; i--) {
      const t = lerp(-0.008, 1.008, i / n);
      ctx.lineTo(px(t, s), Y(wl + botOff));
    }
    ctx.closePath();
    ctx.clip();
  };

  // Follow a sheer-relative curve across both sides
  const strokeSheer = (fn, color, lw, orm = null, t0 = 0, t1 = 1, alpha = 1, dash = null, steps = n) => {
    for (const s of [-1, 1]) {
      x.save();
      x.globalAlpha = alpha;
      x.strokeStyle = color;
      x.lineWidth = lw;
      x.lineCap = "round";
      if (dash) x.setLineDash(dash);
      x.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = lerp(t0, t1, i / steps);
        const X = px(t, s);
        const Yp = Y(fn(t));
        i === 0 ? x.moveTo(X, Yp) : x.lineTo(X, Yp);
      }
      x.stroke();
      x.restore();
      if (orm) {
        ox.save();
        ox.globalAlpha = alpha;
        ox.strokeStyle = orm;
        ox.lineWidth = Math.max(lw, 2);
        ox.lineCap = "round";
        if (dash) ox.setLineDash(dash);
        ox.beginPath();
        for (let i = 0; i <= steps; i++) {
          const t = lerp(t0, t1, i / steps);
          const X = px(t, s);
          const Yp = Y(fn(t));
          i === 0 ? ox.moveTo(X, Yp) : ox.lineTo(X, Yp);
        }
        ox.stroke();
        ox.restore();
      }
    }
  };

  const fillBand = (topFn, botFn, color, orm = null, t0 = 0, t1 = 1, alpha = 1) => {
    const a = t0 <= 0 ? -0.012 : t0;
    const b = t1 >= 1 ? 1.012 : t1;
    for (const [ctx, col] of orm ? [[x, color], [ox, orm]] : [[x, color]]) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = col;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const t = lerp(a, b, i / n);
          ctx.lineTo(px(t, s), Y(topFn(clamp(t, 0, 1))));
        }
        for (let i = n; i >= 0; i--) {
          const t = lerp(a, b, i / n);
          ctx.lineTo(px(t, s), Y(botFn(clamp(t, 0, 1))));
        }
        ctx.closePath();
        ctx.fill();
      }
      if (t0 <= 0) ctx.fillRect(W - TW, Y(topFn(0)), TW, Y(botFn(0)) - Y(topFn(0)));
      ctx.restore();
    }
  };

  // Draw a crisp ornamental circle/starburst compass medallion on both sides
  const drawAstrolabe = (cx, cy, rad, sColor = P.metal, rays = 8) => {
    for (const [ctx, col, isO] of [[x, sColor, false], [ox, leafORM, true]]) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = isO ? 2.4 : 1.9;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, TAU);
      ctx.stroke();
      ctx.lineWidth = isO ? 1.6 : 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.72, 0, TAU);
      ctx.stroke();
      for (let i = 0; i < rays; i++) {
        const a = (i * TAU) / rays;
        const rOut = i % 2 === 0 ? rad * 1.16 : rad * 0.84;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rad * 0.18, Math.sin(a) * rad * 0.18);
        ctx.lineTo(Math.cos(a + 0.14) * rad * 0.34, Math.sin(a + 0.14) * rad * 0.34);
        ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
        ctx.lineTo(Math.cos(a - 0.14) * rad * 0.34, Math.sin(a - 0.14) * rad * 0.34);
        ctx.closePath();
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.16, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  };

  // 1. BASE OMBRÉ LACQUER TOPSIDES + BASE ORM
  const baseGrad = x.createLinearGradient(0, Y(h.sheerMax), 0, Y(wl));
  baseGrad.addColorStop(0, P.hull);
  baseGrad.addColorStop(0.42, P.hull2 || P.hull);
  baseGrad.addColorStop(0.85, P.hull);
  baseGrad.addColorStop(1, P.trim || P.hull);
  x.fillStyle = baseGrad;
  x.fillRect(0, 0, W, H);

  ox.fillStyle = ormColor(baseRough, baseMetal);
  ox.fillRect(0, 0, W, H);

  // Subtle longitudinal bow-to-stern luminous sheen
  for (const s of [-1, 1]) {
    const lg = x.createLinearGradient(px(0, s), 0, px(1, s), 0);
    lg.addColorStop(0, "rgba(0,0,0,0.14)");
    lg.addColorStop(0.55, "rgba(255,255,255,0.06)");
    lg.addColorStop(1, "rgba(255,248,220,0.11)");
    x.fillStyle = lg;
    x.fillRect(s < 0 ? 0 : SW, 0, SW, H);
  }

  // 2. SIGNATURE PATTERN LAYER (12 MUSEUM-GRADE VECTOR MOTIFS)
  const drawOnSides = (cb) => {
    for (const s of [-1, 1]) {
      x.save();
      ox.save();
      clipSide(x, s, 0, F * 0.04);
      clipSide(ox, s, 0, F * 0.04);
      cb(s);
      x.restore();
      ox.restore();
    }
  };

  const midBandH = Math.max(24, (Y(wl) - Y(sheer(0.5))) * 0.85);

  if (pat === "filigree") {
    // Rich upper frieze band + sweeping Baroque acanthus scrollwork & bow medallion
    fillBand(top0, (t) => sheer(t) - topH(t) * 0.24, rgba(P.trim, 0.42), satinORM);
    drawOnSides((s) => {
      const steps = 14;
      for (let k = 0; k < steps; k++) {
        const tA = lerp(0.05, 0.92, k / steps);
        const tB = lerp(0.05, 0.92, (k + 1) / steps);
        const tM = (tA + tB) * 0.5;
        const yTop = sheer(tM) - topH(tM) * 0.14;
        const yMid = sheer(tM) - topH(tM) * 0.48;
        const xA = px(tA, s), xB = px(tB, s), xM = px(tM, s);
        const amp = Math.max(8, (Y(wl) - Y(sheer(tM))) * 0.14);
        const isBow = tM > 0.72 || tM < 0.22;
        for (const [ctx, col, lw] of [[x, P.metal, isBow ? 2.4 : 1.7], [ox, leafORM, isBow ? 3.2 : 2.3]]) {
          ctx.strokeStyle = col;
          ctx.lineWidth = lw;
          ctx.globalAlpha = isBow ? 0.95 : 0.72;
          // Upper vine spiral
          ctx.beginPath();
          ctx.moveTo(xA, Y(yTop));
          ctx.bezierCurveTo(lerp(xA, xM, 0.6), Y(yTop) - amp * 0.55, lerp(xM, xB, 0.4), Y(yTop) + amp * 0.55, xB, Y(yTop));
          ctx.stroke();
          // Curling acanthus leaf flourish at crest
          const rad = Math.max(3.5, Math.min(11, Math.abs(xB - xA) * 0.19));
          ctx.beginPath();
          ctx.arc(xM, Y(yTop) + (k % 2 ? -rad * 0.7 : rad * 0.7), rad * 0.65, 0, Math.PI * 1.65);
          ctx.stroke();
          // Lower sweeping garland near bow & stern
          if (isBow) {
            ctx.beginPath();
            ctx.moveTo(xA, Y(yMid));
            ctx.quadraticCurveTo(xM, Y(yMid) + (k % 2 ? amp * 1.15 : -amp * 0.95), xB, Y(yMid));
            ctx.stroke();
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.moveTo(xM, Y(yMid) - 4.5);
            ctx.lineTo(xM + 4, Y(yMid));
            ctx.lineTo(xM, Y(yMid) + 4.5);
            ctx.lineTo(xM - 4, Y(yMid));
            ctx.closePath();
            ctx.fill();
          }
        }
      }
      x.globalAlpha = 1;
      ox.globalAlpha = 1;
      // Ornate bow medallion
      const tb = 0.855;
      drawAstrolabe(px(tb, s), Y(wl + topH(tb) * 0.54), clamp(midBandH * 0.24, 12, 30), P.metal, 8);
      // Secondary accent jewel curve
      for (const [ctx, col] of [[x, rgba(P.accent, 0.65)], [ox, mirrorORM]]) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(px(tb, s), Y(wl + topH(tb) * 0.54), clamp(midBandH * 0.08, 4, 11), 0, TAU);
        ctx.fill();
      }
    });
    strokeSheer((t) => sheer(t) - topH(t) * 0.055, P.metal, 3.0, leafORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.24, P.metal, 2.2, leafORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.275, P.accent, 1.8, mirrorORM);
  } else if (pat === "seigaiha") {
    // Imperial Japanese concentric wave fans rising gracefully from the waterline
    const rad = clamp(midBandH * 0.24, 16, 30);
    const stepX = rad * 1.92;
    const stepY = rad * 0.58;
    drawOnSides((s) => {
      const xStart = s < 0 ? 0 : SW;
      const yBot = Y(wl) + rad * 0.5;
      const yTopMax = Y(h.sheerMax) - rad;
      const rows = Math.ceil((yBot - yTopMax) / stepY);
      for (let row = 0; row <= rows; row++) {
        const cy = yTopMax + row * stepY;
        const fracFromBot = clamp((yBot - cy) / Math.max(1, midBandH * 1.15), 0, 1);
        const alpha = clamp(1.05 - fracFromBot * 0.72, 0.22, 0.95);
        const shift = (row % 2) * (stepX * 0.5);
        for (let cx = xStart - stepX; cx <= xStart + SW + stepX; cx += stepX) {
          const xx = cx + shift;
          // Opaque wave disc body (creates true overlapping fan layers!)
          x.fillStyle = row % 3 === 0 ? P.hull2 : P.hull;
          x.beginPath();
          x.arc(xx, cy, rad, Math.PI, 0);
          x.lineTo(xx + rad, cy + rad * 0.55);
          x.lineTo(xx - rad, cy + rad * 0.55);
          x.closePath();
          x.fill();

          ox.fillStyle = row % 2 === 0 ? ormColor(baseRough, baseMetal) : satinORM;
          ox.beginPath();
          ox.arc(xx, cy, rad, Math.PI, 0);
          ox.fill();

          // Concentric gold/platinum wave rings
          for (let ring = 0; ring < 4; ring++) {
            const rr = rad * (1 - ring * 0.22);
            const isRim = ring === 0;
            x.strokeStyle = isRim ? rgba(P.metal, alpha) : rgba(ring === 2 ? P.accent : P.metal, alpha * 0.55);
            x.lineWidth = isRim ? 2.1 : 1.15;
            x.beginPath();
            x.arc(xx, cy, rr, Math.PI * 1.03, -Math.PI * 0.03);
            x.stroke();
            if (isRim) {
              ox.strokeStyle = leafORM;
              ox.lineWidth = 2.6;
              ox.beginPath();
              ox.arc(xx, cy, rr, Math.PI * 1.03, -Math.PI * 0.03);
              ox.stroke();
            }
          }
        }
      }
      // Imperial circular kamon crest near bow
      const tb = 0.84;
      const bx = px(tb, s), by = Y(wl + topH(tb) * 0.56);
      const kr = clamp(midBandH * 0.22, 13, 28);
      x.fillStyle = P.hull;
      x.beginPath();
      x.arc(bx, by, kr * 1.15, 0, TAU);
      x.fill();
      drawAstrolabe(bx, by, kr, P.metal, 12);
    });
    fillBand(top0, (t) => sheer(t) - topH(t) * 0.14, P.trim, mirrorORM, 0, 1, 0.85);
    strokeSheer((t) => sheer(t) - topH(t) * 0.145, P.metal, 3.0, leafORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.185, P.accent, 1.8, mirrorORM);
  } else if (pat === "artdeco") {
    // Gatsby stepped fan sunbursts + sweeping metallic speed chevrons
    drawOnSides((s) => {
      const dir = s < 0 ? 1 : -1;
      // Dramatic contrasting bow-to-mid chevron wedges
      const centers = [0.22, 0.56, 0.86];
      for (const tc of centers) {
        const cx = px(tc, s);
        const cy = Y(wl);
        const maxR = Math.max(60, midBandH * (tc > 0.7 ? 1.65 : 1.25));
        const rays = 11;
        for (let i = 0; i < rays; i++) {
          const a = lerp(Math.PI * 1.12, Math.PI * 1.88, i / (rays - 1));
          x.strokeStyle = i % 2 === 0 ? P.metal : rgba(P.accent, 0.72);
          x.lineWidth = i % 2 === 0 ? 2.4 : 1.4;
          x.beginPath();
          x.moveTo(cx, cy);
          x.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
          x.stroke();
          if (i % 2 === 0) {
            ox.strokeStyle = leafORM;
            ox.lineWidth = 3;
            ox.beginPath();
            ox.moveTo(cx, cy);
            ox.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
            ox.stroke();
          }
        }
        // Stepped concentric Deco arches
        for (let ring = 1; ring <= 3; ring++) {
          const rr = maxR * (0.28 * ring);
          for (const [ctx, col, lw] of [[x, P.metal, 2.2], [ox, leafORM, 2.8]]) {
            ctx.strokeStyle = col;
            ctx.lineWidth = lw;
            ctx.beginPath();
            ctx.arc(cx, cy, rr, Math.PI * 1.05, Math.PI * 1.95);
            ctx.stroke();
          }
        }
      }
      // Forward razor speed chevrons
      for (let k = 0; k < 4; k++) {
        const t0 = 0.68 + k * 0.045;
        const x0 = px(t0, s);
        const yTop = Y(sheer(t0) - topH(t0) * 0.14);
        const yMid = Y(wl + topH(t0) * 0.48);
        const yBot = Y(wl + topH(t0) * 0.08);
        for (const [ctx, col, lw] of [
          [x, k % 2 === 0 ? P.metal : P.accent, k === 0 ? 5.5 : 3.2],
          [ox, k % 2 === 0 ? leafORM : mirrorORM, k === 0 ? 6.5 : 4],
        ]) {
          ctx.strokeStyle = col;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(x0 - dir * 32, yTop);
          ctx.lineTo(x0 + dir * 24, yMid);
          ctx.lineTo(x0 - dir * 18, yBot);
          ctx.stroke();
        }
      }
    });
    // Triple parallel Deco pinstripes along the sheer
    strokeSheer((t) => sheer(t) - topH(t) * 0.08, P.metal, 3.6, leafORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.14, P.metal, 1.8, leafORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.19, P.accent, 2.2, mirrorORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.24, P.metal, 1.2, leafORM, 0.2, 0.98);
  } else if (pat === "celestial") {
    // Deep nebula wash + armillary spheres, astrolabes, meridians, stars & crescent moon
    drawOnSides((s) => {
      // Soft luminous stardust veil
      const ng = x.createRadialGradient(px(0.62, s), Y(wl + topH(0.62) * 0.55), 10, px(0.62, s), Y(wl + topH(0.62) * 0.55), SW * 0.42);
      ng.addColorStop(0, rgba(P.glow || P.accent, 0.2));
      ng.addColorStop(0.55, rgba(P.accent, 0.08));
      ng.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = ng;
      x.fillRect(s < 0 ? 0 : SW, 0, SW, H);

      // Sweeping orbital meridian ellipses
      for (const tc of [0.3, 0.58, 0.84]) {
        const cx = px(tc, s), cy = Y(wl + topH(tc) * 0.5);
        const rx = clamp(midBandH * (tc > 0.7 ? 0.65 : 1.1), 26, 98);
        const ry = clamp(midBandH * 0.34, 14, 42);
        for (const [ctx, col] of [[x, rgba(P.metal, 0.58)], [ox, leafORM]]) {
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, -0.22 * (s < 0 ? 1 : -1), 0, TAU);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx * 0.78, ry * 0.78, 0.24 * (s < 0 ? 1 : -1), 0, TAU);
          ctx.stroke();
        }
      }
      // Primary compass stars / astrolabes
      drawAstrolabe(px(0.84, s), Y(wl + topH(0.84) * 0.52), clamp(midBandH * 0.26, 13, 30), P.metal, 8);
      drawAstrolabe(px(0.28, s), Y(wl + topH(0.28) * 0.5), clamp(midBandH * 0.16, 9, 20), P.metal, 4);

      // Golden constellation nodes + connecting filaments (deterministic!)
      const sr = d.stream("stars-" + pat);
      const pts = [];
      for (let i = 0; i < 18; i++) {
        const t = lerp(0.06, 0.94, (i + sr.range(0.1, 0.85)) / 18);
        const fy = sr.range(0.18, 0.84);
        pts.push([px(t, s), Y(wl + topH(t) * fy), sr.range(1.3, 3.3)]);
      }
      x.strokeStyle = rgba(P.metal, 0.45);
      x.lineWidth = 0.95;
      x.beginPath();
      for (let i = 0; i < pts.length - 1; i++) {
        if (i % 4 === 3) continue;
        x.moveTo(pts[i][0], pts[i][1]);
        x.lineTo(pts[i + 1][0], pts[i + 1][1]);
      }
      x.stroke();
      for (const [sx, sy, srR] of pts) {
        for (const [ctx, col] of [[x, P.metal], [ox, leafORM]]) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(sx, sy, srR, 0, TAU);
          ctx.fill();
        }
      }
      // Fine glittering starfield dust
      for (let i = 0; i < 75; i++) {
        const t = sr.range(0.02, 0.98);
        const fy = sr.range(0.08, 0.94);
        x.fillStyle = rgba(i % 3 === 0 ? P.glow || "#fff" : P.metal, sr.range(0.25, 0.85));
        x.fillRect(px(t, s), Y(wl + topH(t) * fy), 1.6, 1.6);
      }
    });
    strokeSheer((t) => sheer(t) - topH(t) * 0.06, P.metal, 2.4, leafORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.11, P.metal, 1.1, leafORM, 0, 1, 0.8, [6, 8]);
  } else if (pat === "damascus") {
    // Liquid Damascus waves & molten Kintsugi gold-leaf fracture veins
    drawOnSides((s) => {
      const bands = 16;
      const p1 = r.range(0, TAU), p2 = r.range(0, TAU);
      for (let b = 0; b < bands; b++) {
        const fy0 = (b + 0.5) / bands;
        const isVein = b % 3 === 1;
        x.beginPath();
        ox.beginPath();
        for (let i = 0; i <= 72; i++) {
          const t = i / 72;
          const wave =
            Math.sin(t * 14 + b * 0.65 + p1) * 0.09 +
            Math.sin(t * 27 - b * 0.9 + p2) * 0.045 +
            Math.cos(t * 8 + b * 1.4) * 0.055;
          const yM = wl + topH(t) * clamp(fy0 + wave, -0.05, 1.08);
          const X = px(t, s), Yp = Y(yM);
          if (i === 0) {
            x.moveTo(X, Yp);
            ox.moveTo(X, Yp);
          } else {
            x.lineTo(X, Yp);
            ox.lineTo(X, Yp);
          }
        }
        if (isVein) {
          x.strokeStyle = rgba(P.metal, b % 6 === 1 ? 0.94 : 0.6);
          x.lineWidth = b % 6 === 1 ? 2.9 : 1.5;
          x.stroke();
          ox.strokeStyle = leafORM;
          ox.lineWidth = b % 6 === 1 ? 3.8 : 2.1;
          ox.stroke();
        } else {
          x.strokeStyle = b % 2 === 0 ? rgba(P.hull2, 0.58) : rgba(P.trim, 0.42);
          x.lineWidth = Math.max(4, midBandH / bands * 0.8);
          x.stroke();
          ox.strokeStyle = b % 2 === 0 ? mirrorORM : satinORM;
          ox.lineWidth = Math.max(4, midBandH / bands * 0.8);
          ox.stroke();
        }
      }
      // Subtle accent kintsugi branch lightning veins
      const kr = d.stream("kintsugi");
      for (let k = 0; k < 5; k++) {
        let t = lerp(0.14, 0.86, k / 4);
        let fy = 0.02;
        x.beginPath();
        ox.beginPath();
        x.moveTo(px(t, s), Y(wl + topH(t) * fy));
        ox.moveTo(px(t, s), Y(wl + topH(t) * fy));
        for (let seg = 0; seg < 7; seg++) {
          t += kr.range(-0.045, 0.055);
          fy += kr.range(0.11, 0.19);
          const X = px(t, s), Yp = Y(wl + topH(t) * fy);
          x.lineTo(X, Yp);
          ox.lineTo(X, Yp);
        }
        x.strokeStyle = P.metal;
        x.lineWidth = 2.4;
        x.stroke();
        ox.strokeStyle = leafORM;
        ox.lineWidth = 3.2;
        ox.stroke();
      }
    });
    strokeSheer((t) => sheer(t) - topH(t) * 0.05, P.metal, 3.0, leafORM);
  } else if (pat === "nordic") {
    // Rich clinker plank relief + golden woven guilloché knotwork frieze + diamond runes
    drawOnSides((s) => {
      // Carved clinker plank sheen
      const planks = 9;
      for (let k = 1; k < planks; k++) {
        const fk = k / planks;
        x.strokeStyle = "rgba(0,0,0,0.28)";
        x.lineWidth = 2.0;
        x.beginPath();
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          const Yp = Y(lerp(h.bottomAt(t), sheer(t), fk));
          i === 0 ? x.moveTo(px(t, s), Yp) : x.lineTo(px(t, s), Yp);
        }
        x.stroke();
        x.strokeStyle = "rgba(255,235,195,0.12)";
        x.lineWidth = 1.2;
        x.beginPath();
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          const Yp = Y(lerp(h.bottomAt(t), sheer(t), fk)) + 2;
          i === 0 ? x.moveTo(px(t, s), Yp) : x.lineTo(px(t, s), Yp);
        }
        x.stroke();
      }
    });
    // Dark lacquered knotwork band beneath sheer
    fillBand((t) => sheer(t) - topH(t) * 0.04, (t) => sheer(t) - topH(t) * 0.31, rgba(P.trim, 0.82), satinORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.04, P.metal, 2.8, leafORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.31, P.metal, 2.8, leafORM);
    // Double braided sine interlace (high-resolution smooth sampling)
    for (const ph of [0, Math.PI]) {
      strokeSheer((t) => sheer(t) - topH(t) * (0.175 + 0.085 * Math.sin(t * 78 + ph)), P.metal, 2.8, leafORM, 0, 1, 1, null, 180);
      strokeSheer((t) => sheer(t) - topH(t) * (0.175 + 0.085 * Math.sin(t * 78 + ph)), rgba(P.accent, 0.7), 1.0, null, 0, 1, 1, null, 180);
    }
    // Lower geometric diamond-knot medallions
    drawOnSides((s) => {
      for (let k = 0; k < 10; k++) {
        const t = lerp(0.09, 0.91, k / 9);
        const cx = px(t, s), cy = Y(wl + topH(t) * 0.42);
        const dr = clamp(midBandH * 0.12, 6, 15);
        for (const [ctx, col, lw] of [[x, P.metal, 1.9], [ox, leafORM, 2.5]]) {
          ctx.strokeStyle = col;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(cx, cy - dr);
          ctx.lineTo(cx + dr * 1.35, cy);
          ctx.lineTo(cx, cy + dr);
          ctx.lineTo(cx - dr * 1.35, cy);
          ctx.closePath();
          ctx.stroke();
        }
        x.fillStyle = rgba(P.accent, 0.85);
        x.beginPath();
        x.arc(cx, cy, dr * 0.34, 0, TAU);
        x.fill();
      }
    });
  } else if (pat === "scales") {
    // Iridescent mythic dragon scales with gleaming metallic gold/platinum catch-rims
    const sw = clamp(midBandH * 0.2, 13, 24);
    const sh = sw * 0.72;
    drawOnSides((s) => {
      const xStart = s < 0 ? 0 : SW;
      const yBot = Y(wl) + sh;
      const yTopMax = Y(h.sheerMax) - sh;
      const rows = Math.ceil((yBot - yTopMax) / (sh * 0.62));
      for (let row = 0; row <= rows; row++) {
        const cy = yTopMax + row * sh * 0.62;
        const shift = (row % 2) * (sw * 0.5);
        for (let cx = xStart - sw; cx <= xStart + SW + sw; cx += sw) {
          const xx = cx + shift;
          const tEst = s < 0 ? (xx - PAINT.pad) / (SW - 2 * PAINT.pad) : 1 - (xx - SW - PAINT.pad) / (SW - 2 * PAINT.pad);
          const fracY = clamp((cy - Y(sheer(clamp(tEst, 0, 1)))) / Math.max(1, midBandH), 0, 1);
          const strength = clamp(fracY * 0.85 + Math.pow(clamp(tEst, 0, 1), 1.6) * 0.55 - 0.12, 0.12, 1);
          if (strength < 0.18) continue;
          const tone = (row + Math.round(cx / sw)) % 3;
          const traceScale = (ctx) => {
            ctx.beginPath();
            ctx.moveTo(xx, cy - sh * 0.55);
            ctx.quadraticCurveTo(xx + sw * 0.54, cy - sh * 0.1, xx + sw * 0.5, cy + sh * 0.45);
            ctx.quadraticCurveTo(xx, cy + sh * 0.82, xx - sw * 0.5, cy + sh * 0.45);
            ctx.quadraticCurveTo(xx - sw * 0.54, cy - sh * 0.1, xx, cy - sh * 0.55);
            ctx.closePath();
          };
          x.fillStyle = rgba(tone === 0 ? P.hull2 : tone === 1 ? P.hull : P.accent, tone === 2 ? strength * 0.42 : strength * 0.85);
          traceScale(x);
          x.fill();
          x.strokeStyle = rgba(P.metal, strength * 0.92);
          x.lineWidth = 1.6;
          x.stroke();

          ox.fillStyle = tone === 2 ? mirrorORM : ormColor(lerp(baseRough, 0.34, 1 - strength), lerp(baseMetal, 0.62, strength));
          traceScale(ox);
          ox.fill();
          ox.strokeStyle = leafORM;
          ox.lineWidth = 2.0;
          ox.stroke();
        }
      }
    });
    strokeSheer((t) => sheer(t) - topH(t) * 0.06, P.metal, 3.2, leafORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.12, P.accent, 1.8, mirrorORM);
  } else if (pat === "porcelain") {
    // Glazed Ming / Delft porcelain scrolling botanical wave pattern & fret border
    const ink = P.accent;
    drawOnSides((s) => {
      // Soft porcelain glaze specular band
      const gg = x.createLinearGradient(0, Y(h.sheerMax), 0, Y(wl));
      gg.addColorStop(0, "rgba(255,255,255,0.16)");
      gg.addColorStop(0.5, "rgba(255,255,255,0.03)");
      gg.addColorStop(1, rgba(ink, 0.18));
      x.fillStyle = gg;
      x.fillRect(s < 0 ? 0 : SW, 0, SW, H);

      // Scrolling ceramic vine and floral blossoms
      const vines = 11;
      for (let k = 0; k < vines; k++) {
        const t0 = lerp(0.04, 0.95, k / vines);
        const t1 = lerp(0.04, 0.95, (k + 1) / vines);
        const tm = (t0 + t1) * 0.5;
        const x0 = px(t0, s), x1 = px(t1, s), xm = px(tm, s);
        const ym = Y(wl + topH(tm) * 0.45);
        const amp = midBandH * 0.22;
        x.strokeStyle = rgba(ink, 0.85);
        x.lineWidth = 2.6;
        x.beginPath();
        x.moveTo(x0, ym);
        x.bezierCurveTo(lerp(x0, xm, 0.5), ym - amp, lerp(xm, x1, 0.5), ym + amp, x1, ym);
        x.stroke();
        // Petaled lotus blossom
        const br = clamp(midBandH * 0.1, 6, 14);
        const by = ym + (k % 2 ? -amp * 0.58 : amp * 0.58);
        x.fillStyle = rgba(ink, 0.86);
        for (let pt = 0; pt < 6; pt++) {
          const a = (pt * TAU) / 6;
          x.beginPath();
          x.ellipse(xm + Math.cos(a) * br * 0.65, by + Math.sin(a) * br * 0.65, br * 0.48, br * 0.26, a, 0, TAU);
          x.fill();
        }
        for (const [ctx, col] of [[x, P.metal], [ox, leafORM]]) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(xm, by, br * 0.32, 0, TAU);
          ctx.fill();
        }
      }
    });
    // Crisp Greek-key painted band below sheer + gold rim fillet
    fillBand((t) => sheer(t) - topH(t) * 0.06, (t) => sheer(t) - topH(t) * 0.2, rgba(ink, 0.9), mirrorORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.055, P.metal, 2.8, leafORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.205, P.metal, 2.8, leafORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.13, P.metal, 2.0, leafORM, 0, 1, 0.95, [10, 6]);
  } else if (pat === "marquetry") {
    // Mirror-varnished Riva book-matched hardwood grain with inlaid blonde holly dart
    drawOnSides((s) => {
      const gr = d.stream("wood-marq");
      for (let i = 0; i < 120; i++) {
        const fy = i / 120;
        x.strokeStyle = i % 2 ? "rgba(255,215,160,0.09)" : "rgba(28,8,2,0.16)";
        x.lineWidth = gr.range(0.8, 2.6);
        x.beginPath();
        for (let j = 0; j <= 28; j++) {
          const t = j / 28;
          const yw = wl + topH(t) * (fy + Math.sin(t * 9 + i * 0.35) * 0.015);
          j === 0 ? x.moveTo(px(t, s), Y(yw)) : x.lineTo(px(t, s), Y(yw));
        }
        x.stroke();
      }
      // Sculpted forward torpedo spear inlay
      const pts = [
        [0.42, sheer(0.42) - topH(0.42) * 0.18],
        [0.95, sheer(0.95) - topH(0.95) * 0.22],
        [0.985, sheer(0.985) - topH(0.985) * 0.34],
        [0.54, sheer(0.54) - topH(0.54) * 0.38],
      ];
      x.fillStyle = P.accent;
      x.beginPath();
      pts.forEach(([t, yM], i) => (i === 0 ? x.moveTo(px(t, s), Y(yM)) : x.lineTo(px(t, s), Y(yM))));
      x.closePath();
      x.fill();
      x.strokeStyle = P.metal;
      x.lineWidth = 3.2;
      x.stroke();
      ox.strokeStyle = leafORM;
      ox.lineWidth = 4;
      ox.beginPath();
      pts.forEach(([t, yM], i) => (i === 0 ? ox.moveTo(px(t, s), Y(yM)) : ox.lineTo(px(t, s), Y(yM))));
      ox.closePath();
      ox.stroke();
    });
    strokeSheer((t) => sheer(t) - topH(t) * 0.065, "#f7f1de", 3.0, mirrorORM);
    strokeSheer((t) => sheer(t) - topH(t) * 0.11, P.metal, 2.4, leafORM);
    strokeSheer((t) => wl + topH(t) * 0.13, "#f7f1de", 2.4, mirrorORM);
    strokeSheer((t) => wl + topH(t) * 0.18, P.metal, 1.5, leafORM);
