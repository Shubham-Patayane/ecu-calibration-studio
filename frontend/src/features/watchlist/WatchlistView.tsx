import { useEffect, useRef, useState } from "react";
import "./WatchlistView.css";
import { Panel } from "../../components/Panel";
import { daqWebSocketUrl, listMeasurements, parseDaqMessage, subscribeMeasurements } from "../../api/client";
import type { ConnectionState } from "../../types";

const FLASH_MS = 280;

type WatchlistViewProps = {
  connection: ConnectionState;
  /** DAQ push interval chosen on Setup — reopens the socket when it changes. */
  pollMs: number;
  onGoToSetup: () => void;
};

type LiveRow = {
  name: string;
  unit: string;
  rateHz: number;
  decimals: number;
  value: number | null;
};

export function WatchlistView({ connection, pollMs, onGoToSetup }: WatchlistViewProps) {
  const connected = connection === "connected";
  const connecting = connection === "connecting";

  const [rows, setRows] = useState<LiveRow[]>([]);
  const [flashed, setFlashed] = useState<Record<string, boolean>>({});
  const [streamError, setStreamError] = useState<string | null>(null);

  const prevValues = useRef<Record<string, number>>({});
  const flashTimers = useRef<Record<string, number>>({});

  // Load catalogue + subscribe once when we become connected.
  useEffect(() => {
    if (!connected) {
      setRows([]);
      setStreamError(null);
      prevValues.current = {};
      return;
    }

    let cancelled = false;

    void (async () => {
      try {
        const measurements = await listMeasurements();
        if (cancelled) return;
        await subscribeMeasurements(measurements.map((item) => item.name));
        if (cancelled) return;
        setRows(
          measurements.map((item) => ({
            name: item.name,
            unit: item.unit,
            rateHz: item.rate_hz,
            decimals: item.decimals,
            value: null,
          })),
        );
      } catch (error) {
        if (!cancelled) {
          setStreamError(error instanceof Error ? error.message : "Could not load measurements.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [connected]);

  // Stream samples over WebSocket while connected.
  useEffect(() => {
    if (!connected) return;

    const socket = new WebSocket(daqWebSocketUrl(pollMs));
    setStreamError(null);

    socket.onmessage = (event) => {
      try {
        const message = parseDaqMessage(String(event.data));
        if (message.type !== "daq" || message.samples.length === 0) return;

        const byName = new Map(message.samples.map((sample) => [sample.name, sample.value]));
        const changed: Record<string, boolean> = {};

        setRows((current) =>
          current.map((row) => {
            const nextValue = byName.get(row.name);
            if (nextValue === undefined) return row;
            const rounded = Number(nextValue.toFixed(row.decimals));
            const prev = prevValues.current[row.name];
            if (prev !== undefined && prev !== rounded) {
              changed[row.name] = true;
              window.clearTimeout(flashTimers.current[row.name]);
              flashTimers.current[row.name] = window.setTimeout(() => {
                setFlashed((map) => {
                  if (!map[row.name]) return map;
                  const copy = { ...map };
                  delete copy[row.name];
                  return copy;
                });
              }, FLASH_MS);
            }
            prevValues.current[row.name] = rounded;
            return { ...row, value: nextValue };
          }),
        );

        if (Object.keys(changed).length > 0) {
          setFlashed((map) => ({ ...map, ...changed }));
        }
      } catch {
        setStreamError("Bad DAQ message from the backend.");
      }
    };

    socket.onerror = () => {
      setStreamError("DAQ WebSocket error — is the backend running?");
    };

    return () => {
      socket.close();
      for (const timer of Object.values(flashTimers.current)) window.clearTimeout(timer);
      flashTimers.current = {};
    };
  }, [connected, pollMs]);

  return (
    <div className="view">
      <header className="view-head">
        <h1>Watchlist</h1>
        <p>
          {connected
            ? "Live stream from the backend DAQ WebSocket (testdata — not a real ECU)."
            : connecting
              ? "Waiting for the session handshake…"
              : "Open a session to stream live measurements from the ECU."}
        </p>
      </header>

      {!connected ? (
        <div className="watch-empty">
          <div className="watch-empty-wave" aria-hidden>
            <svg viewBox="0 0 64 32" fill="none">
              <path
                d="M2 16h8l4-10 6 20 5-14 5 10 4-6h28"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <strong>{connecting ? "Connecting…" : "No live session"}</strong>
          <span>
            {connecting
              ? "Measurements will appear here as soon as the link is up."
              : "Connect from Setup to start the signal stream."}
          </span>
          {!connecting && (
            <button type="button" className="btn btn-go" onClick={onGoToSetup}>
              Go to Setup
            </button>
          )}
        </div>
      ) : (
        <Panel title="Live signals">
          <div className="watch-meta">
            <span>
              <b className="mono">{rows.length}</b> signals
            </span>
            <span>
              every <b className="mono">{pollMs} ms</b>
            </span>
            <span className="watch-meta-live">
              <i className="watch-live-dot" aria-hidden />
              Streaming
            </span>
          </div>

          {streamError && <p className="watch-error">{streamError}</p>}

          <div className="watch-table-wrap">
            <table className="watch-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th className="is-num">Value</th>
                  <th>Unit</th>
                  <th className="is-num">Rate</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.name} className={flashed[row.name] ? "is-flash" : undefined}>
                    <td className="watch-name">{row.name}</td>
                    <td className="watch-value mono is-num">
                      {row.value === null ? "—" : row.value.toFixed(row.decimals)}
                    </td>
                    <td className="watch-unit">{row.unit}</td>
                    <td className="watch-rate mono is-num">{row.rateHz} Hz</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}
