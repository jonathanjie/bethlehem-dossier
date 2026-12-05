import PartySocket from "partysocket";
import type { ClientMessage, RoomState, ServerMessage, TrayId } from "../../shared/types";
import { SCRIPTS, TRAY_META } from "../../shared/puzzleData";
import {
  validateAct1,
  validateEscapePath,
  validateGiftSeal,
  validateMagiReroute,
  validateTrayPin,
  validateTwist
} from "../../shared/validation";

const PARTYKIT_HOST = import.meta.env.VITE_PARTYKIT_HOST as string | undefined;

export function getOrCreatePlayerId(): string {
  const key = "bethlehem_dossier_player_id";
  let id = localStorage.getItem(key);
  if (!id) {
    id = "p_" + Math.random().toString(36).slice(2, 10);
    localStorage.setItem(key, id);
  }
  return id;
}

export function createInitialLocalState(roomCode: string): RoomState {
  return {
    roomCode: roomCode.toUpperCase(),
    phase: "LOBBY",
    paused: false,
    timerEndsAt: null,
    remainingMsWhenPaused: 55 * 60 * 1000,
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

/**
 * Unified room client:
 * - Uses PartyKit WebSockets when VITE_PARTYKIT_HOST is configured (real multi-device party).
 * - Automatically falls back to BroadcastChannel + localStorage for instant multi-tab local testing.
 */
export class RoomClient {
  private socket: PartySocket | null = null;
  private channel: BroadcastChannel | null = null;
  private roomCode: string;
  private isHost: boolean;
  private onState: (s: RoomState) => void;
  private onFeedback: (f: Extract<ServerMessage, { type: "SUBMISSION_FEEDBACK" }>) => void;

  constructor(
    roomCode: string,
    isHost: boolean,
    onState: (s: RoomState) => void,
    onFeedback: (f: Extract<ServerMessage, { type: "SUBMISSION_FEEDBACK" }>) => void
  ) {
    this.roomCode = roomCode.toUpperCase();
    this.isHost = isHost;
    this.onState = onState;
    this.onFeedback = onFeedback;

    if (PARTYKIT_HOST) {
      this.socket = new PartySocket({ host: PARTYKIT_HOST, room: this.roomCode });
      this.socket.onmessage = (e) => {
        const msg = JSON.parse(e.data) as ServerMessage;
        if (msg.type === "STATE_SYNC") this.onState(msg.state);
        if (msg.type === "SUBMISSION_FEEDBACK") this.onFeedback(msg);
      };
    } else {
      this.channel = new BroadcastChannel(`bethlehem_room_${this.roomCode}`);
      this.channel.onmessage = (e) => {
        const data = e.data;
        if (data.kind === "SERVER") {
          const msg = data.msg as ServerMessage;
          if (msg.type === "STATE_SYNC") this.onState(msg.state);
          if (msg.type === "SUBMISSION_FEEDBACK") this.onFeedback(msg);
        } else if (data.kind === "CLIENT" && this.isHost) {
          this.processLocalMessage(data.msg as ClientMessage);
        }
      };
      // Hydrate initial local state
      const saved = this.loadLocalState();
      this.onState(saved);
    }
  }

  private storageKey() {
    return `bethlehem_local_state_${this.roomCode}`;
  }

  private loadLocalState(): RoomState {
    const raw = localStorage.getItem(this.storageKey());
    if (raw) {
      try {
        return JSON.parse(raw) as RoomState;
      } catch {
        // ignore
      }
    }
    const init = createInitialLocalState(this.roomCode);
    localStorage.setItem(this.storageKey(), JSON.stringify(init));
    return init;
  }

  private saveAndBroadcastLocal(state: RoomState) {
    localStorage.setItem(this.storageKey(), JSON.stringify(state));
    this.onState(state);
    this.channel?.postMessage({ kind: "SERVER", msg: { type: "STATE_SYNC", state } });
  }

  private emitLocalFeedback(playerId: string, ok: boolean, message: string) {
    const fb: ServerMessage = { type: "SUBMISSION_FEEDBACK", playerId, ok, message };
    this.onFeedback(fb);
    this.channel?.postMessage({ kind: "SERVER", msg: fb });
  }

  send(msg: ClientMessage) {
    if (this.socket) {
      this.socket.send(JSON.stringify(msg));
    } else if (this.isHost) {
      this.processLocalMessage(msg);
    } else {
      this.channel?.postMessage({ kind: "CLIENT", msg });
    }
  }

  private processLocalMessage(msg: ClientMessage) {
    const state = this.loadLocalState();
    if (msg.type === "JOIN_ROOM") {
      if (msg.role === "player") {
        state.players[msg.playerId] = { id: msg.playerId, name: msg.name || "Analyst", connected: true, joinedAt: Date.now() };
      }
      this.saveAndBroadcastLocal(state);
      return;
    }
    if (msg.type === "CLAIM_TRAY") {
      state.trayOwners[msg.tray] = msg.playerId;
      this.saveAndBroadcastLocal(state);
      return;
    }
    if (msg.type === "RELEASE_TRAY") {
      if (state.trayOwners[msg.tray] === msg.playerId) state.trayOwners[msg.tray] = null;
      this.saveAndBroadcastLocal(state);
      return;
    }
    if (msg.type === "PROJECT_BEARING") {
      state.projectedBearingDeg = msg.bearingDeg;
      this.saveAndBroadcastLocal(state);
      return;
    }
    if (msg.type === "LOG_HINT_USED") {
      state.hintsUsedCount += 1;
      this.saveAndBroadcastLocal(state);
      return;
    }
    if (msg.type === "SUBMIT_ACT1") {
      const res = validateAct1(msg.dispatchId);
      if (res.ok) {
        state.act1Solved = true;
        state.act1PinnedBy = state.players[msg.playerId]?.name ?? "Analyst";
        state.phase = "ACT_2_DOSSIER";
        state.lastCaption = "DISP-53 verified! Four dossier trays unlocked on Herod's Desk.";
        this.saveAndBroadcastLocal(state);
      }
      this.emitLocalFeedback(msg.playerId, res.ok, res.message);
      return;
    }
    if (msg.type === "PIN_FINDING") {
      const res = validateTrayPin(msg.tray, msg.code);
      if (res.ok) {
        const name = state.players[msg.playerId]?.name ?? "Analyst";
        state.pinnedFindings[msg.tray] = {
          tray: msg.tray,
          code: msg.code.trim().toUpperCase(),
          label: res.label!,
          pinnedBy: name,
          pinnedAt: Date.now()
        };
        state.lastCaption = `${name} pinned Tray ${msg.tray}: ${res.label}`;
        if ((["A", "B", "C", "D"] as TrayId[]).every((t) => Boolean(state.pinnedFindings[t]))) {
          state.phase = "TWIST_CIPHER";
          state.lastCaption = "All 4 findings pinned! Herod's Brass Cipher Box has unlocked.";
        }
        this.saveAndBroadcastLocal(state);
      }
      this.emitLocalFeedback(msg.playerId, res.ok, res.message);
      return;
    }
    if (msg.type === "SUBMIT_TWIST") {
      const res = validateTwist(msg.phrase);
      if (res.ok) {
        state.twistDecoded = true;
        state.phase = "ACT_3_ESCAPE_MAP";
        state.lastCaption = SCRIPTS.act3Briefing;
        this.saveAndBroadcastLocal(state);
      }
      this.emitLocalFeedback(msg.playerId, res.ok, res.message);
      return;
    }
    if (msg.type === "SUBMIT_MAGI") {
      const res = validateMagiReroute(msg.road, msg.signal);
      if (res.ok) {
        state.escapeState.magiRerouted = true;
        state.escapeState.magiCode = `${msg.road.toUpperCase()} / ${msg.signal.toUpperCase()}`;
        state.lastCaption = res.message;
        if (state.escapeState.pathLocked && state.escapeState.giftSealLocked) {
          state.phase = "DEBRIEF_HISTORICITY";
          state.lastCaption = SCRIPTS.closingVictory;
        }
        this.saveAndBroadcastLocal(state);
      }
      this.emitLocalFeedback(msg.playerId, res.ok, res.message);
      return;
    }
    if (msg.type === "SUBMIT_ESCAPE_PATH") {
      const res = validateEscapePath(msg.pathNodes, state.escapeState.fogActive);
      if (res.ok) {
        state.escapeState.pathLocked = true;
        state.escapeState.pathNodes = msg.pathNodes;
        state.lastCaption = res.message;
        if (state.escapeState.magiRerouted && state.escapeState.giftSealLocked) {
          state.phase = "DEBRIEF_HISTORICITY";
          state.lastCaption = SCRIPTS.closingVictory;
        }
        this.saveAndBroadcastLocal(state);
      }
      this.emitLocalFeedback(msg.playerId, res.ok, res.message);
      return;
    }
    if (msg.type === "SUBMIT_GIFT_SEAL") {
      const res = validateGiftSeal(msg.gold, msg.frankincense, msg.myrrh);
      if (res.ok) {
        state.escapeState.giftSealLocked = true;
        state.escapeState.giftSealCode = `${msg.gold}-${msg.frankincense}-${msg.myrrh}`;
        state.lastCaption = res.message;
        if (state.escapeState.magiRerouted && state.escapeState.pathLocked) {
          state.phase = "DEBRIEF_HISTORICITY";
          state.lastCaption = SCRIPTS.closingVictory;
        }
        this.saveAndBroadcastLocal(state);
      }
      this.emitLocalFeedback(msg.playerId, res.ok, res.message);
      return;
    }
    if (msg.type === "HOST_COMMAND") {
      if (msg.action === "START_GAME") {
        state.phase = "ACT_1_ONBOARDING";
        state.timerEndsAt = Date.now() + 55 * 60 * 1000;
        state.lastCaption = SCRIPTS.act1Opening;
      } else if (msg.action === "TOGGLE_PAUSE") {
        if (!state.paused && state.timerEndsAt) {
          state.remainingMsWhenPaused = Math.max(0, state.timerEndsAt - Date.now());
          state.timerEndsAt = null;
          state.paused = true;
        } else {
          state.timerEndsAt = Date.now() + state.remainingMsWhenPaused;
          state.paused = false;
        }
      } else if (msg.action === "ADJUST_TIMER_PLUS5") {
        if (state.timerEndsAt) state.timerEndsAt += 300000;
        else state.remainingMsWhenPaused += 300000;
      } else if (msg.action === "ADJUST_TIMER_MINUS5") {
        if (state.timerEndsAt) state.timerEndsAt = Math.max(Date.now(), state.timerEndsAt - 300000);
        else state.remainingMsWhenPaused = Math.max(0, state.remainingMsWhenPaused - 300000);
      } else if (msg.action === "COURIER_BURST_IN") {
        (["A", "B", "C", "D"] as TrayId[]).forEach((t) => {
          if (!state.pinnedFindings[t]) {
            state.pinnedFindings[t] = {
              tray: t,
              code: TRAY_META[t].expectedCode,
              label: TRAY_META[t].pinnedLabel,
              pinnedBy: "Courier Dispatch",
              pinnedAt: Date.now()
            };
          }
        });
        state.phase = "TWIST_CIPHER";
        state.lastCaption = "Emergency Courier Burst-In: remaining dossier files seized!";
      } else if (msg.action === "TOGGLE_FOG") {
        state.escapeState.fogActive = !state.escapeState.fogActive;
      } else if (msg.action === "ADVANCE_PHASE") {
        const order: RoomState["phase"][] = [
          "LOBBY", "ACT_1_ONBOARDING", "ACT_2_DOSSIER", "TWIST_CIPHER", "ACT_3_ESCAPE_MAP", "DEBRIEF_HISTORICITY"
        ];
        const i = order.indexOf(state.phase);
        if (i < order.length - 1) state.phase = order[i + 1];
      } else if (msg.action === "RESET_ROOM") {
        this.saveAndBroadcastLocal(createInitialLocalState(this.roomCode));
        return;
      }
      this.saveAndBroadcastLocal(state);
    }
  }

  close() {
    this.socket?.close();
    this.channel?.close();
  }
}
