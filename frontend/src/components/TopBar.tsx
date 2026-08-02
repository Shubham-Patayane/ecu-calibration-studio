import "./TopBar.css";
import { ConnectControl } from "./connect";
import { protocolLabel } from "../features/setup/profiles";
import type { ConnectionState, EcuProfile } from "../types";

type TopBarProps = {
  connection: ConnectionState;
  profile: EcuProfile | null;
  onToggleConnect: () => void;
};

export function TopBar({ connection, profile, onToggleConnect }: TopBarProps) {
  return (
    <header className="top-bar">
      <div className="top-brand">
        <span className="top-mark" aria-hidden />
        <span className="top-title">
          Calibration<span className="top-title-accent">Studio</span>
          <em className="top-version mono">v0.0.1-dev</em>
        </span>
      </div>

      <div className="top-chips">
        <span className="chip">
          <span className="chip-key">Profile</span>
          <span className="chip-value">{profile?.label ?? "—"}</span>
        </span>
        <span className="chip">
          <span className="chip-key">Protocol</span>
          <span className="chip-value">{profile ? protocolLabel(profile.protocol) : "—"}</span>
        </span>
        <span className="chip">
          <span className="chip-key">Link</span>
          <span className="chip-value">{profile ? "CAN" : "—"}</span>
        </span>
      </div>

      <ConnectControl
        connection={connection}
        hasProfile={!!profile}
        onToggle={onToggleConnect}
      />
    </header>
  );
}
