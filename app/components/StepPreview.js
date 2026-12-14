"use client";

import { dups } from "../lib/helpers";
import Stage from "./Stage";

export default function StepPreview({ state, onRefresh }) {
  const n = state.rows.length;
  const miss = state.rows.filter((r) => !String(r.name || "").trim()).length;
  const long = state.rows.filter(
    (r) => String(r.name || "").length > 40
  ).length;
  const di = state.idMode === "existing" ? dups(state, "id").size : 0;

  const warnings = [
    !n && "No participants added.",
    !state.tpl && "No template uploaded.",
    miss && `${miss} records have no name and will fail.`,
    long &&
      `${long} names are over 40 characters and will shrink to fit.`,
    di && `${di} duplicate certificate IDs.`,
    state.idMode === "existing" &&
      state.rows.some((r) => !String(r.id || "").trim()) &&
      "Some rows have no ID.",
  ].filter(Boolean);

  const movePreview = (d) => {
    if (!state.rows.length) return;
    state.pv = (state.pv + d + state.rows.length) % state.rows.length;
    onRefresh();
  };

  return (
    <div className="card">
      <div
        className="row"
        style={{ justifyContent: "space-between", marginBottom: 12 }}
      >
        <div className="row">
          <button
            className="btn"
            aria-label="Previous"
            onClick={() => movePreview(-1)}
          >
            ‹
          </button>
          <span>
            Record {n ? state.pv + 1 : 0} of {n}
          </span>
          <button
            className="btn"
            aria-label="Next"
            onClick={() => movePreview(1)}
          >
            ›
          </button>
        </div>
      </div>

      <div id="sw">
        <Stage
          state={state}
          editable={false}
          index={state.pv}
          onRefresh={onRefresh}
        />
      </div>

      {warnings.length ? (
        <div style={{ marginTop: 12 }} className="wn">
          {warnings.map((x, idx) => (
            <div key={idx}>⚠ {x}</div>
          ))}
        </div>
      ) : (
        <p style={{ marginTop: 12 }} className="ok">
          No problems found.
        </p>
      )}
    </div>
  );
}
