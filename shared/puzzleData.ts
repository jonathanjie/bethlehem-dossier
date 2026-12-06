import type { StoryDeckId, TrayId } from "./types";

export const SCRIPTS = {
  act1Opening:
    "Desks cleared. Doors barred. An Eastern delegation rode into Jerusalem before dawn asking for a newborn 'King of the Jews.' Verify the claim, pinpoint the village, and log the child's household before midnight. His Majesty intends to go and pay his respects personally.",
  twistDecree:
    "Confirmation received. Cancel the royal escort. Seal the south gate at Bethlehem before first light and station patrols on the Hebron and Jericho roads. Under Crown Security Order Nine, every male child in the district aged two years and under is to be eliminated. No witnesses.",
  act3Briefing:
    "If you're still working for the palace, burn this. If you've read what's under that red wax, listen closely: Malchus's men march at dawn. Warn the Eastern scholars to take another road, and chart the carpenter's family safely onto the Egypt road.",
  closingVictory:
    "They slipped past the south watch an hour before the torches came up the hill. The soldiers searched the guest room and found an empty house. Whatever that boy is, Herod didn't catch him. Tonight, the road to Egypt is dark—and clear."
};

export interface StorySlide {
  title: string;
  location: string;
  image: string;
  caption: string;
}

export const STORY_DECKS: Record<StoryDeckId, StorySlide[]> = {
  INTRO: [
    {
      title: "The Eastern Riders",
      location: "JERUSALEM · FISH GATE · PRE-DAWN, 4 BC",
      image: "/assets/comic-01-eastern-riders.png",
      caption:
        "Parthian scholar-astronomers ride through the Fish Gate under a fierce pre-dawn star, asking one explosive question: 'Where is the one born King of the Jews?'"
    },
    {
      title: "Herod's Intelligence Desk",
      location: "HEROD'S PALACE · WAR ROOM · 4 BC",
      image: "/assets/comic-02-herods-desk.png",
      caption:
        "Desks cleared. Doors barred. King Herod orders his junior analysts to verify the envoy dispatch, locate the village, and log the household—claiming he wishes to go and pay homage."
    }
  ],
  ACT2_DISCOVERY: [
    {
      title: "A King in a Stone Trough",
      location: "BETHLEHEM · ZONE S LOWER TERRACE",
      image: "/assets/comic-03-kataluma-night.png",
      caption:
        "Not a palace rebel or noble heir. Four ledgers converge on a humble Galilean carpenter's newborn resting in a limestone feeding trough—announced first to night-shift shepherds."
    }
  ],
  TWIST_REVEAL: [
    {
      title: "Crown Security Order #9",
      location: "INTERCEPTED ANNEX · SEIZE CHILD AT DAWN",
      image: "/assets/comic-04-twist-red-seal.png",
      caption:
        "Herod never meant to worship. Cancel the royal escort: Malchus's garrison marches at first light to seal Bethlehem and eliminate every male child aged two and under."
    },
    {
      title: "The Midnight Defection",
      location: "PALACE ARCHIVE · HOURS BEFORE DAWN",
      image: "/assets/comic-05-defection.png",
      caption:
        "You sweep the dossier into your satchel and unhood the signal lantern. Tonight you defect—reroute the Eastern scholars away from Jerusalem and guide the family onto the Egypt road."
    }
  ],
  MAGI_SAVED: [
    {
      title: "Beacon on the Tekoa Ridge",
      location: "JUDEAN WILDERNESS · AZIMUTH 105°",
      image: "/assets/comic-06-magi-beacon.png",
      caption:
        "Amber fire flares from Ridge Beacon B-31. Reading your warning signal, the Parthian caravan turns onto the eastern desert pass—leaving Herod's patrols watching empty highways."
    }
  ],
  ESCAPE_VICTORY: [
    {
      title: "Shadows in Wadi Besor",
      location: "SOUTHERN JUDEA · HORA XI",
      image: "/assets/comic-07-flight-to-egypt.png",
      caption:
        "Under silver moonlight, the carpenter leads the grey donkey down the shadowed canyon floor while Malchus's patrol torches sweep the ridge high above—missing them completely."
    },
    {
      title: "The Open Road to Egypt",
      location: "BROOK OF EGYPT · FIRST LIGHT",
      image: "/assets/comic-08-dawn-egypt.png",
      caption:
        "An hour before soldiers search the empty guest room in Bethlehem, the family crosses the desert border into Egypt—funded for exile by gold, frankincense, and myrrh."
    }
  ]
};

