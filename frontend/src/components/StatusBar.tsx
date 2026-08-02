import "./StatusBar.css";
import { protocolLabel } from "../features/setup/profiles";
import type { ConnectionState, EcuProfile } from "../types";

type StatusBarProps = {
  connection: ConnectionState;
  profile: EcuProfile | null;
  uptimeSeconds: number;
  sessionError?: string | null;
};

const STATE_LABEL: Record<ConnectionState, string> = {
  disconnected: "Disconnected",
  connecting: "Connecting",
  connected: "Connected",
  error: "Error",
};

function formatUptime(seconds: number) {
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export function StatusBar({ connection, profile, uptimeSeconds, sessionError }: StatusBarProps) {
  const connected = connection === "connected";

  return (
    <footer className="status-bar">
      <span className={`status-pill is-${connection}`}>
        <i className="status-dot" aria-hidden />
        {STATE_LABEL[connection]}
      </span>

      <span className="status-item">
        Profile <b className="mono">{profile?.label ?? "—"}</b>
      </span>

      <span className="status-item">
        Interface{" "}
        <b className="mono">
          {profile ? `${profile.driver}:${profile.channel}` : "—"}
        </b>
      </span>

      {profile && (
        <span className="status-item">
          Bitrate <b className="mono">{(profile.bitrate / 1000).toFixed(0)} kbit/s</b>
        </span>
      )}

      <span className="status-item">
        Session <b className="mono">{connected ? formatUptime(uptimeSeconds) : "--:--"}</b>
      </span>

      {sessionError && (
        <span className="status-item status-error" title={sessionError}>
          {sessionError}
        </span>
      )}

      <span className="status-spacer" />

      <span className="status-item status-muted mono">
        {profile ? `${protocolLabel(profile.protocol)} on CAN` : "No profile"}
      </span>
    </footer>
  );
}
