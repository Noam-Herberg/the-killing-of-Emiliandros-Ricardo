// Tactical dataslate maps: one battle room per location.
// Positions are percentages of the map: x and y run 0-100.
// rect: [x, y, width, height]   ellipse: [centreX, centreY, radiusX, radiusY]
// poly: "x,y x,y ..."           line: [x1, y1, x2, y2]
// kind: floor (room outline), feature (flat scenery), cover (blocks shots), hazard, exit.
// at: [x, y] moves a label off the centre of its shape. tone picks an accent colour from styles.css.
// Zones with locked: true show numbered tabs until the GM code is entered.
// Key cover uses whole grid cells. Leave angled and decorative terrain freeform.
const gridColumns = 40;
const gridRows = 20;
function coverCells(col, row, width, height) {
  return [col * 100 / gridColumns, row * 100 / gridRows, width * 100 / gridColumns, height * 100 / gridRows];
}

function pillar(col, row) {
  return { kind: "cover", ellipse: [(col + .5) * 100 / gridColumns, (row + .5) * 100 / gridRows,
    50 / gridColumns, 50 / gridRows] };
}

const dataslateZones = [
  {
    id: "drusus",
    name: "Saint Drusus Memorial Hospital",
    tab: "Saint Drusus",
    kicker: "Morgue // hospital basement B2",
    layer: "mortuary floor plan",
    terrain: [
      { kind: "floor", poly: "5,10 75,10 75,5 95,5 95,90 68,90 68,95 43,95 43,90 5,90" },
      { kind: "exit", label: "Ward lift", line: [5, 40, 5, 60], at: [10, 50] },
      { kind: "exit", label: "Service corridor", line: [50, 95, 61, 95], at: [55.5, 90] },
      { kind: "exit", label: "Cold store", line: [95, 20, 95, 35], at: [89, 27.5] },
      { kind: "cover", label: "Intake", rect: coverCells(5, 4, 5, 2) },
      { kind: "cover", rect: coverCells(9, 6, 1, 2) },
      { kind: "cover", tone: "cold", label: "Body drawers", rect: coverCells(13, 2, 13, 2) },
      { kind: "cover", tone: "cold", rect: [76, 6, 15, 8] },
      { kind: "cover", label: "Autopsy", rect: coverCells(14, 6, 4, 2) },
      { kind: "cover", rect: coverCells(14, 12, 4, 2) },
      { kind: "cover", label: "Gurney", poly: "15,69 23,63 24,69 16,75", at: [19.5, 80] },
      { kind: "cover", label: "Wash station", rect: coverCells(12, 16, 5, 2) },
      { kind: "feature", tone: "cold", rect: [55, 33, 21, 33] },
      { kind: "cover", tone: "gold", rect: coverCells(24, 9, 4, 2) },
      { label: "Ricardo’s body", at: [65.5, 40] },
      { kind: "body", ellipse: [62.8, 49.5, 0.68, 1.35] },
      { kind: "body", poly: "63.7,48 65,47 69,49 69,50 65,52 63.7,51" },
      { kind: "cover", label: "Instruments", rect: coverCells(32, 9, 4, 1), at: [85, 58] },
      { kind: "cover", tone: "cold", label: "Refrigeration", rect: coverCells(29, 16, 8, 2) },
      { kind: "hazard", tone: "hot", ellipse: [74, 75, 4.2, 3.5] },
      { label: "Coolant leak", at: [74, 68] }
    ]
  },
  {
    id: "viper-pit",
    name: "The Viper Pit",
    tab: "Viper Pit",
    kicker: "Underhive // the fighting pit",
    layer: "informant sketch",
    locked: true,
    objective: { x: 84, y: 49, label: "Boss's throne" },
    terrain: [
      { kind: "floor", poly: "5,17 13,8 87,8 95,18 95,83 86,93 13,93 5,84" },
      { kind: "exit", label: "Street gate", line: [5, 41, 5, 61], at: [10, 51] },
      { kind: "exit", label: "Back way out", line: [73, 8, 83, 8], at: [78, 13] },
      { kind: "cover", poly: "31,43 37,38 38.5,43 32.5,48" },
      { kind: "cover", poly: "52,39 57,45 55,49 50,43" },
      { kind: "cover", poly: "34,63 41,61 42,67 35,70" },
      { kind: "cover", rect: coverCells(22, 13, 3, 1) },
      { label: "Scrap", at: [38.5, 60] },
      { kind: "cover", label: "Bleachers", rect: coverCells(11, 2, 13, 2) },
      { kind: "cover", label: "Bleachers", rect: coverCells(11, 16, 13, 2) },
      { kind: "feature", tone: "gold", poly: "76,31 93,31 93,71 76,71 73,51" },
      { kind: "cover", rect: coverCells(28, 6, 1, 3) },
      { kind: "cover", rect: coverCells(28, 11, 1, 3) },
      { label: "Sandbags", at: [69, 27] },
      { kind: "cover", tone: "toxic", label: "Obscura crates", rect: [75, 77, 12, 11] },
      { kind: "cover", tone: "toxic", rect: [70, 81, 4, 8] },
      { kind: "cover", rect: coverCells(6, 7, 1, 2) },
      { kind: "cover", rect: coverCells(6, 11, 1, 2) },
      { kind: "hazard", ellipse: [18, 21, 1.6, 3.8] },
      { label: "Burning drum", at: [18, 29] },
      { kind: "hazard", ellipse: [18, 80, 1.6, 3.8] },
      { label: "Burning drum", at: [18, 88] }
    ]
  },
  {
    id: "rl28",
    name: "Research Facility RL28",
    tab: "Facility RL28",
    kicker: "Mechanicus annex // the containment chamber",
    layer: "machine-spirit schematic",
    locked: true,
    terrain: [
      { kind: "floor", poly: "14,8 86,8 95,25 95,77 86,93 14,93 5,77 5,25" },
      { kind: "exit", label: "Blast door", line: [5, 41, 5, 61], at: [11, 36] },
      { kind: "exit", label: "Service hatch", line: [44, 93, 56, 93], at: [50, 88] },
      pillar(15, 5),
      pillar(24, 5),
      pillar(15, 14),
      pillar(24, 14),
      { label: "Warding pylons", at: [50, 25] },
      { kind: "cover", rect: [18, 11, 4, 12] },
      { kind: "cover", rect: [24, 11, 4, 12] },
      { kind: "cover", rect: [30, 11, 4, 12] },
      { label: "Servitor cradles", at: [26, 28] },
      { kind: "cover", tone: "cold", label: "Cogitator bank", rect: [66, 10, 17, 9] },
      { kind: "cover", rect: coverCells(7, 7, 1, 2) },
      { kind: "cover", rect: coverCells(7, 11, 1, 2) },
      { kind: "cover", label: "Surgical slab", rect: coverCells(7, 15, 5, 2) },
      { kind: "cover", poly: "46,55 52,51 53,56 47,60" },
      { label: "Trolley", at: [49, 65] },
      { kind: "cover", label: "Workbench", rect: coverCells(28, 6, 5, 2) },
      { kind: "cover", tone: "cold", ellipse: [69, 81, 2, 4.8] },
      { kind: "cover", tone: "cold", ellipse: [75, 81, 2, 4.8] },
      { kind: "cover", tone: "cold", ellipse: [81, 81, 2, 4.8] },
      { label: "Specimen tanks", at: [75, 72.5] }
    ]
  },
  {
    id: "hand-hq",
    name: "Hand HQ",
    tab: "Hand HQ",
    kicker: "Securitor precinct // the evidence lockup",
    layer: "precinct floorplan",
    locked: true,
    objective: { x: 82, y: 27, label: "Sealed evidence" },
    terrain: [
      { kind: "floor", poly: "5,8 95,8 95,93 5,93" },
      { kind: "exit", label: "Precinct hall", line: [5, 41, 5, 61], at: [10.5, 35] },
      { kind: "exit", label: "Loading dock", line: [95, 64, 95, 84], at: [89.5, 59] },
      { kind: "cover", label: "Duty counter", rect: coverCells(5, 8, 1, 4), at: [13.5, 65] },
      { kind: "cover", rect: coverCells(9, 3, 9, 1) },
      { kind: "cover", rect: coverCells(9, 7, 9, 1) },
      { label: "Evidence racks", at: [33.5, 30] },
      { kind: "cover", rect: coverCells(9, 12, 9, 1) },
      { kind: "cover", rect: coverCells(9, 16, 9, 1) },
      { label: "Evidence racks", at: [33.5, 72] },
      { kind: "hazard", rect: [52, 8, 9, 12] },
      { label: "Incinerator", at: [56.5, 25] },
      { kind: "feature", tone: "gold", rect: [71, 12, 21, 36] },
      { kind: "cover", rect: [71, 12, 0.8, 11] },
      { kind: "cover", rect: [71, 37, 0.8, 11] },
      { kind: "cover", rect: [71, 47, 21, 2] },
      { label: "Wire cage", at: [82, 42] },
      { kind: "cover", label: "Sergeant's desk", rect: coverCells(21, 8, 5, 3) },
      { kind: "cover", poly: "61,63 68,58 70,63 63,68" },
      { label: "Tipped table", at: [66, 72] },
      { kind: "cover", label: "Gun lockers", rect: coverCells(20, 17, 6, 1) },
      { kind: "cover", poly: "73,81 78,79 79,87 74,89" },
      { kind: "cover", rect: [79, 82, 5, 8] }
    ]
  },
  {
    id: "observatory",
    name: "Observatory of the Open Eye",
    tab: "The Observatory",
    kicker: "Upper spire // beneath the great dome",
    layer: "celestial chart",
    locked: true,
    objective: { x: 50, y: 49, label: "Ritual circle" },
    terrain: [
      { kind: "floor", ellipse: [50, 50.5, 45, 43] },
      { kind: "exit", label: "Grand stair", line: [44, 93.3, 56, 93.3], at: [50, 88] },
      { kind: "exit", label: "Balcony", line: [45, 7.7, 55, 7.7], at: [50, 13] },
      { kind: "feature", ellipse: [50, 50.5, 16, 32] },
      { kind: "cover", poly: "60,68 65,63 67,67 62,73" },
      pillar(8, 7),
      pillar(8, 12),
      pillar(31, 7),
      pillar(31, 12),
      pillar(14, 4),
      pillar(25, 4),
      pillar(14, 15),
      pillar(25, 15),
      { label: "Columns", at: [22, 44] },
      { kind: "cover", tone: "cold", poly: "68,22 71,16 84,28 82,34" },
      { label: "Great telescope", at: [72, 32] },
      { kind: "cover", poly: "20,72 29,80 27.5,85 18.5,77" },
      { label: "Upturned table", at: [30, 74] },
      { kind: "cover", label: "Star charts", rect: coverCells(4, 9, 1, 2), at: [12, 62] },
      { kind: "cover", label: "Defaced saint", rect: coverCells(35, 9, 1, 2), at: [87, 61] },
      { kind: "hazard", ellipse: [28, 25, 1.3, 3.1] },
      { label: "Brazier", at: [28, 32] },
      { kind: "hazard", ellipse: [73, 75, 1.3, 3.1] },
      { label: "Brazier", at: [73, 82] }
    ]
  }
];
