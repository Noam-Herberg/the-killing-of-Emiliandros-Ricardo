// Tactical dataslate maps. All positions are percentages of the map: x and y run 0-100.
// rect: [x, y, width, height]   ellipse: [centreX, centreY, radiusX, radiusY]   poly: "x,y x,y ..."
// passage: true draws an unlabelled corridor. tone picks an accent colour from styles.css.
// Zones with locked: true show as ?????? until the GM code is entered.
const dataslateZones = [
  {
    id: "drusus",
    name: "Saint Drusus Memorial Hospital",
    tab: "Saint Drusus",
    kicker: "Mortuary sublevel // provisional survey",
    layer: "architectural survey",
    objective: { x: 51.5, y: 35, label: "Examination bay" },
    rooms: [
      { label: "Mortuary", rect: [8, 13, 34, 40] },
      { label: "Service corridor", rect: [16, 59, 48, 29] },
      { label: "Viewing chapel", rect: [61, 11, 31, 47] },
      { label: "Lift access", rect: [69, 58, 23, 31] }
    ]
  },
  {
    id: "viper-pit",
    name: "The Viper Pit",
    tab: "Viper Pit",
    kicker: "Underhive // gang headquarters",
    layer: "informant sketch",
    locked: true,
    objective: { x: 80, y: 46, label: "Boss's den" },
    rooms: [
      { passage: true, rect: [18, 46, 9, 9] },
      { passage: true, rect: [57, 46, 9, 9] },
      { passage: true, rect: [37, 22, 7, 7] },
      { passage: true, rect: [37, 73, 7, 7] },
      { label: "Street gate", rect: [4, 38, 14, 25] },
      { label: "Fighting pit", ellipse: [42, 50.5, 17, 23], tone: "hot" },
      { label: "Obscura den", at: [28, 15], poly: "8,8 52,8 48,22 24,22 8,30", tone: "toxic" },
      { label: "Stash room", poly: "62,8 94,8 94,28 68,28" },
      { label: "", poly: "66,34 90,34 94,40 94,62 90,68 66,68", tone: "gold" },
      { label: "Holding cells", poly: "68,75 94,75 94,93 62,93" },
      { label: "Bunks", at: [28, 86.5], poly: "8,70 24,80 50,80 54,93 8,93" }
    ]
  },
  {
    id: "rl28",
    name: "Research Facility RL28",
    tab: "Facility RL28",
    kicker: "Mechanicus annex // access restricted",
    layer: "machine-spirit schematic",
    locked: true,
    objective: { x: 50, y: 47, label: "Containment vault" },
    rooms: [
      { passage: true, rect: [20, 44, 16, 9] },
      { passage: true, rect: [64, 44, 9, 9] },
      { passage: true, rect: [46.5, 26, 7, 7] },
      { passage: true, rect: [46.5, 65, 7, 8] },
      { label: "Decon lock", rect: [4, 37, 16, 23] },
      { label: "", poly: "43,31 57,31 64,48.5 57,66 43,66 36,48.5", tone: "gold" },
      { label: "Laboratorium", rect: [30, 7, 40, 19], tone: "cold" },
      { label: "Servitor bay", rect: [4, 7, 21, 24] },
      { label: "Data-crypt", rect: [75, 7, 21, 24], tone: "cold" },
      { label: "Magos' sanctum", poly: "73,38 90,38 96,48.5 90,60 73,60", tone: "hot" },
      { label: "Generatorum", ellipse: [14.5, 80, 10.5, 14], tone: "hot" },
      { label: "Specimen storage", rect: [30, 73, 40, 20] },
      { label: "Cogitator hall", rect: [75, 67, 21, 26] }
    ]
  },
  {
    id: "hand-hq",
    name: "Hand HQ",
    tab: "Hand HQ",
    kicker: "Securitor precinct // off-registry",
    layer: "precinct floorplan",
    locked: true,
    objective: { x: 82, y: 21, label: "Command office" },
    rooms: [
      { passage: true, rect: [5, 45, 90, 10] },
      { label: "Front desk", rect: [5, 8, 20, 37] },
      { label: "Briefing hall", rect: [25, 8, 26, 37] },
      { label: "Surveillance", rect: [51, 8, 18, 37], tone: "cold" },
      { label: "", rect: [69, 8, 26, 37], tone: "gold" },
      { label: "Motor pool", poly: "5,55 27,55 27,92 11,92 5,84" },
      { label: "Armoury", rect: [27, 55, 16, 37], tone: "hot" },
      { label: "Cells", rect: [43, 55, 17, 37] },
      { label: "Interrogation", rect: [60, 55, 17, 18], tone: "hot" },
      { label: "Cold storage", rect: [60, 73, 17, 19], tone: "cold" },
      { label: "Evidence lockup", poly: "77,55 95,55 95,84 89,92 77,92" }
    ]
  },
  {
    id: "observatory",
    name: "Observatory of the Open Eye",
    tab: "The Observatory",
    kicker: "Upper spire // private society",
    layer: "celestial chart",
    locked: true,
    objective: { x: 50, y: 48, label: "Beneath the eye" },
    rooms: [
      { passage: true, rect: [46.5, 79, 7, 5] },
      { passage: true, rect: [24, 43, 7, 9] },
      { passage: true, rect: [69, 43, 7, 9] },
      { label: "", ellipse: [50, 47, 21, 33] },
      { label: "", poly: "31,47 40,33 50,29 60,33 69,47 60,61 50,65 40,61", tone: "gold" },
      { label: "", ellipse: [50, 47, 8, 13], tone: "hot" },
      { label: "Great dome", at: [50, 21] },
      { label: "Reception", poly: "38,84 62,84 66,96 34,96" },
      { label: "Masquerade hall", poly: "4,34 24,34 24,66 4,66", tone: "gold" },
      { label: "Star archive", poly: "76,34 96,34 96,66 76,66", tone: "cold" },
      { label: "Robing room", poly: "4,7 32,7 24,26 4,26" },
      { label: "Lens gallery", poly: "68,7 96,7 96,26 76,26", tone: "cold" },
      { label: "Private salon", poly: "4,74 24,74 30,93 4,93" },
      { label: "Ritual stores", poly: "76,74 96,74 96,93 70,93", tone: "hot" }
    ]
  }
];
