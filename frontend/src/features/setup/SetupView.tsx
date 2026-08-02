import { useState } from "react";
import "./SetupView.css";
import { importProfileFromDisk, saveProfileToDisk } from "./profileIo";
import { CAN_DRIVERS, PROTOCOLS, createBlankProfile, protocolLabel } from "./profiles";
import { POLL_INTERVALS_MS, pollLabel } from "./pollRates";
import { ProfileIcon, SessionIcon, TransportIcon } from "./setupIcons";
import { SetupHero } from "./SetupHero";
import { Field, Panel, Readout } from "../../components/Panel";
import { EcuChip } from "../../components/icons";
import type { ConnectionState, EcuProfile, ProtocolId } from "../../types";

type SetupViewProps = {
  connection: ConnectionState;
  profiles: EcuProfile[];
  profile: EcuProfile | null;
  sessionError?: string | null;
  pollMs: number;
  onSelectProfile: (id: string) => void;
  onClearProfile: () => void;
  onCreateProfile: (profile: EcuProfile) => void;
  onProfileUpdate: (profile: EcuProfile) => void;
  onPollMsChange: (intervalMs: number) => void;
  onToggleConnect: () => void;
  onGoToWatchlist: () => void;
};

export function SetupView({
  connection,
  profiles,
  profile,
  sessionError,
  pollMs,
  onSelectProfile,
  onClearProfile,
  onCreateProfile,
  onProfileUpdate,
  onPollMsChange,
  onToggleConnect,
  onGoToWatchlist,
}: SetupViewProps) {
  const locked = connection === "connecting" || connection === "connected";
  const connected = connection === "connected";
  const connecting = connection === "connecting";
  const errored = connection === "error";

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
    <div className="view setup-main">
      <SetupHero connection={connection} profiles={profiles} profile={profile} />

      <div className="setup-layout">
        <section className="setup-zone" aria-labelledby="setup-zone-profile">
          <header className="setup-zone-head">
            <h3 id="setup-zone-profile">ECU profile</h3>
            <p>
              Create a profile or import one from disk, then pick the ECU you are working on. The
              selected profile owns the whole transport stack.
            </p>
          </header>

          <Panel
            title="ECU profiles"
            icon={<ProfileIcon />}
            hint="Profiles are plain JSON files, so a bench setup travels with the team."
          >
            {profiles.length === 0 ? (
              <div className="setup-empty">
                <EcuChip className="setup-empty-chip" />
                <strong>No ECU profiles yet</strong>
                <span>Name this ECU, then choose where to save its profile file.</span>
              </div>
            ) : (
              <ul className="profile-list">
                {profiles.map((item) => {
                  const isActive = profile?.id === item.id;
                  return (
                    <li key={item.id} className={`profile-row${isActive ? " is-active" : ""}`}>
                      <button
                        type="button"
                        className={`profile-card${isActive ? " is-active" : ""}`}
                        disabled={locked}
                        aria-pressed={isActive}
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

                      {isActive && (
                        <button
                          type="button"
                          className="profile-clear"
                          disabled={locked}
                          title={
                            locked
                              ? "Close the session before clearing the selection"
                              : "Clear this selection"
                          }
                          aria-label={`Clear selection of ${item.label}`}
                          onClick={onClearProfile}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
                            <path d="M6 6l12 12M18 6L6 18" strokeWidth="2.5" strokeLinecap="round" />
                          </svg>
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            {showCreateForm && (
              <>
                <div className="setup-divider" />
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
              </>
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

              {profile && !showCreateForm && (
                <button
                  type="button"
                  className="btn btn-ghost setup-action-end"
                  disabled={locked}
                  onClick={onClearProfile}
                >
                  Clear selection
                </button>
              )}
            </div>
          </Panel>
        </section>

        <section className="setup-zone" aria-labelledby="setup-zone-transport">
          <header className="setup-zone-head">
            <h3 id="setup-zone-transport">Transport</h3>
            <p>
              Protocol stack, CAN interface and addressing for the selected profile. These fields
              lock while a session is open.
            </p>
          </header>

          <Panel
            title="Transport"
            icon={<TransportIcon />}
            hint="Match these to the bench harness — the backend uses them verbatim on connect."
          >
            {profile ? (
              <>
                <p className="field-group">Protocol stack</p>
                <div className="field-columns">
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
                </div>

                <p className="field-group">Interface</p>
                <div className="field-columns">
                  <Field label="Driver">
                    <select
                      value={profile.driver}
                      disabled={locked}
                      onChange={(event) =>
                        onProfileUpdate({ ...profile, driver: event.target.value })
                      }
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
                </div>

                <p className="field-group">Addressing &amp; security</p>
                <div className="field-columns">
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
                      onChange={(event) =>
                        onProfileUpdate({ ...profile, seedKey: event.target.value })
                      }
                    />
                  </Field>
                </div>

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
        </section>

        <section className="setup-zone" aria-labelledby="setup-zone-session">
          <header className="setup-zone-head">
            <h3 id="setup-zone-session">Session</h3>
            <p>
              Review the stack, pick a poll interval, then open the link. The backend handles the
              handshake and starts streaming measurements.
            </p>
          </header>

          <Panel
            title="Session"
            icon={<SessionIcon />}
            hint="The poll interval sets how often the DAQ socket pushes a new sample set."
          >
            {profile ? (
              <>
                <div className={`session-state is-${connection}`}>
                  <span className="session-dot" aria-hidden />
                  <span>
                    {connected
                      ? "Session open"
                      : connecting
                        ? "Handshaking…"
                        : errored
                          ? "Connection failed"
                          : "Ready to connect"}
                  </span>
                </div>

                {sessionError && <p className="setup-error">{sessionError}</p>}

                <div className="field-columns">
                  <Readout label="Profile" value={profile.label} />
                  <Readout label="Stack" value={`${protocolLabel(profile.protocol)} on CAN`} />
                  <Readout
                    label="Interface"
                    value={`${profile.driver} · ch ${profile.channel} · ${profile.bitrate / 1000} kbit/s`}
                  />
                  <Readout
                    label="Addressing"
                    value={`${profile.canIdMaster} → ${profile.canIdSlave}`}
                  />
                  {profile.savedAs && <Readout label="File" value={profile.savedAs} />}
                </div>

                <div className="setup-connect-bar">
                  <div className="setup-poll-group">
                    <Field label="Poll interval">
                      <select
                        value={pollMs}
                        onChange={(event) => onPollMsChange(Number(event.target.value))}
                      >
                        {POLL_INTERVALS_MS.map((ms) => (
                          <option key={ms} value={ms}>
                            {pollLabel(ms)}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <p className="setup-poll-hint">
                      {connected
                        ? "Reconnects the DAQ stream when changed."
                        : "Applies when the stream opens."}
                    </p>
                  </div>

                  <div className="setup-connect-action">
                    <button
                      type="button"
                      className={`btn btn-lg ${connecting ? "btn-busy" : connected ? "btn-stop" : "btn-go"}`}
                      disabled={connecting}
                      onClick={onToggleConnect}
                    >
                      {connecting
                        ? "Connecting…"
                        : connected
                          ? "Close session"
                          : errored
                            ? "Retry session"
                            : "Open session"}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <p className="setup-hint">Select a profile to open a session.</p>
            )}
          </Panel>
        </section>
      </div>

      <footer className="setup-footer">
        <div className="setup-footer-copy">
          <strong>{connected ? "Session is live" : "Not connected yet"}</strong>
          <span>
            {connected
              ? "Measurements are streaming — head to the watchlist to see them."
              : "Open a session above, or browse the watchlist to see what lands there."}
          </span>
        </div>

        <button type="button" className="btn btn-cta" onClick={onGoToWatchlist}>
          Continue to watchlist
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </footer>
    </div>
  );
}
