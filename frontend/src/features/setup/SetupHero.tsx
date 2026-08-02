import { EcuChip, type EcuChipTone } from "../../components/icons";
import type { ConnectionState, EcuProfile } from "../../types";
import { protocolLabel } from "./profiles";

type StepState = "done" | "active" | "pending";

type SetupHeroProps = {
  connection: ConnectionState;
  profiles: EcuProfile[];
  profile: EcuProfile | null;
};

function stepClass(state: StepState) {
  return state === "pending" ? "setup-step" : `setup-step is-${state}`;
}

export function SetupHero({ connection, profiles, profile }: SetupHeroProps) {
  const connected = connection === "connected";

  const profileState: StepState = profile ? "done" : profiles.length > 0 ? "active" : "pending";
  const transportState: StepState = profile?.savedAs ? "done" : profile ? "active" : "pending";
  const sessionState: StepState = connected ? "done" : profile ? "active" : "pending";

  const steps = [profileState, transportState, sessionState];
  const doneCount = steps.filter((state) => state === "done").length;
  const progressPct = Math.round((doneCount / steps.length) * 100);

  const chipTone: EcuChipTone =
    connection === "connected"
      ? "ok"
      : connection === "connecting"
        ? "warn"
        : connection === "error"
          ? "stop"
          : "neutral";

  return (
    <section className="setup-hero" aria-label="Getting started">
      <div className="setup-hero-glow" aria-hidden />
      <div className="setup-hero-grid-bg" aria-hidden />

      <div className="setup-hero-content">
        <div className="setup-hero-top">
          <EcuChip
            className="setup-hero-chip"
            size="4rem"
            tone={chipTone}
            title={`ECU link ${connection}`}
          />

          <div className="setup-hero-copy">
            <span className="setup-hero-badge">Calibration bench</span>
            <h1>Calibration Studio</h1>
            <p className="setup-hero-lead">
              Pick an ECU profile, configure its CAN transport, then open a session. Profiles are
              plain JSON on disk, so you can share a calibration setup with the rest of the team.
            </p>
          </div>

          <div className="setup-hero-ring" aria-hidden>
            <svg viewBox="0 0 36 36">
              <path
                className="setup-hero-ring-bg"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="setup-hero-ring-fill"
                strokeDasharray={`${progressPct}, 100`}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="setup-hero-ring-label mono">{progressPct}%</span>
          </div>
        </div>

        <div className="setup-workflow">
          <div className={stepClass(profileState)}>
            <span className="setup-step-num">{profileState === "done" ? "✓" : "1"}</span>
            <span className="setup-step-title">ECU profile</span>
            <span className="setup-step-desc">Create or import a profile file</span>
          </div>
          <div className={stepClass(transportState)}>
            <span className="setup-step-num">{transportState === "done" ? "✓" : "2"}</span>
            <span className="setup-step-title">Transport</span>
            <span className="setup-step-desc">Protocol, driver, CAN IDs, bitrate</span>
          </div>
          <div className={stepClass(sessionState)}>
            <span className="setup-step-num">{sessionState === "done" ? "✓" : "3"}</span>
            <span className="setup-step-title">Session</span>
            <span className="setup-step-desc">Open the link and stream signals</span>
          </div>
        </div>

        <div className="setup-stats">
          <div className="setup-stat">
            <div className="setup-stat-value mono">{profiles.length}</div>
            <div className="setup-stat-label">Profiles</div>
          </div>
          <div className="setup-stat">
            <div className="setup-stat-value mono">
              {profile ? protocolLabel(profile.protocol) : "—"}
            </div>
            <div className="setup-stat-label">Protocol</div>
          </div>
          <div className="setup-stat">
            <div className="setup-stat-value mono">
              {profile ? `${profile.driver}:${profile.channel}` : "—"}
            </div>
            <div className="setup-stat-label">Interface</div>
          </div>
          <div className="setup-stat">
            <div className="setup-stat-value mono">
              {profile ? `${profile.bitrate / 1000}k` : "—"}
            </div>
            <div className="setup-stat-label">Bitrate</div>
          </div>
        </div>
      </div>
    </section>
  );
}
