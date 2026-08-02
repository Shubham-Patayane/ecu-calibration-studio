import { useEffect, useState } from "react";
import "./App.css";
import { Sidebar } from "./components/Sidebar";
import { StatusBar } from "./components/StatusBar";
import { TopBar } from "./components/TopBar";
import { SetupView } from "./features/setup/SetupView";
import type { ConnectionState, EcuProfile } from "./types";

const CONNECT_DELAY_MS = 900;

export default function App() {
  const [activeView, setActiveView] = useState("setup");
  const [connection, setConnection] = useState<ConnectionState>("disconnected");
  const [profiles, setProfiles] = useState<EcuProfile[]>([]);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [uptimeSeconds, setUptimeSeconds] = useState(0);

  const profile = profiles.find((item) => item.id === profileId) ?? null;

  // Placeholder for the real backend handshake: fake the connect latency for now.
  useEffect(() => {
    if (connection !== "connecting") return;
    const timer = setTimeout(() => setConnection("connected"), CONNECT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [connection]);

  useEffect(() => {
    if (connection !== "connected") {
      setUptimeSeconds(0);
      return;
    }
    const timer = setInterval(() => setUptimeSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [connection]);

  function toggleConnect() {
    if (!profile && connection === "disconnected") return;
    setConnection(connection === "disconnected" ? "connecting" : "disconnected");
  }

  function createProfile(next: EcuProfile) {
    setProfiles((list) => [...list, next]);
    setProfileId(next.id);
  }

  function selectProfile(id: string) {
    setProfileId(id);
  }

  function updateProfile(next: EcuProfile) {
    setProfiles((list) => list.map((item) => (item.id === next.id ? next : item)));
  }

  return (
    <div className="app">
      <TopBar connection={connection} profile={profile} onToggleConnect={toggleConnect} />

      <div className="app-body">
        <Sidebar activeView={activeView} onNavigate={setActiveView} />

        <main className="app-content">
          {activeView === "setup" ? (
            <SetupView
              connection={connection}
              profiles={profiles}
              profile={profile}
              onSelectProfile={selectProfile}
              onCreateProfile={createProfile}
              onProfileUpdate={updateProfile}
              onToggleConnect={toggleConnect}
            />
          ) : (
            <div className="view">
              <header className="view-head">
                <h1>Watchlist</h1>
                <p>
                  {connection === "connected"
                    ? "Live measurements land here next."
                    : "No session open. Connect to stream measurements from the ECU."}
                </p>
              </header>
            </div>
          )}
        </main>
      </div>

      <StatusBar connection={connection} profile={profile} uptimeSeconds={uptimeSeconds} />
    </div>
  );
}
