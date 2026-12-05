import type * as Party from "partykit/server";
import type { ClientMessage, RoomState, ServerMessage, TrayId } from "../shared/types";
import { SCRIPTS, TRAY_META } from "../shared/puzzleData";
import {
  validateAct1,
  validateEscapePath,
  validateGiftSeal,
  validateMagiReroute,
  validateTrayPin,
  validateTwist
} from "../shared/validation";

const DEFAULT_DURATION_MS = 55 * 60 * 1000;

function createInitialState(roomCode: string): RoomState {
  return {
    roomCode: roomCode.toUpperCase(),
    phase: "LOBBY",
    paused: false,
    timerEndsAt: null,
    remainingMsWhenPaused: DEFAULT_DURATION_MS,
    players: {},
    trayOwners: { A: null, B: null, C: null, D: null },
    act1Solved: false,
    act1PinnedBy: null,
    pinnedFindings: {},
    twistDecoded: false,
    escapeState: {
      magiRerouted: false,
      magiCode: null,
      pathLocked: false,
      pathNodes: ["N0"],
      giftSealLocked: false,
      giftSealCode: null,
      fogActive: false
    },
    hintsUsedCount: 0,
    lastCaption: "Waiting for analysts to join Herod's Intelligence Desk...",
    projectedBearingDeg: null
  };
}

export default class BethlehemRoom implements Party.Server {
  state: RoomState;
  wrongAttempts: Record<string, { count: number; cooldownUntil: number }> = {};

  constructor(readonly room: Party.Room) {
    this.state = createInitialState(room.id);
  }

  async onStart() {
    const saved = await this.room.storage.get<RoomState>("roomState");
    if (saved) this.state = saved;
  }

  async saveAndBroadcast() {
    await this.room.storage.put("roomState", this.state);
    const msg: ServerMessage = { type: "STATE_SYNC", state: this.state };
    this.room.broadcast(JSON.stringify(msg));
  }

  sendFeedback(conn: Party.Connection, playerId: string, ok: boolean, message: string, cooldownMs?: number) {
    const msg: ServerMessage = { type: "SUBMISSION_FEEDBACK", playerId, ok, message, cooldownMs };
    conn.send(JSON.stringify(msg));
  }

  checkCooldown(key: string): number {
    const rec = this.wrongAttempts[key];
    if (rec && Date.now() < rec.cooldownUntil) {
      return rec.cooldownUntil - Date.now();
    }
    return 0;
  }

  recordFailure(key: string): number | undefined {
    const rec = this.wrongAttempts[key] ?? { count: 0, cooldownUntil: 0 };
    rec.count += 1;
    if (rec.count >= 3) {
      rec.count = 0;
      rec.cooldownUntil = Date.now() + 15000;
      this.wrongAttempts[key] = rec;
      return 15000;
    }
    this.wrongAttempts[key] = rec;
    return undefined;
  }

  onConnect(conn: Party.Connection) {
    const msg: ServerMessage = { type: "STATE_SYNC", state: this.state };
    conn.send(JSON.stringify(msg));
  }

  async onMessage(raw: string, sender: Party.Connection) {
    let msg: ClientMessage;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }

    if (msg.type === "JOIN_ROOM") {
      if (msg.role === "player") {
        this.state.players[msg.playerId] = {
          id: msg.playerId,
          name: msg.name.trim() || "Analyst",
          connected: true,
          joinedAt: Date.now()
        };
      }
      await this.saveAndBroadcast();
      return;
    }

    if (msg.type === "CLAIM_TRAY") {
      this.state.trayOwners[msg.tray] = msg.playerId;
      await this.saveAndBroadcast();
      return;
    }

    if (msg.type === "RELEASE_TRAY") {
      if (this.state.trayOwners[msg.tray] === msg.playerId) {
        this.state.trayOwners[msg.tray] = null;
      }
      await this.saveAndBroadcast();
      return;
    }

    if (msg.type === "PROJECT_BEARING") {
      this.state.projectedBearingDeg = msg.bearingDeg;
      await this.saveAndBroadcast();
      return;
    }

    if (msg.type === "LOG_HINT_USED") {
      this.state.hintsUsedCount += 1;
      await this.saveAndBroadcast();
      return;
    }

