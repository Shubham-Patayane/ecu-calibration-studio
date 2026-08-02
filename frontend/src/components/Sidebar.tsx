import "./Sidebar.css";
import { NAV_ITEMS } from "./navItems";

type SidebarProps = {
  activeView: string;
  onNavigate: (id: string) => void;
};

export function Sidebar({ activeView, onNavigate }: SidebarProps) {
  return (
    <nav className="sidebar">
      <ul className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className={`nav-link${activeView === item.id ? " is-active" : ""}`}
              onClick={() => onNavigate(item.id)}
            >
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d={item.icon} />
              </svg>
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