export const ACT1_DISPATCHES = [
  { id: "DISP-14", gate: "Ephraim Gate", wax: "Crimson", hour: "Hora III (Night)", weight: 12, glyph: "Crescent" },
  { id: "DISP-29", gate: "Fish Gate", wax: "Ochre", hour: "Hora II (Night)", weight: 9, glyph: "Star-6" },
  { id: "DISP-41", gate: "Dung Gate", wax: "Crimson", hour: "Hora IV (Night)", weight: 12, glyph: "Star-8" },
  { id: "DISP-53", gate: "Fish Gate", wax: "Crimson", hour: "Hora III (Night)", weight: 12, glyph: "Star-8" },
  { id: "DISP-68", gate: "Fish Gate", wax: "Cobalt", hour: "Hora III (Night)", weight: 15, glyph: "Star-8" }
];

export const TRAY_META: Record<
  TrayId,
  {
    name: string;
    shortName: string;
    shape: string;
    guidedBadge: string;
    expectedCode: string;
    pinnedLabel: string;
    hints: [string, string, string];
  }
> = {
  A: {
    name: "Roman Census & Lineage Scroll",
    shortName: "Census",
    shape: "●",
    guidedBadge: "Needs Tray D (Exchange Rate) + Tray C (Overflow Rule)",
    expectedCode: "F-47",
    pinnedLabel: "Folio F-47 · Joseph bar-Hillel (Zone S)",
    hints: [
      "Pair Tray A's Audit Slip with Tray D's Moneychanger Exchange Rate and Tray C's Kataluma Overflow Note.",
      "Convert 24 Roman Denarii ÷ 4 into Tyrian Shekels, then check which Billet Zone post-sunset Galileans were assigned.",
      "24 ÷ 4 = 6 Tyrian Shekels eliminates F-58 & F-63. Post-sunset arrivals go to Zone S, eliminating F-12. Pin F-47."
    ]
  },
  B: {
    name: "Eastern Star-Chart & Prophetic Scrolls",
    shortName: "Astrolabe",
    shape: "★",
    guidedBadge: "Needs Tray A (195° Bethlehem Road Survey)",
    expectedCode: "B-31",
    pinnedLabel: "Beacon B-31 · Azimuth 105° (TA-2)",
    hints: [
      "Pair Tray B's Astrolabe & Scroll of the Scepter with Tray A's Judean Road Survey Margin Note.",
      "Rotate the inner Zodiac ring until LE-5 (Lion) aligns with Tray A's exact Bethlehem Ridge Azimuth (195°), then count 90° counter-clockwise.",
      "195° − 90° = 105°, where TA-2 (Bull) sits directly under Ridge Beacon B-31. Pin B-31."
    ]
  },
  C: {
    name: "Shepherd Watch & Gate/Kataluma Log",
    shortName: "Watch Log",
    shape: "▲",
    guidedBadge: "Needs Tray B (Hebrew Night Watch Bezel)",
    expectedCode: "CAVE-06",
    pinnedLabel: "CAVE-06 · Hora VIII (Lower Terrace)",
    hints: [
      "Pair Tray C's Shepherd Witness Tally & Gate Log with Tray B's Astrolabe Night Watch Conversion Bezel.",
      "Find when Hebrew Watch 2 starts on Tray B (Hora V), add 2 hours for the flash and 1 hour for the walk to the South Gate, then filter lamp, bedding, and donkey.",
      "Hora V + 2 + 1 = Hora VIII. Only CAVE-06 matches Olive-Oil Lantern, Barley Straw, and Unbranded Grey Donkey. Pin CAVE-06."
    ]
  },
  D: {
    name: "Caravan Gift Manifest & Palace Memo",
    shortName: "Manifest",
    shape: "◆",
    guidedBadge: "Needs Tray C (Customs Tare Note)",
    expectedCode: "F-13",
    pinnedLabel: "Seal F-13 · CHEST-5 (Frankincense, +2m)",
    hints: [
      "Pair Tray D's Caravan Gift Manifest & Intercepted Memo with Tray C's Gate-Guard Customs Tare Note.",
      "Weigh each chest on the balance scale to find Gross and Tare (Gross − Net). Empty Gold chests weigh 6 minas; empty non-Gold cedar chests weigh 4 minas.",
      "CHEST-1 & CHEST-4 are Gold (6m is normal). CHEST-5 is Frankincense with 19 − 13 = 6m (+2m lead plate). Pin F-13."
    ]
  }
};

