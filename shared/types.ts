export type TrayId = "A" | "B" | "C" | "D";

export type RoomPhase =
  | "LOBBY"
  | "ACT_1_ONBOARDING"
  | "ACT_2_DOSSIER"
  | "TWIST_CIPHER"
  | "ACT_3_ESCAPE_MAP"
  | "DEBRIEF_HISTORICITY";

export interface PlayerInfo {
  id: string;
  name: string;
  connected: boolean;
  joinedAt: number;
}

export interface PinnedFinding {
  tray: TrayId;
  code: string;
  label: string;
  pinnedBy: string;
  pinnedAt: number;
}

export interface EscapeState {
  magiRerouted: boolean;
  magiCode: string | null;
  pathLocked: boolean;
  pathNodes: string[];
  giftSealLocked: boolean;
  giftSealCode: string | null;
  fogActive: boolean;
}

export interface RoomState {
  roomCode: string;
  phase: RoomPhase;
  paused: boolean;
  timerEndsAt: number | null;
  remainingMsWhenPaused: number;
  players: Record<string, PlayerInfo>;
  /** Maps TrayId -> playerId currently holding active control (null = Open on Desk) */
  trayOwners: Record<TrayId, string | null>;
  act1Solved: boolean;
  act1PinnedBy: string | null;
  pinnedFindings: Partial<Record<TrayId, PinnedFinding>>;
  twistDecoded: boolean;
  escapeState: EscapeState;
  hintsUsedCount: number;
  lastCaption: string;
  /** Live cosmetic telemetry from Tray B astrolabe (optional visual flair on TV) */
  projectedBearingDeg: number | null;
}

export type ClientMessage =
  | { type: "JOIN_ROOM"; playerId: string; name: string; role: "host" | "player" }
  | { type: "CLAIM_TRAY"; playerId: string; tray: TrayId }
  | { type: "RELEASE_TRAY"; playerId: string; tray: TrayId }
  | { type: "PROJECT_BEARING"; playerId: string; bearingDeg: number }
  | { type: "SUBMIT_ACT1"; playerId: string; dispatchId: string }
  | { type: "PIN_FINDING"; playerId: string; tray: TrayId; code: string }
  | { type: "SUBMIT_TWIST"; playerId: string; phrase: string }
  | { type: "SUBMIT_MAGI"; playerId: string; road: string; signal: string }
  | { type: "SUBMIT_ESCAPE_PATH"; playerId: string; pathNodes: string[] }
  | { type: "SUBMIT_GIFT_SEAL"; playerId: string; gold: number; frankincense: number; myrrh: number }
  | { type: "LOG_HINT_USED"; playerId: string; stage: string; tier: 1 | 2 | 3 }
  | {
      type: "HOST_COMMAND";
      action:
        | "START_GAME"
        | "TOGGLE_PAUSE"
        | "ADJUST_TIMER_PLUS5"
        | "ADJUST_TIMER_MINUS5"
        | "COURIER_BURST_IN"
        | "TOGGLE_FOG"
        | "ADVANCE_PHASE"
        | "RESET_ROOM";
    };

export type ServerMessage =
  | { type: "STATE_SYNC"; state: RoomState }
  | { type: "SUBMISSION_FEEDBACK"; playerId: string; ok: boolean; message: string; cooldownMs?: number };
