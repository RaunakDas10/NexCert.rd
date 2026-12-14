"use client";

import { useEffect } from "react";
import { gid } from "../lib/helpers";
import Stage from "./Stage";

export default function PreviewModal({ state, onClose, onRefresh }) {
  const i = state.pv;
  const r = state.rows[i];

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!state.modalOpen || !r) return null;

  const move = (d) => {
    if (!state.rows.length) return;
    state.pv = (state.pv + d + state.rows.length) % state.rows.length;
    onRefresh();
  };

  return (
    <div
      id="modal"
      className="modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="mc" role="dialog" aria-label="Certificate preview">
        <div
          className="row"
          style={{ justifyContent: "space-between", marginBottom: 10 }}
        >
          <b>
            {r.name || `Row ${i + 1}`} {gid(state, i)}
          </b>
          <div className="row">
            <button
              className="btn"
              aria-label="Previous"
              onClick={() => move(-1)}
            >
              ‹
            </button>
            <button
              className="btn"
              aria-label="Next"
              onClick={() => move(1)}
            >
              ›
            </button>
            <button className="btn p" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
        <Stage
          state={state}
          editable={false}
          index={i}
          onRefresh={onRefresh}
        />
      </div>
    </div>
  );
}
