import React, { useState } from "react";
import { HostBoard } from "./components/HostBoard";
import { MobilePlay } from "./components/MobilePlay";
import { WarRoomBackdrop } from "./components/art/WarRoomBackdrop";
import { ArchiveCrestSvg, UiActionIcon } from "./components/art/PhoneAssets";

function getInitialRoute(): { mode: "home" | "host" | "play"; room: string } {
  const params = new URLSearchParams(window.location.search);
  const path = window.location.pathname;
  const room = (params.get("room") || "STAR").toUpperCase();
  if (path.startsWith("/host")) return { mode: "host", room };
  if (path.startsWith("/play")) return { mode: "play", room };
  return { mode: "home", room };
}

export const App: React.FC = () => {
  const init = getInitialRoute();
  const [mode, setMode] = useState<"home" | "host" | "play">(init.mode);
  const [roomCode, setRoomCode] = useState(init.room);

  if (mode === "host") return <HostBoard roomCode={roomCode} />;
  if (mode === "play") return <MobilePlay initialRoomCode={roomCode} />;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0B1628] p-6 text-center text-[#F4E7CE]">
      <WarRoomBackdrop />
      <div className="riso-grain pointer-events-none fixed inset-0" />

      <div className="relative z-10 flex flex-col items-center">
        <ArchiveCrestSvg className="mb-4 h-28 w-28 drop-shadow-[0_6px_0_#060D18]" />
        <span className="border border-[#E5A024] bg-[#060D18] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5A024]">
          Two-Screen Espionage Tabletop · 4 BC
        </span>
        <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-[#F4E7CE] md:text-5xl">
          The Bethlehem Dossier
        </h1>
        <p className="mt-2 max-w-lg text-sm text-[#DFCFAF]">
          Herod's Intelligence Desk · Open the Projector Board on your laptop/TV, and join on phones using the Room Code.
        </p>

        <div className="riso-card mt-8 w-full max-w-sm space-y-4 rounded-xl border-2 border-[#E5A024]/50 bg-[#12213A]/95 p-6">
          <div>
            <label className="block font-mono text-xs font-bold uppercase tracking-wider text-[#E5A024]">
              Room Code
            </label>
            <input
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase().slice(0, 6))}
              className="mt-1.5 w-full rounded border-2 border-[#E5A024]/50 bg-[#060D18] py-2 text-center font-mono text-2xl font-bold tracking-widest text-[#F4E7CE]"
            />
          </div>
          <button
            onClick={() => {
              window.history.pushState({}, "", `/host?room=${roomCode}`);
              setMode("host");
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#B8282E] py-3 text-sm font-bold uppercase tracking-wider text-[#F4E7CE] hover:bg-[#9E1F25]"
          >
            <UiActionIcon name="dossier" className="h-5 w-5 shrink-0" />
            Open Projector Board (/host)
          </button>
          <button
            onClick={() => {
              window.history.pushState({}, "", `/play?room=${roomCode}`);
              setMode("play");
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-[#E5A024] bg-[#0B1628] py-3 text-sm font-bold uppercase tracking-wider text-[#E5A024] hover:bg-[#E5A024] hover:text-[#060D18]"
          >
            <UiActionIcon name="claimHand" className="h-5 w-5 shrink-0" />
            Join on Mobile (/play)
          </button>
        </div>
      </div>
    </div>
  );
};
