/** Shared domain types — keep in step with backend app.models. */

export type ConnectionState = "disconnected" | "connecting" | "connected" | "error";

export type ProtocolId = "xcp" | "ccp" | "uds" | "j1939";

/** Transport lives on the profile — choosing a profile configures the whole stack. */
export type EcuProfile = {
  id: string;
  label: string;
  protocol: ProtocolId;
  driver: string;
  channel: number;
  canIdMaster: string;
  canIdSlave: string;
  bitrate: number;
  seedKey: string;
  /** File name chosen when the profile was last saved or imported. */
  savedAs?: string;
  a2lPath?: string;
};

export type SessionStatus = {
  state: ConnectionState;
  profile: EcuProfile | null;
  connected_at: string | null;
  error: string | null;
  uptime_seconds: number;
};

export type Measurement = {
  id: string;
  name: string;
  unit: string;
  datatype: string;
  address: string | null;
  rate_hz: number;
  decimals: number;
};

export type DaqSample = {
  name: string;
  value: number;
  timestamp_ms: number;
};

export type DaqMessage = {
  type: "daq" | "status";
  state: ConnectionState;
  error?: string | null;
  samples: DaqSample[];
};
