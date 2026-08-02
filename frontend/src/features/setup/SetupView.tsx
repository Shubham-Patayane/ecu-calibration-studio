import { useState } from "react";
import "./SetupView.css";
import { importProfileFromDisk, saveProfileToDisk } from "./profileIo";
import { CAN_DRIVERS, PROTOCOLS, createBlankProfile, protocolLabel } from "./profiles";
import { Field, Panel, Readout } from "../../components/Panel";
import { EcuChip } from "../../components/icons";
import type { ConnectionState, EcuProfile, ProtocolId } from "../../types";

type SetupViewProps = {
  connection: ConnectionState;
  profiles: EcuProfile[];
  profile: EcuProfile | null;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (profile: EcuProfile) => void;
  onProfileUpdate: (profile: EcuProfile) => void;
  onToggleConnect: () => void;
};

export function SetupView({
  connection,
  profiles,
  profile,
  onSelectProfile,
  onCreateProfile,
  onProfileUpdate,
  onToggleConnect,
}: SetupViewProps) {
  const locked = connection !== "disconnected";
  const connected = connection === "connected";
  const connecting = connection === "connecting";

  const [draftName, setDraftName] = useState("");
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ioError, setIoError] = useState<string | null>(null);
  const showCreateForm = creating || profiles.length === 0;

  async function submitCreate() {
    if (!draftName.trim() || busy) return;
    setIoError(null);
    setBusy(true);
    try {
      const saved = await saveProfileToDisk(createBlankProfile(draftName));
      onCreateProfile(saved);
      setCreating(false);
      setDraftName("");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setIoError(error instanceof Error ? error.message : "Could not save the profile.");
    } finally {
      setBusy(false);
    }
  }

  async function handleImport() {
    if (locked || busy) return;
    setIoError(null);
    setBusy(true);
    try {
      const imported = await importProfileFromDisk();
      if (!imported) return;
      const next = profiles.some((item) => item.id === imported.id)
        ? { ...imported, id: `${imported.id}-import-${Date.now().toString(36)}` }
        : imported;
      onCreateProfile(next);
      setCreating(false);
      setDraftName("");
    } catch (error) {
      setIoError(error instanceof Error ? error.message : "Could not import the profile.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveCurrent() {
    if (!profile || locked || busy) return;
    setIoError(null);
    setBusy(true);
    try {
      onProfileUpdate(await saveProfileToDisk(profile));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setIoError(error instanceof Error ? error.message : "Could not save the profile.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="view">
      <header className="view-head">
        <h1>Setup</h1>
        <p>Pick an ECU profile, set up its transport, then open a session.</p>
      </header>

      <div className="setup-grid">
        <Panel title="ECU profiles">
          {profiles.length === 0 ? (
            <div className="setup-empty">
              <EcuChip className="setup-empty-chip" />
              <strong>No ECU profiles yet</strong>
              <span>Name this ECU, then choose where to save its profile file.</span>
            </div>
          ) : (
            <ul className="profile-list">
              {profiles.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`profile-card${profile?.id === item.id ? " is-active" : ""}`}
                    disabled={locked}
                    onClick={() => onSelectProfile(item.id)}
                  >
                    <span className="profile-card-dot" aria-hidden />
                    <span className="profile-card-body">
                      <strong>{item.label}</strong>
                      <span className="profile-card-meta mono">
                        {protocolLabel(item.protocol)} · {item.driver}:{item.channel}
                        {item.savedAs ? ` · ${item.savedAs}` : ""}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {showCreateForm && (
            <Field label="Profile name">
              <input
                type="text"
                value={draftName}
                disabled={locked || busy}
                placeholder="BenchECU"
                onChange={(event) => setDraftName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") void submitCreate();
                }}
              />
            </Field>
          )}

          {ioError && <p className="setup-error">{ioError}</p>}

          <div className="setup-actions">
            {showCreateForm ? (
              <>
                <button
                  type="button"
                  className="btn btn-go"
                  disabled={locked || busy || !draftName.trim()}
                  onClick={() => void submitCreate()}
                >
                  {busy ? "Saving…" : "Create profile…"}
                </button>
                {profiles.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={busy}
                    onClick={() => {
                      setCreating(false);
                      setIoError(null);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                className="btn btn-ghost"
                disabled={locked || busy}
                onClick={() => {
                  setCreating(true);
                  setDraftName("");
                  setIoError(null);
                }}
              >
                + New profile
              </button>
            )}

            <button
              type="button"
              className="btn btn-ghost"
              disabled={locked || busy}
              onClick={() => void handleImport()}
            >
              Import profile…
            </button>
          </div>
        </Panel>

        <Panel title="Transport">
          {profile ? (
            <>
              <p className="field-group">Protocol stack</p>
              <Field label="Protocol">
                <select
                  value={profile.protocol}
                  disabled={locked}
                  onChange={(event) =>
                    onProfileUpdate({ ...profile, protocol: event.target.value as ProtocolId })
                  }
                >
                  {PROTOCOLS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </Field>

              <p className="field-group">Interface</p>
              <Field label="Driver">
                <select
                  value={profile.driver}
                  disabled={locked}
                  onChange={(event) => onProfileUpdate({ ...profile, driver: event.target.value })}
                >
                  {CAN_DRIVERS.map((driver) => (
                    <option key={driver} value={driver}>
                      {driver}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Channel">
                <input
                  type="number"
                  min={0}
                  max={7}
                  value={profile.channel}
                  disabled={locked}
                  onChange={(event) =>
                    onProfileUpdate({ ...profile, channel: Number(event.target.value) })
                  }
                />
              </Field>

              <Field label="Bitrate">
                <select
                  value={profile.bitrate}
                  disabled={locked}
                  onChange={(event) =>
                    onProfileUpdate({ ...profile, bitrate: Number(event.target.value) })
                  }
                >
                  <option value={125000}>125 kbit/s</option>
                  <option value={250000}>250 kbit/s</option>
                  <option value={500000}>500 kbit/s</option>
                  <option value={1000000}>1000 kbit/s</option>
                </select>
              </Field>

              <p className="field-group">Addressing &amp; security</p>
              <Field label="Master CAN ID">
                <input
                  type="text"
                  value={profile.canIdMaster}
                  disabled={locked}
                  placeholder="0x600"
                  onChange={(event) =>
                    onProfileUpdate({ ...profile, canIdMaster: event.target.value })
                  }
                />
              </Field>

              <Field label="Slave CAN ID">
                <input
                  type="text"
                  value={profile.canIdSlave}
                  disabled={locked}
                  placeholder="0x601"
                  onChange={(event) =>
                    onProfileUpdate({ ...profile, canIdSlave: event.target.value })
                  }
                />
              </Field>

              <Field label="Seed / key">
                <input
                  type="text"
                  value={profile.seedKey}
                  disabled={locked}
                  placeholder="none"
                  onChange={(event) => onProfileUpdate({ ...profile, seedKey: event.target.value })}
                />
              </Field>

              <div className="setup-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={locked || busy}
                  onClick={() => void handleSaveCurrent()}
                >
                  Save profile…
                </button>
              </div>
            </>
          ) : (
            <p className="setup-hint">Select a profile to configure its transport.</p>
          )}
        </Panel>

        <Panel title="Session">
          {profile ? (
            <>
              <div className={`session-state is-${connection}`}>
                <span className="session-dot" aria-hidden />
                <span>
                  {connected ? "Session open" : connecting ? "Handshaking…" : "Ready to connect"}
                </span>
              </div>

              <Readout label="Profile" value={profile.label} />
              <Readout label="Stack" value={`${protocolLabel(profile.protocol)} on CAN`} />
              <Readout
                label="Interface"
                value={`${profile.driver} · ch ${profile.channel} · ${profile.bitrate / 1000} kbit/s`}
              />
              <Readout label="Addressing" value={`${profile.canIdMaster} → ${profile.canIdSlave}`} />
              {profile.savedAs && <Readout label="File" value={profile.savedAs} />}

              <div className="setup-actions">
                <button
                  type="button"
                  className={`btn ${connecting ? "btn-busy" : connected ? "btn-stop" : "btn-go"}`}
                  disabled={connecting}
                  onClick={onToggleConnect}
                >
                  {connecting ? "Connecting…" : connected ? "Close session" : "Open session"}
                </button>
              </div>
            </>
          ) : (
            <p className="setup-hint">Select a profile to open a session.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}
