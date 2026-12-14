"use client";

import { useState } from "react";
import { doneCount } from "../lib/helpers";
import {
  exportCertificatesZip,
  exportRegisterFile,
  generateOneCertificate,
  loadFonts,
} from "../lib/pdfEngine";

export default function StepGenerate({
  state,
  onRefresh,
  showToast,
  addLog,
  onGoView,
}) {
  const [zipping, setZipping] = useState(false);
  const n = state.rows.length;
  const d = doneCount(state);
  const failedEntries = Object.entries(state.res).filter(
    ([, r]) => r.s === "fail"
  );
  const p = state.prog;

  const runGen = async (list) => {
    if (state.busy) return;
    state.busy = true;
    state.stop = false;
    state.prog = [0, list.length];
    onRefresh();
    await loadFonts(state.fields);
    let count = 0;
    for (const i of list) {
      if (state.stop) break;
      try {
        const b = await generateOneCertificate(state, i);
        const old = state.res[i];
        state.res[i] = { s: "ok", bytes: b, v: old ? old.v : 1 };
      } catch (e) {
        state.res[i] = {
          s: "fail",
          err: String(e.message || e).slice(0, 140),
          v: state.res[i]?.v || 1,
        };
      }
      count++;
      state.prog = [count, list.length];
      onRefresh();
      if (count % 4 === 0) {
        await new Promise((r) => setTimeout(r));
      }
    }
    state.busy = false;
    addLog(`Generated ${count} certificates`);
    onRefresh();
  };

  const handleGenerate = () => {
    runGen(
      state.rows
        .map((_, i) => i)
        .filter((i) => !state.res[i] || state.res[i].s === "fail")
    );
  };

  const handleRetry = () => {
    runGen(
      state.rows.map((_, i) => i).filter((i) => state.res[i]?.s === "fail")
    );
  };

  const handleZipAll = async () => {
    const okIndices = state.rows
      .map((_, i) => i)
      .filter((i) => state.res[i]?.s === "ok");
    setZipping(true);
    try {
      await exportCertificatesZip(state, okIndices, showToast);
    } finally {
      setZipping(false);
    }
  };

  return (
    <>
      <div className="card">
        <h2>Generate {n} certificates</h2>
        <p>
          Nothing starts until you press Generate. Built for bulk—comfortably
          generates 500–1,500+ certificates in one browser batch (keep templates
          under 500 KB for largest events).
        </p>
        <div className="row">
          <button
            className="btn p"
            disabled={state.busy || !n || !state.tpl}
            onClick={handleGenerate}
          >
            {state.busy
              ? "Generating…"
              : d
              ? "Generate remaining"
              : "Generate certificates"}
          </button>
          {state.busy ? (
            <button
              className="btn"
              onClick={() => {
                state.stop = true;
              }}
            >
              Stop
            </button>
          ) : null}
        </div>

        <div className="bar" style={{ margin: "14px 0 6px" }}>
          <i id="bar" style={{ width: `${p[1] ? (p[0] / p[1]) * 100 : 0}%` }} />
        </div>
        <div id="pt">
          {p[0]} of {p[1]} processed
        </div>
        <p style={{ marginTop: 10 }}>
          <span className="ok">{d} succeeded</span> ·{" "}
          <span className="er">{failedEntries.length} failed</span>
        </p>

        {failedEntries.length ? (
          <>
            <button className="btn" onClick={handleRetry}>
              Retry {failedEntries.length} failed
            </button>
            {failedEntries.slice(0, 8).map(([i, r]) => (
              <div key={i} className="er">
                {state.rows[+i]?.name || `Row ${+i + 1}`}: {r.err}
              </div>
            ))}
          </>
        ) : null}
      </div>

      {d ? (
        <div className="card">
          <h2>Download</h2>
          <div className="row">
            <button className="btn p" disabled={zipping} onClick={handleZipAll}>
              {zipping ? "Preparing ZIP…" : `Download all as ZIP (${d})`}
            </button>
            <button
              className="btn"
              onClick={() => exportRegisterFile(state, "xlsx", showToast)}
            >
              Register (Excel)
            </button>
            <button
              className="btn"
              onClick={() => exportRegisterFile(state, "csv", showToast)}
            >
              Register (CSV)
            </button>
            <button className="btn" onClick={() => onGoView("reg")}>
              Open registry
            </button>
          </div>
          <p style={{ marginTop: 10 }}>
            Text is drawn with your chosen fonts as an image layer on top of
            your template, so it matches the preview but is not selectable.
          </p>
        </div>
      ) : null}
    </>
  );
}
