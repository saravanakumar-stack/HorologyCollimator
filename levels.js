// Normalized coordinate space: pocketwatch inner dial center is (0, 0), radius ~260.
// Angles in degrees: 0 = right (+x), 90 = down (+y), 180 = left (-x), -90 = up (-y).
// Collimator slit modes: 'wide' (divergent, cannot lock aperture), 'collimated' (narrow parallel beam, locks!).
// Clicking a collimator cycles its state index (angle & slit width).

window.HOROLOGY_LEVELS = [
  {
    roman: "I",
    name: "The Anchor Slit",
    timeLimit: 120,
    hint: "Click the brass collimator to narrow the beam into parallel rays aimed at the ruby aperture.",
    fact: "<strong>Optical Collimation:</strong> A collimator narrows divergent light rays into parallel beams. In antique horology, an <em>anchor escapement</em> uses two jewelled pallets to regulate energy one precise impulse at a time.",
    emitters: [
      { id: "e1", x: -185, y: 0, angle: 0, color: "#78f2ff" }
    ],
    collimators: [
      {
        id: "c1",
        x: -20,
        y: 0,
        nodes: 2,
        state: 0,
        states: [
          { angle: -30, slit: "wide" },
          { angle: 0, slit: "collimated" },
          { angle: 30, slit: "wide" },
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
    name: "Twin-Pallet Bridge",
    timeLimit: 135,
    hint: "Use both escapement collimators to steer and narrow the beam around the slipping mainspring.",
    fact: "<strong>Mainspring Torque:</strong> The coiled steel mainspring stores mechanical energy. If a spring slips unevenly, its sudden impulse disturbs the gear train—just like optical scatter disrupts a collimated ray.",
    emitters: [
      { id: "e1", x: -185, y: -90, angle: 0, color: "#ffd46a" }
    ],
    collimators: [
      {
        id: "c1",
        x: -20,
        y: -90,
        nodes: 2,
        state: 0,
        states: [
          { angle: 0, slit: "wide" },
          { angle: 90, slit: "collimated" },
          { angle: 45, slit: "wide" }
        ]
      },
      {
        id: "c2",
        x: -20,
        y: 95,
        nodes: 2,
        state: 0,
        states: [
          { angle: 90, slit: "wide" },
          { angle: 0, slit: "wide" },
          { angle: 0, slit: "collimated" }
        ]
      }
    ],
    conveyors: [],
    hazards: [
      { id: "h1", x: 75, y: -90, baseX: 75, baseY: -90, radius: 30, ampX: 0, ampY: 16, speed: 1.5, phase: 0 }
    ],
    targets: [
      { id: "t1", x: 185, y: 95, acceptAngle: 0, color: "#ffd46a" }
    ]
  },
  {
    roman: "III",
    name: "The Ratchet Reversal",
    timeLimit: 150,
    hint: "Every 3rd collimator activation reverses the conveyor belt carrying the upper aperture!",
    fact: "<strong>Reversing Ratchet:</strong> Horological ratchets prevent backward winding. In this calibre, every 3rd escapement impulse trips a reversing lever that flips the adjacent conveyor belt's direction.",
    emitters: [
      { id: "e1", x: -185, y: 0, angle: 0, color: "#78f2ff" }
    ],
    collimators: [
      {
        id: "c1",
        x: -60,
        y: 0,
        nodes: 3,
        state: 0,
        states: [
          { angle: -35, slit: "wide" },
          { angle: 0, slit: "collimated" },
          { angle: -90, slit: "collimated" }
        ]
      },
      {
        id: "c2",
        x: 65,
        y: 0,
        nodes: 2,
        state: 0,
        states: [
          { angle: 90, slit: "wide" },
          { angle: 0, slit: "collimated" },
          { angle: 0, slit: "wide" }
        ]
      }
    ],
    conveyors: [
      { id: "cv1", x1: -120, y1: -135, x2: 120, y2: -135, dir: 1, speed: 38, carrierId: "c1_ghost", width: 22 }
    ],
    hazards: [
      { id: "h1", x: 115, y: 80, baseX: 115, baseY: 80, radius: 28, ampX: 35, ampY: 0, speed: 1.35, phase: 0.4 }
    ],
    targets: [
      { id: "t1", x: 185, y: 0, acceptAngle: 0, color: "#78f2ff" }
    ]
  },
  {
    roman: "IV",
    name: "Dual-Beam Observatory",
    timeLimit: 165,
    hint: "Align both the cyan and amber parallel beams into their matching ruby apertures simultaneously.",
    fact: "<strong>Parallel Rays:</strong> Astronomical regulators and pocketwatch chronometers rely on tight alignment tolerances. When two independent beams are collimated, both must hold their phase angle to lock the movement.",
    emitters: [
      { id: "e1", x: -185, y: -85, angle: 0, color: "#78f2ff" },
      { id: "e2", x: -185, y: 85, angle: 0, color: "#ffd46a" }
    ],
    collimators: [
      {
        id: "c1",
        x: -35,
        y: -85,
        nodes: 3,
        state: 0,
        states: [
          { angle: 30, slit: "wide" },
          { angle: 0, slit: "wide" },
          { angle: 0, slit: "collimated" }
        ]
      },
      {
        id: "c2",
        x: -35,
        y: 85,
        nodes: 3,
        state: 0,
        states: [
          { angle: -30, slit: "wide" },
          { angle: 0, slit: "collimated" },
          { angle: 25, slit: "wide" }
        ]
      }
    ],
    conveyors: [
      { id: "cv1", x1: -110, y1: 0, x2: 110, y2: 0, dir: 1, speed: 46, width: 20 }
    ],
    hazards: [
      { id: "h1", x: 55, y: 0, baseX: 55, baseY: 0, radius: 30, ampX: 70, ampY: 0, speed: 1.1, phase: 0 }
    ],
    targets: [
      { id: "t1", x: 185, y: -85, acceptAngle: 0, color: "#78f2ff" },
      { id: "t2", x: 185, y: 85, acceptAngle: 0, color: "#ffd46a" }
    ]
  },
  {
    roman: "V",
    name: "Grand Complication",
    timeLimit: 180,
    hint: "Master calibre! Narrow all three escapement collimators and avoid both slipping mainsprings.",
    fact: "<strong>Grand Complication:</strong> Pocketwatches combining multiple interlocking mechanisms are called <em>complications</em>. Precise escapement timing, hazard clearance, and optical collimation unite to complete the calibre.",
    emitters: [
      { id: "e1", x: -185, y: -110, angle: 0, color: "#78f2ff" },
      { id: "e2", x: -185, y: 110, angle: 0, color: "#ffd46a" }
    ],
    collimators: [
      {
        id: "c1",
        x: -50,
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
        x: -50,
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
        id: "c3",
        x: 75,
        y: -110,
        nodes: 2,
        state: 0,
        states: [
          { angle: 90, slit: "wide" },
          { angle: 0, slit: "collimated" },
          { angle: -45, slit: "wide" }
        ]
      }
    ],
    conveyors: [
      { id: "cv1", x1: -120, y1: -20, x2: 120, y2: -20, dir: 1, speed: 52, width: 18 },
      { id: "cv2", x1: -120, y1: 36, x2: 120, y2: 36, dir: -1, speed: 52, width: 18 }
    ],
    hazards: [
      { id: "h1", x: 10, y: -20, baseX: 10, baseY: -20, radius: 26, ampX: 60, ampY: 0, speed: 1.25, phase: 0 },
      { id: "h2", x: 10, y: 36, baseX: 10, baseY: 36, radius: 26, ampX: 60, ampY: 0, speed: 1.25, phase: Math.PI }
    ],
    targets: [
      { id: "t1", x: 185, y: -110, acceptAngle: 0, color: "#78f2ff" },
      { id: "t2", x: 185, y: 110, acceptAngle: 0, color: "#ffd46a" }
    ]
  }
];
