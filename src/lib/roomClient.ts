import PartySocket from "partysocket";
import { createInitialState, reduceRoomMessage } from "../../shared/gameEngine";
import type { ClientMessage, RoomState, ServerMessage } from "../../shared/types";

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
  return createInitialState(roomCode);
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
        const parsed = JSON.parse(raw) as RoomState;
        const base = createInitialLocalState(this.roomCode);
        return {
          ...base,
          ...parsed,
          escapeState: { ...base.escapeState, ...(parsed.escapeState ?? {}) }
        };
      } catch {
        // ignore corrupt state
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
    const current = this.loadLocalState();
    const res = reduceRoomMessage(current, msg, Date.now());
    this.saveAndBroadcastLocal(res.state);
    if (res.feedback) {
      this.emitLocalFeedback(res.feedback.playerId, res.feedback.ok, res.feedback.message);
    }
  }

  close() {
    this.socket?.close();
    this.channel?.close();
  }
}
