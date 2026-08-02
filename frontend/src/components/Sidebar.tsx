import { useEffect, useRef, useState } from "react";
import "./Sidebar.css";
import { NAV_ITEMS } from "./navItems";

/** How long the pointer must rest on the rail before it flies out. */
const PEEK_DELAY_MS = 2000;
const STORAGE_KEY = "calibration-studio.sidebar-collapsed";

function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

type SidebarProps = {
  activeView: string;
  onNavigate: (id: string) => void;
};

export function Sidebar({ activeView, onNavigate }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [peeking, setPeeking] = useState(false);
  const [arming, setArming] = useState(false);
  const peekTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, collapsed ? "1" : "0");
    } catch {
      /* private mode — the preference just won't stick */
    }
  }, [collapsed]);

  useEffect(() => () => window.clearTimeout(peekTimer.current), []);

  function armPeek() {
    if (!collapsed || peeking) return;
    window.clearTimeout(peekTimer.current);
    setArming(true);
    peekTimer.current = window.setTimeout(() => {
      setArming(false);
      setPeeking(true);
    }, PEEK_DELAY_MS);
  }

  function endPeek() {
    window.clearTimeout(peekTimer.current);
    setArming(false);
    setPeeking(false);
  }

  /** Keyboard users get the flyout immediately — they cannot hover to wait. */
  function peekNow() {
    if (!collapsed) return;
    window.clearTimeout(peekTimer.current);
    setArming(false);
    setPeeking(true);
  }

  function pinOpen() {
    window.clearTimeout(peekTimer.current);
    setArming(false);
    setPeeking(false);
    setCollapsed(false);
  }

  function toggleCollapsed() {
    window.clearTimeout(peekTimer.current);
    setArming(false);
    setPeeking(false);
    setCollapsed((value) => !value);
  }

  const open = !collapsed || peeking;
  const railOnly = collapsed && !peeking;

  const slotClass = [
    "sidebar-slot",
    collapsed ? "is-collapsed" : "",
    peeking ? "is-peeking" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={slotClass}>
      <nav
        className="sidebar"
        onMouseEnter={armPeek}
        onMouseLeave={endPeek}
        onFocusCapture={peekNow}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) endPeek();
        }}
      >
        {arming && (
          <span
            className="sidebar-arm"
            style={{ animationDuration: `${PEEK_DELAY_MS}ms` }}
            aria-hidden
          />
        )}

        <div className="sidebar-head">
          <span className="sidebar-head-label">Views</span>

          {peeking && (
            <button
              type="button"
              className="sidebar-btn sidebar-pin"
              title="Keep the sidebar open"
              aria-label="Pin the sidebar open"
              onClick={pinOpen}
            >
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M12 17v5" />
                <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
              </svg>
            </button>
          )}

          <button
            type="button"
            className="sidebar-btn sidebar-toggle"
            title={collapsed ? "Expand the sidebar" : "Minimise to icons"}
            aria-label={collapsed ? "Expand the sidebar" : "Minimise the sidebar to icons"}
            aria-expanded={open}
            onClick={toggleCollapsed}
          >
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        </div>

        <ul className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={`nav-link${activeView === item.id ? " is-active" : ""}`}
                title={railOnly ? item.label : undefined}
                aria-label={item.label}
                aria-current={activeView === item.id ? "page" : undefined}
                onClick={() => {
                  onNavigate(item.id);
                  endPeek();
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d={item.icon} />
                </svg>
                <span className="nav-label">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>

        <p className="sidebar-foot">{collapsed ? "Pin to keep open" : "Pinned open"}</p>
      </nav>
    </div>
  );
}
