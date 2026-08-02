import type { DaqMessage, EcuProfile, Measurement, SessionStatus } from "../types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });

  if (!response.ok) {
    let detail = response.statusText;
    try {
      const body = (await response.json()) as { detail?: string | { msg: string }[] };
      if (typeof body.detail === "string") detail = body.detail;
      else if (Array.isArray(body.detail)) detail = body.detail.map((d) => d.msg).join("; ");
    } catch {
      /* keep statusText */
    }
    throw new Error(detail || `HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function getSession(): Promise<SessionStatus> {
  return request<SessionStatus>("/api/session");
}

export function connectSession(profile: EcuProfile): Promise<SessionStatus> {
  return request<SessionStatus>("/api/session/connect", {
    method: "POST",
    body: JSON.stringify({ profile }),
  });
}

export function disconnectSession(): Promise<SessionStatus> {
  return request<SessionStatus>("/api/session/disconnect", { method: "POST" });
}

export function listMeasurements(): Promise<Measurement[]> {
  return request<Measurement[]>("/api/measurements");
}

export function subscribeMeasurements(names: string[]): Promise<string[]> {
  return request<string[]>("/api/measurements/subscribe", {
    method: "POST",
    body: JSON.stringify({ names }),
  });
}

/** WebSocket URL for DAQ — goes through the Vite `/ws` proxy in dev. */
export function daqWebSocketUrl(intervalMs?: number): string {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const query = intervalMs ? `?interval_ms=${intervalMs}` : "";
  return `${protocol}//${window.location.host}/ws/daq${query}`;
}

export function parseDaqMessage(raw: string): DaqMessage {
  return JSON.parse(raw) as DaqMessage;
}

/** Poll until the session leaves `connecting`, or time out. */
export async function waitForSessionSettle(
  options: { intervalMs?: number; timeoutMs?: number; signal?: AbortSignal } = {},
): Promise<SessionStatus> {
  const intervalMs = options.intervalMs ?? 200;
  const timeoutMs = options.timeoutMs ?? 15_000;
  const started = Date.now();

  while (Date.now() - started < timeoutMs) {
    if (options.signal?.aborted) throw new DOMException("Aborted", "AbortError");
    const status = await getSession();
    if (status.state !== "connecting") return status;
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error("Timed out waiting for the ECU session.");
}