export const CENSUS_ROWS = [
  { folio: "F-12", head: "Joseph bar-Mathias", origin: "Nazareth", trade: "Carpenter", arrears: "6 Tyrian Shekels", zone: "Zone N (Upper Inn)" },
  { folio: "F-24", head: "Matthan bar-Levi", origin: "Nazareth", trade: "Stonemason", arrears: "6 Tyrian Shekels", zone: "Zone S (Lower Terrace)" },
  { folio: "F-31", head: "Judah bar-Sadoc", origin: "Capernaum", trade: "Carpenter", arrears: "6 Tyrian Shekels", zone: "Zone S (Lower Terrace)" },
  { folio: "F-47", head: "Joseph bar-Hillel", origin: "Nazareth", trade: "Carpenter", arrears: "6 Tyrian Shekels", zone: "Zone S (Lower Terrace)" },
  { folio: "F-58", head: "Joseph bar-Natan", origin: "Nazareth", trade: "Carpenter", arrears: "8 Tyrian Shekels", zone: "Zone S (Lower Terrace)" },
  { folio: "F-63", head: "Simeon bar-Azor", origin: "Nazareth", trade: "Carpenter", arrears: "20 Roman Denarii", zone: "Zone S (Lower Terrace)" }
];

export const ASTROLABE_BEACONS: { deg: number; code: string }[] = [
  { deg: 0, code: "B-04" }, { deg: 15, code: "B-07" }, { deg: 30, code: "B-11" },
  { deg: 45, code: "B-14" }, { deg: 60, code: "B-16" }, { deg: 75, code: "B-19" },
  { deg: 90, code: "B-24" }, { deg: 105, code: "B-31" }, { deg: 120, code: "B-38" },
  { deg: 135, code: "B-42" }, { deg: 150, code: "B-49" }, { deg: 165, code: "B-55" },
  { deg: 180, code: "B-60" }, { deg: 195, code: "B-64" }, { deg: 210, code: "B-66" },
  { deg: 225, code: "B-69" }, { deg: 240, code: "B-71" }, { deg: 255, code: "B-74" },
  { deg: 270, code: "B-77" }, { deg: 285, code: "B-83" }, { deg: 300, code: "B-88" },
  { deg: 315, code: "B-91" }, { deg: 330, code: "B-95" }, { deg: 345, code: "B-98" }
];

export const ZODIAC_HOUSES = [
  { code: "AR-1", name: "Ram", baseDeg: 0 },
  { code: "TA-2", name: "Bull", baseDeg: 30 },
  { code: "GE-3", name: "Twins", baseDeg: 60 },
  { code: "CA-4", name: "Crab", baseDeg: 90 },
  { code: "LE-5", name: "Lion", baseDeg: 120 },
  { code: "VI-6", name: "Maiden", baseDeg: 150 },
  { code: "LI-7", name: "Scales", baseDeg: 180 },
  { code: "SC-8", name: "Scorpion", baseDeg: 210 },
  { code: "SA-9", name: "Archer", baseDeg: 240 },
  { code: "CP-10", name: "Goat", baseDeg: 270 },
  { code: "AQ-11", name: "Water", baseDeg: 300 },
  { code: "PI-12", name: "Fish", baseDeg: 330 }
];

export const HEBREW_WATCHES = [
  { code: "W-1", label: "Watch 1 (First Watch)", horae: "Hora I – Hora IV", clock: "18:00 – 22:00" },
  { code: "W-2", label: "Watch 2 (Middle Watch)", horae: "Hora V – Hora VIII", clock: "22:00 – 02:00" },
  { code: "W-3", label: "Watch 3 (Morning Watch)", horae: "Hora IX – Hora XII", clock: "02:00 – 06:00" }
];

export const GATE_LOG_ROWS = [
  { id: "CAVE-02", hour: "Hora VI", lamp: "Tallow Lamp", bedding: "Barley Straw", animal: "Grey Donkey (Unbranded)", zone: "Zone S" },
  { id: "CAVE-04", hour: "Hora VII", lamp: "Olive-Oil Lantern", bedding: "Barley Straw", animal: "Grey Donkey (Unbranded)", zone: "Zone S" },
  { id: "CAVE-06", hour: "Hora VIII", lamp: "Olive-Oil Lantern", bedding: "Barley Straw", animal: "Grey Donkey (Unbranded)", zone: "Zone S" },
  { id: "CAVE-08", hour: "Hora VIII", lamp: "Olive-Oil Lantern", bedding: "Wheat Chaff", animal: "Grey Donkey (Unbranded)", zone: "Zone S" },
  { id: "CAVE-11", hour: "Hora VIII", lamp: "Olive-Oil Lantern", bedding: "Barley Straw", animal: "Chestnut Mule (Branded)", zone: "Zone S" },
  { id: "CAVE-14", hour: "Hora IX", lamp: "Olive-Oil Lantern", bedding: "Barley Straw", animal: "Grey Donkey (Unbranded)", zone: "Zone S" }
];

