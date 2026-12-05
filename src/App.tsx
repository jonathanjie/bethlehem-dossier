import React, { useState } from "react";
import { HostBoard } from "./components/HostBoard";
import { MobilePlay } from "./components/MobilePlay";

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
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#1A1410] via-[#2C1616] to-[#0E1624] p-6 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#E2BE72]">
        Two-Screen Christmas Party Thriller
      </p>
      <h1 className="mt-2 font-serif text-4xl font-bold text-white md:text-5xl">
        The Bethlehem Dossier
      </h1>
      <p className="mt-2 max-w-lg text-sm text-[#E6DDD0]">
        Herod's Desk, 4 BC · Open the Projector Board on your laptop/TV, and join on phones using the 4-letter Room Code.
      </p>

      <div className="mt-8 w-full max-w-sm space-y-4 rounded-xl border border-amber-500/30 bg-black/40 p-6">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
            Room Code
          </label>
          <input
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase().slice(0, 6))}
            className="mt-1 w-full rounded border border-amber-600/50 bg-[#140F0C] py-2 text-center font-mono text-2xl font-bold tracking-widest text-amber-200"
          />
        </div>
        <button
          onClick={() => {
            window.history.pushState({}, "", `/host?room=${roomCode}`);
            setMode("host");
          }}
          className="w-full rounded-lg bg-[#7A1F1F] py-3 text-sm font-bold uppercase tracking-wider text-white hover:bg-[#992626]"
        >
          Open Projector Board (/host)
        </button>
        <button
          onClick={() => {
            window.history.pushState({}, "", `/play?room=${roomCode}`);
            setMode("play");
          }}
          className="w-full rounded-lg border border-amber-400/50 bg-amber-500/15 py-3 text-sm font-bold uppercase tracking-wider text-amber-200 hover:bg-amber-500/25"
        >
          Join on Mobile (/play)
        </button>
      </div>
    </div>
  );
};
