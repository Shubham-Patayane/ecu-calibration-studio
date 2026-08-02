import type { EcuProfile, ProtocolId } from "../../types";

export const PROTOCOLS: { id: ProtocolId; label: string }[] = [
  { id: "xcp", label: "XCP" },
  { id: "ccp", label: "CCP" },
  { id: "uds", label: "UDS (ISO 14229)" },
  { id: "j1939", label: "J1939" },
];

export const CAN_DRIVERS = ["kvaser", "pcan", "vector", "socketcan", "virtual"];

export function createBlankProfile(label: string): EcuProfile {
  const slug = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return {
    id: `${slug || "ecu"}-${Date.now().toString(36)}`,
    label: label.trim() || "Untitled ECU",
    protocol: "xcp",
    driver: "kvaser",
    channel: 0,
    canIdMaster: "0x600",
    canIdSlave: "0x601",
    bitrate: 500_000,
    seedKey: "none",
  };
}

export function protocolLabel(id: ProtocolId) {
  return PROTOCOLS.find((item) => item.id === id)?.label ?? id.toUpperCase();
}