export const CARAVAN_CHESTS = [
  { id: "CHEST-1", gift: "Gold Bullion", category: "Gold", net: 18, gross: 24, seal: "G-18" },
  { id: "CHEST-2", gift: "Frankincense Resin", category: "Frankincense", net: 14, gross: 18, seal: "F-14" },
  { id: "CHEST-3", gift: "Myrrh Oil", category: "Myrrh", net: 11, gross: 15, seal: "M-11" },
  { id: "CHEST-4", gift: "Gold Coins", category: "Gold", net: 16, gross: 22, seal: "G-16" },
  { id: "CHEST-5", gift: "Frankincense Tears", category: "Frankincense", net: 13, gross: 19, seal: "F-13" },
  { id: "CHEST-6", gift: "Myrrh Balm", category: "Myrrh", net: 15, gross: 19, seal: "M-15" }
];

export const TWIST_CIPHER = {
  ciphertext: "ZFOCL DNLSE GW KBCQ",
  expectedPlaintext: "SEIZE CHILD AT DAWN",
  shifts: [7, 1, 6, 3]
};

export const MAGI_ROADS = [
  { code: "RD-1", name: "Jerusalem King's Highway", bearing: "015°", status: "Blocked (North of 90°)", beacon: "B-19" },
  { code: "RD-2", name: "Jericho Jordan Ford", bearing: "075°", status: "Blocked (North of 90°)", beacon: "B-24" },
  { code: "RD-3", name: "Tekoa–En-Gedi Ridge Track", bearing: "105°", status: "Clear", beacon: "B-31" },
  { code: "RD-4", name: "Wilderness of Ziph Trail", bearing: "120°", status: "Clear", beacon: "B-38" },
  { code: "RD-5", name: "Masada Salt-Flat Road", bearing: "150°", status: "Blocked (South of 135°)", beacon: "B-42" }
];

export interface EscapeNode {
  id: string;
  name: string;
  layer: number;
  hora: string;
  x: number;
  y: number;
  next: string[];
  band?: string;
  patrolledHoras: string[];
  patrolNote: string;
}

export const ESCAPE_NODES: EscapeNode[] = [
  { id: "N0", name: "Bethlehem (Zone S)", layer: 0, hora: "Hora VIII", x: 90, y: 180, next: ["N1", "N2", "N3"], patrolledHoras: [], patrolNote: "Departure point" },
  { id: "N1", name: "Hebron High Road", layer: 1, hora: "Hora IX", x: 255, y: 72, next: ["N4", "N6"], band: "F-01–F-25", patrolledHoras: ["Hora IX"], patrolNote: "Folio Band F-01–F-25" },
  { id: "N2", name: "Halhul Ridge", layer: 1, hora: "Hora IX", x: 255, y: 180, next: ["N4", "N5"], band: "F-26–F-40", patrolledHoras: ["Hora IX"], patrolNote: "Folio Band F-26–F-40" },
  { id: "N3", name: "Adullam Valley", layer: 1, hora: "Hora IX", x: 255, y: 288, next: ["N5", "N6"], band: "F-41–F-60", patrolledHoras: ["Hora X"], patrolNote: "Folio Band F-41–F-60" },
  { id: "N4", name: "Lachish Cistern", layer: 2, hora: "Hora X", x: 435, y: 72, next: ["N7", "N8"], patrolledHoras: ["Hora X"], patrolNote: "Cistern Garrison" },
  { id: "N5", name: "Marisa Caves", layer: 2, hora: "Hora X", x: 435, y: 180, next: ["N7", "N8"], patrolledHoras: ["Hora XI"], patrolNote: "Limestone Caves" },
  { id: "N6", name: "Beersheba Well", layer: 2, hora: "Hora X", x: 435, y: 288, next: ["N8"], patrolledHoras: ["Hora X"], patrolNote: "Well Checkpoint" },
  { id: "N7", name: "Gaza Coastal Road", layer: 3, hora: "Hora XI", x: 615, y: 112, next: ["N9"], patrolledHoras: ["Hora XI"], patrolNote: "Coastal Watch" },
  { id: "N8", name: "Wadi Besor Track", layer: 3, hora: "Hora XI", x: 615, y: 252, next: ["N9"], patrolledHoras: ["Hora X"], patrolNote: "Dry Canyon Track" },
  { id: "N9", name: "Brook of Egypt", layer: 4, hora: "Hora XII", x: 775, y: 180, next: [], patrolledHoras: [], patrolNote: "Border Gate (Open till Dawn)" }
];

