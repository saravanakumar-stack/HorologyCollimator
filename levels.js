// Horology Collimator - 4 Handcrafted Progressive Levels
// Normalized coordinate space: pocketwatch inner dial center is (0, 0), radius ~260.
// Angles in degrees: 0 = right (+x), 90 = down (+y), 180 = left (-x), -90 = up (-y).
// Collimator slit modes: 'wide' (divergent, cannot lock aperture), 'collimated' (narrow parallel beam, locks!).

window.HOROLOGY_LEVELS = [
  {
    roman: "I",
    name: "Introduction Collimation",
    timeLimit: 120,
    gearSpeedMult: 1.0,
    hint: "Level 1 — Click the two-node brass collimator to narrow the beam into parallel rays aimed at the target aperture.",
    fact: "<strong>Introduction to Collimation:</strong> A collimator narrows divergent light rays into parallel beams. In antique horology, an <em>anchor escapement</em> uses two jewelled pallets to regulate energy cleanly without hazard.",
    emitters: [
      { id: "e1", x: -185, y: 0, angle: 0, color: "#78f2ff" }
    ],
    collimators: [
      {
        id: "c1",
        x: -15,
        y: 0,
        nodes: 2,
        state: 0,
        states: [
          { angle: -25, slit: "wide" },
          { angle: 0, slit: "collimated" },
          { angle: 25, slit: "wide" },
          { angle: 0, slit: "wide" }
        ]
      }
    ],
    conveyors: [],
    hazards: [],
    targets: [
      { id: "t1", x: 185, y: 0, acceptAngle: 0, color: "#78f2ff" }
    ]
  },
  {
    roman: "II",
    name: "Mechanical Reversal",
    timeLimit: 140,
    gearSpeedMult: 1.25,
    hint: "Level 2 — Every 3rd collimator activation reverses the active conveyor! Narrow the beam while avoiding the slipping mainspring.",
    fact: "<strong>Mechanical Reversal:</strong> Every third escapement activation trips the ratchet lever and reverses adjacent conveyor tracks. Avoid letting the beam cross the slipping blued-steel mainspring coil.",
    emitters: [
      { id: "e1", x: -185, y: -60, angle: 0, color: "#ffd46a" }
    ],
    collimators: [
      {
        id: "c1",
        x: -55,
        y: -60,
        nodes: 3,
        state: 0,
        states: [
          { angle: 0, slit: "wide" },
          { angle: 90, slit: "collimated" },
          { angle: -35, slit: "wide" }
        ]
      },
      {
        id: "c2",
        x: -55,
        y: 75,
        nodes: 3,
        state: 0,
        states: [
          { angle: 45, slit: "wide" },
          { angle: 0, slit: "wide" },
          { angle: 0, slit: "collimated" }
        ]
      }
    ],
    conveyors: [
      { id: "cv1", x1: -125, y1: -130, x2: 125, y2: -130, dir: 1, speed: 46, width: 22 },
      { id: "cv2", x1: -125, y1: 145, x2: 125, y2: 145, dir: -1, speed: 46, width: 20 }
    ],
    hazards: [
      { id: "h1", x: 65, y: -60, baseX: 65, baseY: -60, radius: 24, ampX: 38, ampY: 16, speed: 1.55, phase: 0 }
    ],
    targets: [
      { id: "t1", x: 185, y: 75, acceptAngle: 0, color: "#ffd46a" }
    ]
  },
  {
    roman: "III",
    name: "Gear Interlock",
    timeLimit: 160,
    gearSpeedMult: 1.85,
    hint: "Level 3 — Align both beams through the interconnected collimators into the twin ruby apertures. Watch the small moving hazards!",
    fact: "<strong>Gear Interlock:</strong> As the gear train speeds up, interconnected collimators must stay synchronized so multiple parallel rays lock into their matching ruby apertures simultaneously.",
    emitters: [
      { id: "e1", x: -185, y: -90, angle: 0, color: "#78f2ff" },
      { id: "e2", x: -185, y: 90, angle: 0, color: "#ffd46a" }
    ],
    collimators: [
      {
        id: "c1",
        x: -60,
        y: -90,
        nodes: 3,
        state: 0,
        states: [
          { angle: 30, slit: "wide" },
          { angle: 0, slit: "collimated" },
          { angle: 90, slit: "collimated" }
        ]
      },
      {
        id: "c2",
        x: 65,
        y: -90,
        nodes: 2,
        state: 0,
        states: [
          { angle: -30, slit: "wide" },
          { angle: 0, slit: "collimated" },
          { angle: 90, slit: "wide" }
        ]
      },
      {
        id: "c3",
        x: -10,
        y: 90,
        nodes: 3,
        state: 0,
        states: [
          { angle: -25, slit: "wide" },
          { angle: 0, slit: "wide" },
          { angle: 0, slit: "collimated" }
        ]
      }
    ],
    conveyors: [
      { id: "cv1", x1: -120, y1: 0, x2: 120, y2: 0, dir: 1, speed: 60, width: 20 }
    ],
    hazards: [
      { id: "h1", x: 15, y: 0, baseX: 15, baseY: 0, radius: 18, ampX: 78, ampY: 0, speed: 1.75, phase: 0 },
      { id: "h2", x: 125, y: 0, baseX: 125, baseY: 0, radius: 16, ampX: 0, ampY: 42, speed: 2.0, phase: 1.4 }
    ],
    targets: [
      { id: "t1", x: 185, y: -90, acceptAngle: 0, color: "#78f2ff" },
      { id: "t2", x: 185, y: 90, acceptAngle: 0, color: "#ffd46a" }
    ]
  },
  {
    roman: "IV",
    name: "Master Horology Challenge",
    timeLimit: 180,
    gearSpeedMult: 2.4,
    hint: "Level 4 — Final challenge! Synchronize all four collimators, rapid conveyor reversals, and small slipping mainspring hazards.",
    fact: "<strong>Master Horology:</strong> Grand complication pocketwatches unite high-speed gear trains, rapid reversing ratchets, and razor-tight optical tolerances. Precise timing completes the master calibre.",
    emitters: [
      { id: "e1", x: -185, y: -110, angle: 0, color: "#78f2ff" },
      { id: "e2", x: -185, y: 110, angle: 0, color: "#ffd46a" }
    ],
    collimators: [
      {
        id: "c1",
        x: -70,
        y: -110,
        nodes: 3,
        state: 0,
        states: [
          { angle: 40, slit: "wide" },
          { angle: 0, slit: "collimated" },
          { angle: 90, slit: "collimated" }
        ]
      },
      {
        id: "c2",
        x: 60,
        y: -110,
        nodes: 2,
        state: 0,
        states: [
          { angle: 90, slit: "wide" },
          { angle: 0, slit: "collimated" },
          { angle: -35, slit: "wide" }
        ]
      },
      {
        id: "c3",
        x: -70,
        y: 110,
        nodes: 3,
        state: 0,
        states: [
          { angle: -40, slit: "wide" },
          { angle: 0, slit: "wide" },
          { angle: 0, slit: "collimated" }
        ]
      },
      {
        id: "c4",
        x: 60,
        y: 110,
        nodes: 2,
        state: 0,
        states: [
          { angle: -90, slit: "wide" },
          { angle: 0, slit: "collimated" },
          { angle: 35, slit: "wide" }
        ]
      }
    ],
    conveyors: [
      { id: "cv1", x1: -130, y1: -28, x2: 130, y2: -28, dir: 1, speed: 78, width: 18 },
      { id: "cv2", x1: -130, y1: 28, x2: 130, y2: 28, dir: -1, speed: 78, width: 18 }
    ],
    hazards: [
      { id: "h1", x: 0, y: -28, baseX: 0, baseY: -28, radius: 16, ampX: 85, ampY: 0, speed: 2.1, phase: 0 },
      { id: "h2", x: 0, y: 28, baseX: 0, baseY: 28, radius: 16, ampX: 85, ampY: 0, speed: 2.1, phase: Math.PI },
      { id: "h3", x: 120, y: 0, baseX: 120, baseY: 0, radius: 14, ampX: 0, ampY: 62, speed: 2.35, phase: 0.9 }
    ],
    targets: [
      { id: "t1", x: 185, y: -110, acceptAngle: 0, color: "#78f2ff" },
      { id: "t2", x: 185, y: 110, acceptAngle: 0, color: "#ffd46a" }
    ]
  }
];