    if (msg.type === "SUBMIT_ACT1") {
      const cd = this.checkCooldown("ACT1");
      if (cd > 0) {
        this.sendFeedback(sender, msg.playerId, false, "Herod's clerks are watching—wait a moment before resubmitting.", cd);
        return;
      }
      const res = validateAct1(msg.dispatchId);
      if (res.ok) {
        this.state.act1Solved = true;
        this.state.act1PinnedBy = this.state.players[msg.playerId]?.name ?? "Analyst";
        this.state.phase = "ACT_2_DOSSIER";
        this.state.lastCaption = "DISP-53 verified! Four dossier trays unlocked on Herod's Desk.";
        await this.saveAndBroadcast();
        this.sendFeedback(sender, msg.playerId, true, res.message);
      } else {
        const cooldownMs = this.recordFailure("ACT1");
        this.sendFeedback(sender, msg.playerId, false, res.message, cooldownMs);
      }
      return;
    }

    if (msg.type === "PIN_FINDING") {
      const key = `TRAY_${msg.tray}`;
      const cd = this.checkCooldown(key);
      if (cd > 0) {
        this.sendFeedback(sender, msg.playerId, false, "Herod's clerks are watching—brief cooldown active.", cd);
        return;
      }
      const res = validateTrayPin(msg.tray, msg.code);
      if (res.ok) {
        const name = this.state.players[msg.playerId]?.name ?? "Analyst";
        this.state.pinnedFindings[msg.tray] = {
          tray: msg.tray,
          code: msg.code.trim().toUpperCase(),
          label: res.label!,
          pinnedBy: name,
          pinnedAt: Date.now()
        };
        this.state.lastCaption = `${name} pinned Tray ${msg.tray}: ${res.label}`;
        const allPinned = (["A", "B", "C", "D"] as TrayId[]).every((t) => Boolean(this.state.pinnedFindings[t]));
        if (allPinned) {
          this.state.phase = "TWIST_CIPHER";
          this.state.lastCaption = "All 4 findings pinned! Herod's Brass Cipher Box has unlocked on the desk.";
        }
        await this.saveAndBroadcast();
        this.sendFeedback(sender, msg.playerId, true, res.message);
      } else {
        const cooldownMs = this.recordFailure(key);
        this.sendFeedback(sender, msg.playerId, false, res.message, cooldownMs);
      }
      return;
    }

    if (msg.type === "SUBMIT_TWIST") {
      const res = validateTwist(msg.phrase);
      if (res.ok) {
        this.state.twistDecoded = true;
        this.state.phase = "ACT_3_ESCAPE_MAP";
        this.state.lastCaption = SCRIPTS.act3Briefing;
        await this.saveAndBroadcast();
        this.sendFeedback(sender, msg.playerId, true, res.message);
      } else {
        this.sendFeedback(sender, msg.playerId, false, res.message);
      }
      return;
    }

    if (msg.type === "SUBMIT_MAGI") {
      const res = validateMagiReroute(msg.road, msg.signal);
      if (res.ok) {
        this.state.escapeState.magiRerouted = true;
        this.state.escapeState.magiCode = `${msg.road.toUpperCase()} / ${msg.signal.toUpperCase()}`;
        this.state.lastCaption = res.message;
        this.checkAct3Complete();
        await this.saveAndBroadcast();
        this.sendFeedback(sender, msg.playerId, true, res.message);
      } else {
        this.sendFeedback(sender, msg.playerId, false, res.message);
      }
      return;
    }

    if (msg.type === "SUBMIT_ESCAPE_PATH") {
      const res = validateEscapePath(msg.pathNodes, this.state.escapeState.fogActive);
      if (res.ok) {
        this.state.escapeState.pathLocked = true;
        this.state.escapeState.pathNodes = msg.pathNodes;
        this.state.lastCaption = res.message;
        this.checkAct3Complete();
        await this.saveAndBroadcast();
        this.sendFeedback(sender, msg.playerId, true, res.message);
      } else {
        this.sendFeedback(sender, msg.playerId, false, res.message);
      }
      return;
    }

