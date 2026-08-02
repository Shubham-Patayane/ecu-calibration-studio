export type ConnectionState = "disconnected" | "connecting" | "connected";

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
};
