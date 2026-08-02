import type { EcuProfile, ProtocolId } from "../../types";

const PROTOCOLS: ProtocolId[] = ["xcp", "ccp", "uds", "j1939"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback: string) {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function slugify(label: string) {
  return label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Accept a JSON object (or `{ profile: … }` wrapper) as an ECU profile. */
export function parseProfileJson(raw: string): EcuProfile {
  const parsed: unknown = JSON.parse(raw);
  const data = isRecord(parsed) && isRecord(parsed.profile) ? parsed.profile : parsed;

  if (!isRecord(data)) {
    throw new Error("Profile file must be a JSON object.");
  }

  const protocol = asString(data.protocol, "xcp") as ProtocolId;
  if (!PROTOCOLS.includes(protocol)) {
    throw new Error(`Unsupported protocol: ${protocol}`);
  }

  const label = asString(data.label, "Imported ECU").trim() || "Imported ECU";
  const slug = slugify(label);

  return {
    id: asString(data.id, `${slug || "ecu"}-${Date.now().toString(36)}`),
    label,
    protocol,
    driver: asString(data.driver, "kvaser"),
    channel: asNumber(data.channel, 0),
    canIdMaster: asString(data.canIdMaster, "0x600"),
    canIdSlave: asString(data.canIdSlave, "0x601"),
    bitrate: asNumber(data.bitrate, 500_000),
    seedKey: asString(data.seedKey, "none"),
    savedAs: typeof data.savedAs === "string" ? data.savedAs : undefined,
  };
}

function suggestedFileName(label: string) {
  return `${slugify(label) || "ecu-profile"}.json`;
}

function downloadFallback(profile: EcuProfile, fileName: string) {
  const blob = new Blob([JSON.stringify(profile, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}

/** Ask where to save, write JSON, return the profile with `savedAs` set. */
export async function saveProfileToDisk(profile: EcuProfile): Promise<EcuProfile> {
  const fileName = suggestedFileName(profile.label);
  const payload = JSON.stringify(profile, null, 2);

  const picker = window.showSaveFilePicker;
  if (typeof picker === "function") {
    try {
      const handle = await picker({
        suggestedName: fileName,
        types: [
          {
            description: "ECU profile",
            accept: { "application/json": [".json"] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(payload);
      await writable.close();
      return { ...profile, savedAs: handle.name || fileName };
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw error;
      }
      // Fall through to download if the picker API fails.
    }
  }

  downloadFallback(profile, fileName);
  return { ...profile, savedAs: fileName };
}

function pickFileWithInput(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.oncancel = () => resolve(null);
    input.click();
  });
}

/** Open a profile JSON from disk. Returns null if the user cancels. */
export async function importProfileFromDisk(): Promise<EcuProfile | null> {
  const openPicker = window.showOpenFilePicker;
  let file: File | null = null;
  let savedAs: string | undefined;

  if (typeof openPicker === "function") {
    try {
      const [handle] = await openPicker({
        multiple: false,
        types: [
          {
            description: "ECU profile",
            accept: { "application/json": [".json"] },
          },
        ],
      });
      file = await handle.getFile();
      savedAs = handle.name;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return null;
      }
      file = await pickFileWithInput();
    }
  } else {
    file = await pickFileWithInput();
  }

  if (!file) return null;

  const profile = parseProfileJson(await file.text());
  return { ...profile, savedAs: savedAs ?? file.name };
}