    if (msg.type === "SUBMIT_GIFT_SEAL") {
      const res = validateGiftSeal(msg.gold, msg.frankincense, msg.myrrh);
      if (res.ok) {
        this.state.escapeState.giftSealLocked = true;
        this.state.escapeState.giftSealCode = `${msg.gold}-${msg.frankincense}-${msg.myrrh}`;
        this.state.lastCaption = res.message;
        this.checkAct3Complete();
        await this.saveAndBroadcast();
        this.sendFeedback(sender, msg.playerId, true, res.message);
      } else {
        this.sendFeedback(sender, msg.playerId, false, res.message);
      }
      return;
    }

    if (msg.type === "HOST_COMMAND") {
      await this.handleHostCommand(msg.action);
    }
  }

  checkAct3Complete() {
    const e = this.state.escapeState;
    if (e.magiRerouted && e.pathLocked && e.giftSealLocked) {
      this.state.phase = "DEBRIEF_HISTORICITY";
      this.state.lastCaption = SCRIPTS.closingVictory;
      this.state.paused = true;
    }
  }

  async handleHostCommand(action: Extract<ClientMessage, { type: "HOST_COMMAND" }>["action"]) {
    if (action === "START_GAME") {
      this.state.phase = "ACT_1_ONBOARDING";
      this.state.paused = false;
      this.state.timerEndsAt = Date.now() + DEFAULT_DURATION_MS;
      this.state.lastCaption = SCRIPTS.act1Opening;
    } else if (action === "TOGGLE_PAUSE") {
      if (!this.state.paused && this.state.timerEndsAt) {
        this.state.remainingMsWhenPaused = Math.max(0, this.state.timerEndsAt - Date.now());
        this.state.timerEndsAt = null;
        this.state.paused = true;
      } else if (this.state.paused) {
        this.state.timerEndsAt = Date.now() + this.state.remainingMsWhenPaused;
        this.state.paused = false;
      }
    } else if (action === "ADJUST_TIMER_PLUS5") {
      if (this.state.timerEndsAt) this.state.timerEndsAt += 5 * 60 * 1000;
      else this.state.remainingMsWhenPaused += 5 * 60 * 1000;
    } else if (action === "ADJUST_TIMER_MINUS5") {
      if (this.state.timerEndsAt) this.state.timerEndsAt = Math.max(Date.now(), this.state.timerEndsAt - 5 * 60 * 1000);
      else this.state.remainingMsWhenPaused = Math.max(0, this.state.remainingMsWhenPaused - 5 * 60 * 1000);
    } else if (action === "COURIER_BURST_IN") {
      // Escape Valve: auto-pin any remaining Act 2 trays so the party reaches the Twist together
      (["A", "B", "C", "D"] as TrayId[]).forEach((t) => {
        if (!this.state.pinnedFindings[t]) {
          this.state.pinnedFindings[t] = {
            tray: t,
            code: TRAY_META[t].expectedCode,
            label: TRAY_META[t].pinnedLabel,
            pinnedBy: "Courier Dispatch",
            pinnedAt: Date.now()
          };
        }
      });
      this.state.phase = "TWIST_CIPHER";
      this.state.lastCaption = "Emergency Courier Burst-In: remaining dossier files seized from the Chief Scribe's satchel!";
    } else if (action === "TOGGLE_FOG") {
      this.state.escapeState.fogActive = !this.state.escapeState.fogActive;
      this.state.lastCaption = this.state.escapeState.fogActive
        ? "Fog Over Judea active: patrol visibility reduced along Beersheba & Gaza tracks."
        : "Fog cleared.";
    } else if (action === "ADVANCE_PHASE") {
      const order: RoomState["phase"][] = [
        "LOBBY",
        "ACT_1_ONBOARDING",
        "ACT_2_DOSSIER",
        "TWIST_CIPHER",
        "ACT_3_ESCAPE_MAP",
        "DEBRIEF_HISTORICITY"
      ];
      const idx = order.indexOf(this.state.phase);
      if (idx < order.length - 1) this.state.phase = order[idx + 1];
    } else if (action === "RESET_ROOM") {
      this.state = createInitialState(this.room.id);
      this.wrongAttempts = {};
    }
    await this.saveAndBroadcast();
  }
}
