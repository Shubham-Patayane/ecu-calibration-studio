import "./ConnectControl.css";
import { EcuChip, type EcuChipTone } from "../icons";
import type { ConnectionState } from "../../types";

type ConnectControlProps = {
  connection: ConnectionState;
  hasProfile: boolean;
  onToggle: () => void;
};

const CHIP_TONE: Record<ConnectionState, EcuChipTone> = {
  disconnected: "stop",
  connecting: "warn",
  connected: "ok",
  error: "stop",
};

const CHIP_TITLE: Record<ConnectionState, string> = {
  disconnected: "ECU disconnected",
  connecting: "ECU handshaking",
  connected: "ECU connected",
  error: "ECU connection error",
};

function actionLabel(connection: ConnectionState) {
  if (connection === "connecting") return "Connecting…";
  if (connection === "connected") return "Disconnect";
  if (connection === "error") return "Retry";
  return "Connect";
}

/** Chip status light beside a labelled Connect / Disconnect button. */
export function ConnectControl({ connection, hasProfile, onToggle }: ConnectControlProps) {
  const connected = connection === "connected";
  const connecting = connection === "connecting";
  const buttonVariant = connecting ? "btn-busy" : connected ? "btn-stop" : "btn-go";

  return (
    <div className="connect-control">
      <EcuChip
        className="connect-control-chip"
        size="1.5rem"
        tone={hasProfile ? CHIP_TONE[connection] : "neutral"}
        title={hasProfile ? CHIP_TITLE[connection] : "No ECU profile"}
      />

      <button
        type="button"
        className={`btn ${buttonVariant}`}
        onClick={onToggle}
        disabled={connecting || (!connected && !hasProfile)}
        title={!hasProfile && !connected ? "Create a profile first" : undefined}
      >
        {actionLabel(connection)}
      </button>
    </div>
  );
}
