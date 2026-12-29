window.Aeolian = window.Aeolian || {};

Aeolian.Levels = (function () {
  function clonePlatform(p) {
    return {
      x: p.x,
      y: p.y,
      w: p.w,
      h: p.h,
      baseX: p.x,
      baseY: p.y,
      dx: 0,
      dy: 0,
      style: p.style || "stone",
      move: p.move ? { ...p.move } : null
    };
  }

  const RAW_LEVELS = [
    {
      name: "Lower Gears",
      subtitle: "First Thermals",
      width: 2450,
      height: 820,
      spawn: { x: 110, y: 580 },
      skyTop: "#0f1724",
      skyMid: "#1e2c3e",
      skyBottom: "#4a3531",
      platforms: [
        { x: 0, y: 600, w: 420, h: 240, style: "stone" },
        { x: 490, y: 550, w: 220, h: 46, style: "brass" },
        { x: 780, y: 500, w: 180, h: 46, style: "stone" },
        { x: 1120, y: 360, w: 240, h: 46, style: "brass" },
        { x: 1440, y: 420, w: 220, h: 46, style: "stone" },
        {
          x: 1730,
          y: 380,
          w: 150,
          h: 32,
          style: "kinetic",
          move: { ampX: 0, ampY: 85, speed: 1.4, phase: 0 }
        },
        { x: 1980, y: 310, w: 420, h: 520, style: "stone" }
      ],
      windZones: [
        { x: 965, y: 220, w: 145, h: 480, fx: 40, fy: -1650 },
        { x: 1360, y: 260, w: 110, h: 170, fx: 460, fy: 0 }
      ],
      hazards: [
        { x: 1510, y: 406, w: 68, h: 14 }
      ],
      chimes: [
        { x: 340, y: 540 },
        { x: 600, y: 490 },
        { x: 870, y: 440 },
        { x: 1035, y: 320 },
        { x: 1240, y: 300 },
        { x: 1545, y: 335 },
        { x: 1805, y: 265 },
        { x: 2090, y: 250 }
      ],
      checkpoints: [
        { x: 1240, y: 360 }
      ],
      passengers: [
        { x: 260, y: 600, state: "waiting" }
      ],
      station: { x: 2070, y: 310 },
      beacon: { x: 2230, y: 310 },
      bgGears: [
        { x: 310, y: 480, radius: 74, teeth: 14, speed: 0.25, color: "#9e773c", alpha: 0.35 },
        { x: 1040, y: 540, radius: 110, teeth: 18, speed: -0.18, color: "#7b6240", alpha: 0.32 },
        { x: 1850, y: 280, radius: 92, teeth: 16, speed: 0.22, color: "#4c8f86", alpha: 0.32 }
      ],
      rideGears: [
        { x: 740, y: 400, radius: 58, teeth: 12, speed: 1.7, angle: 0, gapIndex: 9, frozen: false, freezeTimer: 0, freezeDuration: 3.0 }
      ],
      stroboscopes: [
        { x: 645, y: 455, range: 175, gearIndex: 0, cooldown: 0, cooldownDuration: 2.2 }
      ],
      conveyors: [
        { x: 490, y: 550, w: 220, h: 16, speed: 110, dir: 1 }
      ]
    },
    {
      name: "Copper Turbine Hall",
      subtitle: "Crosswind Bridges",
      width: 2750,
      height: 860,
      spawn: { x: 90, y: 600 },
      skyTop: "#141222",
      skyMid: "#2c2235",
      skyBottom: "#5c392c",
      platforms: [
        { x: 0, y: 620, w: 320, h: 240, style: "stone" },
        { x: 400, y: 560, w: 190, h: 42, style: "brass" },
        {
          x: 690,
          y: 520,
          w: 150,
          h: 32,
          style: "kinetic",
          move: { ampX: 75, ampY: 0, speed: 1.35, phase: 0 }
        },
        { x: 960, y: 490, w: 220, h: 46, style: "stone" },
        { x: 1260, y: 560, w: 210, h: 42, style: "brass" },
        { x: 1590, y: 390, w: 200, h: 46, style: "stone" },
        { x: 1880, y: 430, w: 160, h: 42, style: "brass" },
        {
          x: 2120,
          y: 350,
          w: 150,
          h: 32,
          style: "kinetic",
          move: { ampX: 0, ampY: 75, speed: 1.7, phase: 1.2 }
        },
        { x: 2350, y: 300, w: 360, h: 560, style: "stone" }
      ],
      windZones: [
        { x: 450, y: 320, w: 360, h: 210, fx: 540, fy: 0 },
        { x: 1455, y: 200, w: 130, h: 500, fx: 30, fy: -1750 },
        { x: 1790, y: 220, w: 320, h: 200, fx: -320, fy: 0 }
      ],
      hazards: [
        { x: 1030, y: 476, w: 72, h: 14 },
        { x: 1650, y: 376, w: 68, h: 14 }
      ],
      chimes: [
        { x: 250, y: 560 },
        { x: 500, y: 480 },
        { x: 760, y: 430 },
        { x: 1065, y: 400 },
        { x: 1365, y: 495 },
        { x: 1520, y: 280 },
        { x: 1720, y: 320 },
        { x: 2200, y: 235 }
      ],
      checkpoints: [
        { x: 1365, y: 560 }
      ],
      passengers: [
        { x: 200, y: 620, state: "waiting" }
      ],
      station: { x: 2430, y: 300 },
      beacon: { x: 2550, y: 300 },
      bgGears: [
        { x: 520, y: 430, radius: 102, teeth: 18, speed: 0.3, color: "#b96e43", alpha: 0.3 },
        { x: 1200, y: 450, radius: 128, teeth: 20, speed: -0.22, color: "#d4a353", alpha: 0.25 },
        { x: 2020, y: 390, radius: 96, teeth: 16, speed: 0.34, color: "#4ca397", alpha: 0.28 }
      ],
      rideGears: [
        { x: 1140, y: 410, radius: 64, teeth: 12, speed: -2.0, angle: 0, gapIndex: 9, frozen: false, freezeTimer: 0, freezeDuration: 3.0 }
      ],
      stroboscopes: [
        { x: 1030, y: 455, range: 185, gearIndex: 0, cooldown: 0, cooldownDuration: 2.2 }
      ],
      conveyors: [
        { x: 960, y: 490, w: 220, h: 16, speed: 130, dir: 1 }
      ]
    },
    {
      name: "Bellows Gallery",
      subtitle: "Twin Conveyors",
      width: 2600,
      height: 880,
      spawn: { x: 90, y: 640 },
      skyTop: "#121828",
      skyMid: "#233447",
      skyBottom: "#594132",
      platforms: [
        { x: 0, y: 660, w: 340, h: 220, style: "stone" },
        { x: 420, y: 610, w: 240, h: 44, style: "brass" },
        { x: 740, y: 540, w: 240, h: 44, style: "stone" },
        { x: 1080, y: 470, w: 220, h: 44, style: "brass" },
        { x: 1410, y: 510, w: 200, h: 44, style: "stone" },
        { x: 1730, y: 390, w: 220, h: 44, style: "brass" },
        {
          x: 2020,
          y: 350,
          w: 150,
          h: 32,
          style: "kinetic",
          move: { ampX: 0, ampY: 80, speed: 1.65, phase: 0.4 }
        },
        { x: 2240, y: 320, w: 340, h: 560, style: "stone" }
      ],
      windZones: [
        { x: 1580, y: 200, w: 140, h: 420, fx: 30, fy: -1720 },
        { x: 640, y: 360, w: 260, h: 160, fx: -280, fy: 0 }
      ],
      hazards: [
        { x: 1160, y: 456, w: 68, h: 14 },
        { x: 1810, y: 376, w: 68, h: 14 }
      ],
      chimes: [
        { x: 280, y: 600 },
        { x: 540, y: 550 },
        { x: 860, y: 480 },
        { x: 1190, y: 390 },
        { x: 1510, y: 450 },
        { x: 1650, y: 290 },
        { x: 1840, y: 310 },
        { x: 2300, y: 260 }
      ],
      checkpoints: [
        { x: 1490, y: 510 }
      ],
      passengers: [
        { x: 210, y: 660, state: "waiting" }
      ],
      station: { x: 2320, y: 320 },
      beacon: { x: 2450, y: 320 },
      bgGears: [
        { x: 560, y: 480, radius: 94, teeth: 16, speed: 0.32, color: "#b96e43", alpha: 0.28 },
        { x: 1400, y: 380, radius: 118, teeth: 20, speed: -0.26, color: "#d4a353", alpha: 0.26 }
      ],
      rideGears: [
        { x: 1020, y: 400, radius: 60, teeth: 12, speed: 2.2, angle: 0, gapIndex: 9, frozen: false, freezeTimer: 0, freezeDuration: 3.0 }
      ],
      stroboscopes: [
        { x: 920, y: 495, range: 185, gearIndex: 0, cooldown: 0, cooldownDuration: 2.1 }
      ],
      conveyors: [
        { x: 420, y: 610, w: 240, h: 16, speed: 140, dir: 1 },
        { x: 740, y: 540, w: 240, h: 16, speed: 145, dir: -1 }
      ]
    },
    {
      name: "Pendulum Vault",
      subtitle: "High Counterweights",
      width: 2650,
      height: 940,
      spawn: { x: 100, y: 740 },
      skyTop: "#151120",
      skyMid: "#2f2438",
      skyBottom: "#5c4036",
      platforms: [
        { x: 0, y: 760, w: 340, h: 180, style: "stone" },
        { x: 410, y: 680, w: 200, h: 44, style: "brass" },
        {
          x: 690,
          y: 620,
          w: 150,
          h: 32,
          style: "kinetic",
          move: { ampX: 85, ampY: 0, speed: 1.55, phase: 0 }
        },
        { x: 950, y: 560, w: 230, h: 44, style: "stone" },
        { x: 1260, y: 470, w: 220, h: 44, style: "brass" },
        { x: 1580, y: 400, w: 210, h: 44, style: "stone" },
        {
          x: 1880,
          y: 350,
          w: 150,
          h: 32,
          style: "kinetic",
          move: { ampX: 0, ampY: 90, speed: 1.8, phase: 0.9 }
        },
        { x: 2120, y: 290, w: 480, h: 650, style: "stone" }
      ],
      windZones: [
        { x: 1170, y: 260, w: 110, h: 360, fx: 40, fy: -1760 },
        { x: 1470, y: 200, w: 120, h: 340, fx: 30, fy: -1720 },
        { x: 640, y: 430, w: 300, h: 160, fx: 420, fy: 0 }
      ],
      hazards: [
        { x: 1020, y: 546, w: 72, h: 14 },
        { x: 1650, y: 386, w: 68, h: 14 }
      ],
      chimes: [
        { x: 260, y: 700 },
        { x: 510, y: 620 },
        { x: 760, y: 540 },
        { x: 1065, y: 470 },
        { x: 1365, y: 400 },
        { x: 1530, y: 290 },
        { x: 1685, y: 320 },
        { x: 2210, y: 230 }
      ],
      checkpoints: [
        { x: 1360, y: 470 }
      ],
      passengers: [
        { x: 210, y: 760, state: "waiting" }
      ],
      station: { x: 2240, y: 290 },
      beacon: { x: 2410, y: 290 },
      bgGears: [
        { x: 610, y: 540, radius: 112, teeth: 18, speed: 0.34, color: "#d4a353", alpha: 0.25 },
        { x: 1380, y: 360, radius: 124, teeth: 20, speed: -0.3, color: "#4ca397", alpha: 0.27 }
      ],
      rideGears: [
        { x: 1160, y: 440, radius: 62, teeth: 12, speed: -2.4, angle: 0, gapIndex: 9, frozen: false, freezeTimer: 0, freezeDuration: 3.0 }
      ],
      stroboscopes: [
        { x: 1040, y: 515, range: 190, gearIndex: 0, cooldown: 0, cooldownDuration: 2.0 }
      ],
      conveyors: [
        { x: 950, y: 560, w: 230, h: 16, speed: 155, dir: -1 },
        { x: 1260, y: 470, w: 220, h: 16, speed: 155, dir: 1 }
      ]
    },
    {
      name: "Grand Wind Spire",
      subtitle: "Final Ascent",
      width: 2250,
      height: 1120,
      spawn: { x: 110, y: 920 },
      skyTop: "#0b141e",
      skyMid: "#1a303b",
      skyBottom: "#2f4c49",
      platforms: [
        { x: 0, y: 940, w: 360, h: 180, style: "stone" },
        { x: 430, y: 840, w: 200, h: 44, style: "brass" },
        { x: 700, y: 740, w: 190, h: 44, style: "stone" },
        {
          x: 960,
          y: 660,
          w: 150,
          h: 32,
          style: "kinetic",
          move: { ampX: 0, ampY: 95, speed: 1.5, phase: 0 }
        },
        { x: 1190, y: 560, w: 240, h: 46, style: "brass" },
        { x: 910, y: 430, w: 210, h: 44, style: "stone" },
        { x: 600, y: 330, w: 220, h: 44, style: "brass" },
        {
          x: 920,
          y: 250,
          w: 160,
          h: 32,
          style: "kinetic",
          move: { ampX: 90, ampY: 0, speed: 1.65, phase: 0.6 }
        },
        { x: 1260, y: 240, w: 200, h: 44, style: "stone" },
        { x: 1560, y: 210, w: 460, h: 920, style: "stone" }
      ],
      windZones: [
        { x: 350, y: 560, w: 120, h: 420, fx: 20, fy: -1720 },
        { x: 1410, y: 300, w: 130, h: 350, fx: -180, fy: -1750 },
        { x: 520, y: 120, w: 130, h: 320, fx: 160, fy: -1650 },
        { x: 1120, y: 80, w: 340, h: 150, fx: 490, fy: 0 }
      ],
      hazards: [
        { x: 760, y: 726, w: 68, h: 14 },
        { x: 1270, y: 546, w: 72, h: 14 }
      ],
      chimes: [
        { x: 390, y: 700 },
        { x: 530, y: 780 },
        { x: 790, y: 650 },
        { x: 1035, y: 520 },
        { x: 1310, y: 470 },
        { x: 1015, y: 365 },
        { x: 700, y: 265 },
        { x: 1360, y: 175 }
      ],
      checkpoints: [
        { x: 1210, y: 560 },
        { x: 710, y: 330 }
      ],
      passengers: [
        { x: 250, y: 940, state: "waiting" }
      ],
      station: { x: 1680, y: 210 },
      beacon: { x: 1840, y: 210 },
      bgGears: [
        { x: 640, y: 640, radius: 130, teeth: 20, speed: 0.22, color: "#4ca397", alpha: 0.26 },
        { x: 1320, y: 420, radius: 112, teeth: 18, speed: -0.28, color: "#d4a353", alpha: 0.28 },
        { x: 1700, y: 260, radius: 140, teeth: 22, speed: 0.18, color: "#b96e43", alpha: 0.26 }
      ],
      rideGears: [
        { x: 860, y: 580, radius: 62, teeth: 12, speed: 2.6, angle: 0, gapIndex: 9, frozen: false, freezeTimer: 0, freezeDuration: 3.0 }
      ],
      stroboscopes: [
        { x: 760, y: 690, range: 190, gearIndex: 0, cooldown: 0, cooldownDuration: 1.9 }
      ],
      conveyors: [
        { x: 700, y: 740, w: 190, h: 16, speed: 165, dir: -1 },
        { x: 1190, y: 560, w: 240, h: 16, speed: 165, dir: 1 }
      ]
    }
  ];

  function count() {
    return RAW_LEVELS.length;
  }

  function load(index) {
    const raw = RAW_LEVELS[index % RAW_LEVELS.length];
    return {
      index: index % RAW_LEVELS.length,
      name: raw.name,
      subtitle: raw.subtitle,
      width: raw.width,
      height: raw.height,
      spawn: { ...raw.spawn },
      skyTop: raw.skyTop,
      skyMid: raw.skyMid,
      skyBottom: raw.skyBottom,
      platforms: raw.platforms.map(clonePlatform),
      windZones: raw.windZones.map((z) => ({ ...z })),
      hazards: raw.hazards.map((h) => ({ ...h })),
      chimes: raw.chimes.map((c) => ({ ...c, collected: false })),
      checkpoints: raw.checkpoints.map((cp) => ({ ...cp, active: false })),
      passengers: (raw.passengers || []).map((p) => ({ ...p, state: "waiting" })),
      station: raw.station ? { ...raw.station } : null,
      beacon: { ...raw.beacon },
      bgGears: raw.bgGears.map((g) => ({ ...g })),
      rideGears: (raw.rideGears || []).map((g) => ({ ...g })),
      stroboscopes: (raw.stroboscopes || []).map((s) => ({ ...s })),
      conveyors: (raw.conveyors || []).map((c) => ({ ...c }))
    };
  }

  return { count, load };
})();