export const PATROL_SCHEDULE = [
  { nodeId: "N1", location: "Hebron High Road", patrolHours: "Hora IX", note: "Requires Folio F-01–F-25" },
  { nodeId: "N2", location: "Halhul Ridge", patrolHours: "Hora IX", note: "Requires Folio F-26–F-40" },
  { nodeId: "N3", location: "Adullam Valley", patrolHours: "Hora X", note: "Requires Folio F-41–F-60" },
  { nodeId: "N4", location: "Lachish Cistern", patrolHours: "Hora X", note: "Heavy Garrison" },
  { nodeId: "N5", location: "Marisa Caves", patrolHours: "Hora XI", note: "Sweep starts late" },
  { nodeId: "N6", location: "Beersheba Well", patrolHours: "Hora X", note: "Caravan sentry" },
  { nodeId: "N7", location: "Gaza Coastal Road", patrolHours: "Hora XI", note: "Mounted watch" },
  { nodeId: "N8", location: "Wadi Besor Track", patrolHours: "Hora X", note: "Swept early, abandoned at XI" },
  { nodeId: "N9", location: "Brook of Egypt", patrolHours: "None before Dawn", note: "Safe crossing at Hora XII" }
];

export const HISTORICITY_CARDS = [
  {
    title: "1. The Paranoid King & the 4 BC Date",
    myth: "A cartoon villain hears about a baby in Year 0 and throws a fit in a fairy-tale palace.",
    history:
      "Roman and Jewish records (notably Josephus) confirm Herod the Great was a brilliant builder and a terrified Roman client king who executed his favorite wife and three of his own sons fearing a coup. Because Herod died around 4 BC, historians date Jesus's birth to ~6–4 BC.",
    meaning:
      "The Nativity begins under real political violence—pitting an empire-backed throne against a child holding no weapons at all."
  },
  {
    title: "2. No Cruel Innkeeper — The Crowded Kataluma",
    myth: "A heartless hotelier turns a pregnant couple away into a lonely wooden barn in the snow.",
    history:
      "Luke's Greek word 'kataluma' means the guest room of an ordinary family house, not a commercial inn. First-century Judean homes kept animals in a recessed lower bay at night for warmth, with a stone feeding trough (manger) cut into the floor.",
    meaning:
      "No marble, no privacy—just ordinary, cramped, working-class hospitality right in the middle of everyday human life."
  },
  {
    title: "3. The Night-Shift Shepherds",
    myth: "Porcelain-figurine shepherds posing neatly on a silent hillside.",
    history:
      "First-century shepherds lived outdoors on the social margins—kept far from temple purification rituals and routinely dismissed as unreliable witnesses in court.",
    meaning:
      "Ancient royal births were announced to senators and generals. According to the Gospels, this one went first to night-shift outsiders."
  },
  {
    title: "4. The Magi — Parthian Diplomats, Not Three Kings at a Manger",
    myth: "Three crowned kings ride up to the stable on Christmas night beside the shepherds.",
    history:
      "Matthew never says there were three and never calls them kings. Magoi were Persian/Babylonian court astronomers from Parthia—Rome's superpower rival—arriving later to visit a house and a young child (explaining Herod's two-year age cutoff).",
    meaning:
      "From the start, outsiders from a rival empire recognize something in this child that Jerusalem's power brokers want erased."
  },
  {
    title: "5. Gold, Frankincense & Myrrh — Refugee Capital & Upside-Down Symbols",
    myth: "Three random fancy birthday presents wrapped in velvet boxes.",
    history:
      "In a world without banks, lightweight high-value goods funded Joseph and Mary's sudden flight into Egypt as refugees. Yet every ancient reader also knew their triple symbolism: Gold for royalty, Frankincense for temple worship, and Myrrh—a bitter resin used to embalm the dead.",
    meaning:
      "Practical provision for a fleeing child, paired with a quiet foreshadowing of a king whose power would be defined by giving himself away."
  },
  {
    title: "6. Over Dessert — A Question for the Table",
    myth: "Once the dossier closes, the Christmas story belongs safely behind glass two thousand years ago.",
    history:
      "Notice how every historical detail tonight pointed the same direction: an obscure census, shepherds on the night shift, eastern outsiders, and a hurried midnight flight. None of the powerful actors in Jerusalem controlled the opening chapter.",
    meaning:
      "If you had been on night watch in Bethlehem, what detail from tonight's evidence would have been hardest to ignore — and what stays with you this season?"
  }
];
