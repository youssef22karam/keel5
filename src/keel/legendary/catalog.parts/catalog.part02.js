        keelForePow: 2.8,
      });
      break;
    case "swan":
      set({
        sternWidth: 0,
        sheerType: "royal",
        sheerLow: 0.46,
        bowRise: F * R(0.9, 1.2),
        sternRise: F * R(0.8, 1.05),
        stem: "spoon",
        bowRake: R(1.4, 1.9),
        sternRake: R(1.3, 1.7),
        maxBeamAt: 0.46,
        bilge: 0.85,
        flare: 0.12,
        tumblehome: 0.04,
      });
      break;
    case "drakkar":
    case "drakkarShip":
      set({
        sternWidth: 0,
        sheerType: "royal",
        sheerLow: 0.5,
        bowRise: F * (key === "drakkar" ? R(1.1, 1.38) : R(0.95, 1.25)),
        sternRise: F * (key === "drakkar" ? R(1.0, 1.28) : R(0.85, 1.15)),
        stem: "crescent",
        bowRake: R(1.6, 2.2),
        sternRake: R(1.5, 2.1),
        maxBeamAt: 0.5,
        bowFull: 0.92,
        sternFull: 0.92,
        bilge: 0.92,
        bowFlare: 0.24,
        keelAft: 0.42,
        keelFore: 0.45,
      });
      break;
    case "sampan":
      set({
        sectionType: "chine",
        chineQ: 0.24,
        chineX: 0.78,
        sternWidth: R(0.48, 0.62),
        sheerType: "royal",
        sheerLow: 0.44,
        bowRise: F * R(0.85, 1.1),
        sternRise: F * R(0.75, 1.0),
        stem: "spoon",
        bowRake: R(1.5, 2.0),
        sternRake: R(1.1, 1.5),
      });
      break;
    case "barque":
      set({
        sternWidth: 0,
        sheerType: "royal",
        sheerLow: 0.5,
        bowRise: F * R(1.25, 1.55),
        sternRise: F * R(1.25, 1.55),
        stem: "crescent",
        bowRake: R(2.0, 2.5),
        sternRake: R(2.0, 2.5),
        maxBeamAt: 0.5,
        bilge: 0.82,
        keelAft: 0.72,
        keelFore: 0.72,
        keelAftPow: 2.5,
        keelForePow: 2.5,
      });
      break;
    case "outrigger":
      set({
        sternWidth: 0,
        sheerType: "sweep",
        sheerLow: 0.48,
        bowRise: F * R(0.75, 1.05),
        sternRise: F * R(0.65, 0.92),
        stem: "clipper",
        bowRake: R(1.4, 1.9),
        sternRake: R(1.2, 1.6),
        bilge: 0.76,
      });
      break;
    case "torpedo":
      set({
        sectionType: "round",
        sheerType: "reverse",
        bowRise: F * R(0.42, 0.62),
        sternRise: 0,
        stem: "raked",
        bowRake: R(1.3, 1.8),
        sternWidth: R(0.66, 0.78),
        sternRake: R(0.55, 0.9),
        tumblehome: 0.14,
        bowFlare: 0.24,
        maxBeamAt: 0.48,
        keelAft: 0.08,
      });
      break;
    case "launch":
      set({
        sternWidth: 0,
        sheerType: "yacht",
        bowRise: F * R(0.48, 0.72),
        sternRise: F * R(0.18, 0.34),
        stem: "clipper",
        bowRake: R(1.3, 1.75),
        sternRake: R(1.1, 1.5),
        bilge: 0.9,
        tumblehome: 0.06,
      });
      break;
    case "corsair":
    case "clipper":
    case "grandBarque":
      set({
        sternWidth: R(0.44, 0.6),
        sheerType: "yacht",
        sheerLow: 0.36,
        bowRise: F * R(0.58, 0.88),
        sternRise: F * R(0.32, 0.54),
        stem: "clipper",
        bowRake: R(1.7, 2.3),
        sternRake: R(1.1, 1.6),
        bowFlare: 0.28,
        tumblehome: 0.08,
        bilge: 1.05,
        keelAft: 0.35,
      });
      break;
    case "junk":
    case "atakebune":
      set({
        sectionType: "round",
        sternWidth: R(0.76, 0.88),
        sheerType: "royal",
        sheerLow: 0.44,
        bowRise: F * R(0.62, 0.86),
        sternRise: F * R(0.75, 1.05),
        stem: "spoon",
        bowRake: R(1.2, 1.7),
        sternRake: R(0.8, 1.25),
        bilge: 1.35,
        tumblehome: 0.08,
        bowFull: 0.68,
      });
      break;
    case "galleon":
    case "armada":
      set({
        sternWidth: R(0.62, 0.74),
        sheerType: "royal",
        sheerLow: 0.46,
        bowRise: F * R(0.65, 0.9),
        sternRise: F * R(0.92, 1.28),
        stem: "clipper",
        bowRake: R(1.5, 2.0),
        sternRake: R(0.6, 0.95),
        bilge: 1.3,
        tumblehome: 0.16,
        bowFlare: 0.22,
      });
      break;
    case "streamliner":
      set({
        sectionType: "round",
        sheerType: "reverse",
        bowRise: F * R(0.38, 0.56),
        stem: "wavepiercer",
        bowRake: R(1.2, 1.65),
        sternWidth: R(0.7, 0.82),
        sternRake: R(0.7, 1.05),
        tumblehome: 0.15,
        maxBeamAt: 0.46,
        keelAft: 0.08,
      });
      break;
    case "hydrosport":
      set({
        sectionType: "chine",
        sheerType: "yacht",
        bowRise: F * R(0.55, 0.82),
        sternRise: 0,
        stem: "axe",
        bowRake: R(0.95, 1.4),
        sternWidth: R(0.86, 0.94),
        sternRake: -0.22,
        sidePow: 1.35,
        keelAft: 0.05,
      });
      break;
    case "classicYacht":
      set({
        sternWidth: R(0.52, 0.68),
        sheerType: "yacht",
        sheerLow: 0.28,
        bowRise: F * R(0.54, 0.78),
        sternRise: F * R(0.14, 0.28),
        stem: "clipper",
        bowRake: R(1.5, 2.0),
        sternRake: R(1.0, 1.4),
        bowFlare: 0.26,
        bilge: 1.18,
      });
      break;
    case "explorer":
    case "superyacht":
      set({
        sectionType: "round",
        sheerType: "yacht",
        sheerLow: 0.2,
        bowRise: F * R(0.52, 0.78),
        sternRise: 0,
        stem: key === "superyacht" ? r.pick(["axe", "wavepiercer", "clipper"]) : "raked",
        bowRake: R(1.1, 1.7),
        sternWidth: R(0.82, 0.92),
        sternRake: -0.18,
        bilge: 1.5,
        bowFlare: 0.24,
        tumblehome: 0.06,
      });
      break;
    case "liner":
    case "megaLiner":
      set({
        sectionType: "round",
        sheerType: "yacht",
        sheerLow: 0.28,
        bowRise: F * R(0.52, 0.72),
        sternRise: F * R(0.12, 0.22),
        stem: "raked",
        bowRake: R(1.3, 1.8),
        sternWidth: R(0.58, 0.72),
        sternRake: R(0.85, 1.25),
        bilge: 1.85,
        bowFlare: 0.26,
        maxBeamAt: 0.48,
      });
      break;
    case "stealth":
    case "solarWing":
    case "leviathan":
      set({
        sectionType: "chine",
        chineQ: 0.38,
        chineQBow: 0.56,
        chineX: 0.92,
        chineXBow: 0.58,
        sidePow: 1.0,
        sheerType: "reverse",
        bowRise: F * R(0.45, 0.68),
        stem: "wavepiercer",
        bowRake: R(1.5, 2.1),
        sternWidth: R(0.8, 0.92),
        sternRake: -0.25,
        tumblehome: 0.14,
        maxBeamAt: 0.44,
      });
      break;
    case "triYacht":
    case "aetherTri":
    case "cathedral":
      set({
        sectionType: "round",
        sheerType: "reverse",
        bowRise: F * R(0.42, 0.65),
        stem: "wavepiercer",
        bowRake: R(1.5, 2.15),
        sternWidth: R(0.68, 0.82),
        sternRake: -0.2,
        bilge: 1.25,
        tumblehome: 0.12,
        maxBeamAt: 0.46,
      });
      break;
    default:
      break;
  }

  if (tier === 0) f.deckDrop = F - clamp(F * R(0.32, 0.44), 0.14, 0.46);
  else if (tier === 1) f.deckDrop = clamp(F * R(0.14, 0.24), 0.14, 0.42);
  else f.deckDrop = Math.min(R(0.55, 0.88), F * 0.24);
  f.focsleDrop = tier <= 1 ? R(0.08, 0.14) : R(0.28, 0.72);
  return f;
}
