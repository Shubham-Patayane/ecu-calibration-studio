import type { ReactNode } from "react";
import "./Panel.css";

type PanelProps = {
  title: string;
  /** Small glyph shown in the header, tinted with the accent colour. */
  icon?: ReactNode;
  /** One-line explainer rendered above the panel body. */
  hint?: string;
  children: ReactNode;
};

export function Panel({ title, icon, hint, children }: PanelProps) {
  return (
    <section className="panel">
      <header className="panel-head">
        <h2>
          {icon && (
            <span className="panel-icon" aria-hidden>
              {icon}
            </span>
          )}
          {title}
        </h2>
      </header>
      <div className="panel-body">
        {hint && <p className="panel-hint">{hint}</p>}
        {children}
      </div>
    </section>
  );
}

type FieldProps = {
  label: string;
  children: ReactNode;
};

export function Field({ label, children }: FieldProps) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <span className="field-control">{children}</span>
    </label>
  );
}

type ReadoutProps = {
  label: string;
  value: string;
};

export function Readout({ label, value }: ReadoutProps) {
  return (
    <div className="readout">
      <span className="readout-label">{label}</span>
      <span className="readout-value">{value}</span>
    </div>
  );
}
