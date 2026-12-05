import type { TrayId } from "./types";
import { TRAY_META, TWIST_CIPHER } from "./puzzleData";

export function decodeWithDials(ciphertext: string, dials: [number, number, number, number]): string {
  let idx = 0;
  return ciphertext
    .split("")
    .map((ch) => {
      if (ch < "A" || ch > "Z") return ch;
      const shift = dials[idx % 4] ?? 0;
      idx += 1;
      const code = ((ch.charCodeAt(0) - 65 - shift) % 26 + 26) % 26;
      return String.fromCharCode(65 + code);
    })
    .join("");
}

export function validateAct1(dispatchId: string): { ok: boolean; message: string } {
  const code = dispatchId.trim().toUpperCase();
  if (!code) {
    return { ok: false, message: "Select a Dispatch ID from the Desk Blotter before pinning." };
  }
  if (code === "DISP-53") {
    return { ok: true, message: "Verified! DISP-53 matches Fish Gate, Crimson wax, Hora III, 12 drachmae, and Star-8." };
  }
  return {
    ok: false,
    message: "The Chief Scribe shakes his head—check Gate, Wax Color, Roman Hour, Weight, and Header Glyph across both shift cards."
  };
}

export function validateTrayPin(tray: TrayId, rawCode: string): { ok: boolean; message: string; label?: string } {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { ok: false, message: `Select or enter a finding code for Tray ${tray} before pinning.` };
  }
  const meta = TRAY_META[tray];
  if (code === meta.expectedCode) {
    return { ok: true, message: `Finding pinned: ${meta.pinnedLabel}`, label: meta.pinnedLabel };
  }
  const hints: Record<TrayId, string> = {
    A: "That folio doesn't reconcile both the 24-Denarii warrant (ask Tray D) and post-sunset billeting (ask Tray C).",
    B: "That beacon doesn't sit 90° counter-clockwise from LE-5 aligned to Tray A's 195° Bethlehem bearing.",
    C: "Check the starting Roman Hour of Hebrew Watch 2 on Tray B's backplate, add 2h + 1h walk, and verify lamp, straw, and donkey.",
    D: "Weigh each chest on the balance scale and compare Gross − Net against Tray C's empty chest weights (6m for Gold, 4m for non-Gold cedar)."
  };
  return { ok: false, message: hints[tray] };
}

export function validateTwist(rawPhrase: string): { ok: boolean; message: string } {
  const normalized = rawPhrase.trim().toUpperCase().replace(/[^A-Z]/g, "");
  const expected = TWIST_CIPHER.expectedPlaintext.replace(/[^A-Z]/g, "");
  if (normalized === expected) {
    return { ok: true, message: "Red Seal broken: SEIZE CHILD AT DAWN." };
  }
  return {
    ok: false,
    message: "Garbled output—dial the final digit of each verified Act 2 Finding in order (A → B → C → D) to align the brass rings."
  };
}

export function validateMagiReroute(road: string, signal: string): { ok: boolean; message: string } {
  const r = road.trim().toUpperCase();
  const s = signal.trim().toUpperCase().replace(/\s+/g, "");
  if (!r || !s || s.startsWith("-") || s.endsWith("-")) {
    return { ok: false, message: "Choose a clear return road, beacon flame color, and 2-digit seal pulse first." };
  }
  if (r === "RD-3" && s === "AMBER-13") {
    return { ok: true, message: "Beacon lit! Eastern scholars rerouted via Tekoa–En-Gedi (RD-3 / AMBER-13)." };
  }
  return {
    ok: false,
    message: "Warning rejected—verify the clear road matching Finding B (105° / B-31) and Flame Color + 2-digit Seal from Finding D."
  };
}

export function validateEscapePath(pathNodes: string[], fogActive: boolean): { ok: boolean; message: string } {
  const joined = pathNodes.join("->");
  if (joined === "N0->N3->N5->N8->N9") {
    return { ok: true, message: "Safe midnight corridor locked: Bethlehem → Adullam → Marisa → Wadi Besor → Brook of Egypt!" };
  }
  if (fogActive && (joined === "N0->N3->N6->N8->N9" || joined === "N0->N3->N5->N7->N9")) {
    return { ok: true, message: "Under cover of fog, the family slipped past Malchus's scouts to the Brook of Egypt!" };
  }
  if (pathNodes[1] && pathNodes[1] !== "N3") {
    return { ok: false, message: `Checkpoint at ${pathNodes[1]} rejected Folio F-47—check the Layer-1 Night-Pass Folio Bands.` };
  }
  return {
    ok: false,
    message: "Herod's patrol intercepted that route! Start at N0 (Hora VIII), advance 1 hour per hop, and avoid active patrol hours on the Garrison Schedule."
  };
}

export function validateGiftSeal(gold: number, frankincense: number, myrrh: number): { ok: boolean; message: string } {
  if (!Number.isFinite(gold) || !Number.isFinite(frankincense) || !Number.isFinite(myrrh)) {
    return { ok: false, message: "Enter numeric values for Gold, Frankincense, and Myrrh from the Evidence Locker." };
  }
  if (gold === 34 && frankincense === 13 && myrrh === 26) {
    return { ok: true, message: "Border Provision Seal unlocked (34-13-26)! The family crosses safely into Egypt." };
  }
  return {
    ok: false,
    message: "Seal mismatch—open the Dossier Locker to sum Net Gold minas, enter the compromised Frankincense Seal digits, and sum Net Myrrh minas."
  };
}
