import { useEffect, useRef, useState } from "react";
import "./App.css";
import {
  connectSession,
  disconnectSession,
  waitForSessionSettle,
} from "./api/client";
import { Sidebar } from "./components/Sidebar";
import { StatusBar } from "./components/StatusBar";
import { TopBar } from "./components/TopBar";
import { DEFAULT_POLL_MS } from "./features/setup/pollRates";
import { SetupView } from "./features/setup/SetupView";
import { WatchlistView } from "./features/watchlist/WatchlistView";
import type { ConnectionState, EcuProfile } from "./types";

export default function App() {
  const [activeView, setActiveView] = useState("setup");
  const [connection, setConnection] = useState<ConnectionState>("disconnected");
  const [profiles, setProfiles] = useState<EcuProfile[]>([]);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [pollMs, setPollMs] = useState(DEFAULT_POLL_MS);
  const [uptimeSeconds, setUptimeSeconds] = useState(0);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const profile = profiles.find((item) => item.id === profileId) ?? null;

  useEffect(() => {
    if (connection !== "connected") {
      setUptimeSeconds(0);
      return;
    }
    const timer = setInterval(() => setUptimeSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [connection]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  async function toggleConnect() {
    if (busy) return;
    if (!profile && connection !== "connected") return;

    abortRef.current?.abort();
    const abort = new AbortController();
    abortRef.current = abort;

    if (connection === "connected") {
      setBusy(true);
      setSessionError(null);
      try {
        const status = await disconnectSession();
        if (abort.signal.aborted) return;
        setConnection(status.state === "error" ? "error" : "disconnected");
        if (status.error) setSessionError(status.error);
      } catch (error) {
        if (abort.signal.aborted) return;
        setConnection("error");
        setSessionError(error instanceof Error ? error.message : "Disconnect failed.");
      } finally {
        if (!abort.signal.aborted) setBusy(false);
      }
      return;
    }

    if (!profile) return;

    setBusy(true);
    setConnection("connecting");
    setSessionError(null);

    try {
      await connectSession(profile);
      if (abort.signal.aborted) return;
      const status = await waitForSessionSettle({ signal: abort.signal });
      if (abort.signal.aborted) return;
      setConnection(status.state);
      setSessionError(status.error);
      if (status.state === "connected") {
        setUptimeSeconds(status.uptime_seconds);
      }
    } catch (error) {
      if (abort.signal.aborted || (error instanceof DOMException && error.name === "AbortError")) {
        return;
      }
      setConnection("error");
      setSessionError(
        error instanceof Error
          ? error.message
          : "Could not reach the backend — is it running on :8000?",
      );
    } finally {
      if (!abort.signal.aborted) setBusy(false);
    }
  }

  function createProfile(next: EcuProfile) {
    setProfiles((list) => [...list, next]);
    setProfileId(next.id);
  }

  function selectProfile(id: string) {
    setProfileId(id);
  }

  /** Deselect without deleting the profile — blocked while a session holds it. */
  function clearProfile() {
    if (connection === "connected" || connection === "connecting") return;
    setProfileId(null);
    setSessionError(null);
  }

  function updateProfile(next: EcuProfile) {
    setProfiles((list) => list.map((item) => (item.id === next.id ? next : item)));
  }

  return (
    <div className="app">
      <TopBar connection={connection} profile={profile} onToggleConnect={() => void toggleConnect()} />

      <div className="app-body">
        <Sidebar activeView={activeView} onNavigate={setActiveView} />

        <main className="app-content">
          {activeView === "setup" ? (
            <SetupView
              connection={connection}
              profiles={profiles}
              profile={profile}
              sessionError={sessionError}
              pollMs={pollMs}
              onSelectProfile={selectProfile}
              onClearProfile={clearProfile}
              onCreateProfile={createProfile}
              onProfileUpdate={updateProfile}
              onPollMsChange={setPollMs}
              onToggleConnect={() => void toggleConnect()}
              onGoToWatchlist={() => setActiveView("watchlist")}
            />
          ) : (
            <WatchlistView
              connection={connection}
              pollMs={pollMs}
              onGoToSetup={() => setActiveView("setup")}
            />
          )}
        </main>
      </div>

      <StatusBar
        connection={connection}
        profile={profile}
        uptimeSeconds={uptimeSeconds}
        sessionError={sessionError}
      />
    </div>
  );
}
