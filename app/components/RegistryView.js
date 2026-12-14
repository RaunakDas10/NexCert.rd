"use client";

import { useState } from "react";
import { doneCount, downloadBlob, fname, gid, statusOf } from "../lib/helpers";
import {
  exportCertificatesZip,
  exportRegisterFile,
  generateOneCertificate,
  loadFonts,
} from "../lib/pdfEngine";

export default function RegistryView({
  state,
  onRefresh,
  showToast,
  addLog,
  onOpenPreviewModal,
}) {
  const [zipping, setZipping] = useState(false);
  const d = doneCount(state);
  const q = state.q.toLowerCase();
  const visibleIndices = state.rows
    .map((_, i) => i)
    .filter((i) => {
      const r = state.rows[i];
      return (
        (!state.fs || statusOf(state, i) === state.fs) &&
        (!q ||
          String(r.name).toLowerCase().includes(q) ||
          gid(state, i).toLowerCase().includes(q))
      );
    })
    .slice(0, 500);

  const handleRegen = async (i) => {
    try {
      await loadFonts(state.fields);
      const b = await generateOneCertificate(state, i);
      state.res[i] = { s: "ok", bytes: b, v: (state.res[i]?.v || 0) + 1 };
      addLog(`Reissued ${state.rows[i].name}`);
    } catch (e) {
      state.res[i] = {
        s: "fail",
        err: String(e.message),
        v: state.res[i]?.v || 1,
      };
    }
    onRefresh();
  };

  const allVisibleSelected =
    visibleIndices.length > 0 && visibleIndices.every((i) => state.chk.has(i));

  const handleToggleAll = (checked) => {
    visibleIndices.forEach((i) => {
      if (checked) state.chk.add(i);
      else state.chk.delete(i);
    });
    onRefresh();
  };

  const handleZip = async (indices) => {
    setZipping(true);
    try {
      await exportCertificatesZip(state, indices, showToast);
    } finally {
      setZipping(false);
    }
  };

  const handleZipAll = () => {
    const okIndices = state.rows
      .map((_, i) => i)
      .filter((i) => state.res[i]?.s === "ok");
    handleZip(okIndices);
  };

  const handleToggleRevoke = (i) => {
    const r = state.res[i];
    if (!r) return;
    r.s = r.s === "rev" ? "ok" : "rev";
    onRefresh();
  };

  return (
    <div className="card">
      <h2>Certificate registry</h2>
      <p>
        This register covers the current browser session only. Export it to keep
        permanent records. Revoking here does not affect anyone else&apos;s
        copy.
      </p>
      <div className="row">
        <input
          id="q"
          placeholder="Search name or ID"
          aria-label="Search"
          value={state.q}
          onChange={(e) => {
            state.q = e.target.value;
            onRefresh();
          }}
        />
        <select
          aria-label="Status"
          value={state.fs}
          onChange={(e) => {
            state.fs = e.target.value;
            onRefresh();
          }}
        >
          {["", "Pending", "Generated", "Reissued", "Failed", "Revoked"].map(
            (x) => (
              <option key={x} value={x}>
                {x || "All statuses"}
              </option>
            )
          )}
        </select>
        <button
          className="btn p"
          disabled={zipping || !d}
          onClick={handleZipAll}
        >
          {zipping ? "Preparing ZIP…" : `Download all as ZIP${d ? ` (${d})` : ""}`}
        </button>
        <button
          className="btn"
          disabled={zipping}
          onClick={() => handleZip([...state.chk])}
        >
          Download selected{state.chk.size ? ` (${state.chk.size})` : ""} (ZIP)
        </button>
        <button
          className="btn"
          onClick={() => exportRegisterFile(state, "xlsx", showToast)}
        >
          Export Excel
        </button>
        <button
          className="btn"
          onClick={() => exportRegisterFile(state, "csv", showToast)}
        >
          Export CSV
        </button>
      </div>

      {state.rows.length ? (
        <div className="tw" style={{ marginTop: 12 }}>
          <table>
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    aria-label="Select all visible"
                    onChange={(e) => handleToggleAll(e.target.checked)}
                  />
                </th>
                <th>Certificate ID</th>
                <th>Participant</th>
                <th>Event</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody id="rb">
              {visibleIndices.map((i) => {
                const r = state.rows[i];
                const s = statusOf(state, i);
                const has = state.res[i] && state.res[i].bytes;
                return (
                  <tr key={i}>
                    <td>
                      <input
                        type="checkbox"
                        checked={state.chk.has(i)}
                        aria-label={`Select ${r.name}`}
                        onChange={(e) => {
                          if (e.target.checked) state.chk.add(i);
                          else state.chk.delete(i);
                          onRefresh();
                        }}
                      />
                    </td>
                    <td>{gid(state, i) || "–"}</td>
                    <td>
                      <input
                        value={r.name || ""}
                        aria-label="Name"
                        onChange={(e) => {
                          state.rows[i].name = e.target.value;
                          onRefresh();
                        }}
                      />
                    </td>
                    <td>{state.ev.event_name}</td>
                    <td>
                      <span className="pill">{s}</span>
                    </td>
                    <td className="row reg-actions" style={{ flexWrap: "nowrap" }}>
                      <button
                        className="btn"
                        onClick={() => onOpenPreviewModal(i)}
                      >
                        Preview
                      </button>
                      {has ? (
                        <button
                          className="btn"
                          onClick={() =>
                            downloadBlob(
                              fname(state, i),
                              new Blob([state.res[i].bytes], {
                                type: "application/pdf",
                              })
                            )
                          }
                        >
                          Download
                        </button>
                      ) : null}
                      <button className="btn" onClick={() => handleRegen(i)}>
                        {has ? "Regenerate" : "Generate"}
                      </button>
                      {has ? (
                        <button
                          className="btn d"
                          onClick={() => handleToggleRevoke(i)}
                        >
                          {s === "Revoked" ? "Restore" : "Revoke"}
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty" style={{ marginTop: 12 }}>
          No records yet. Add participants in Create certificates.
        </div>
      )}
    </div>
  );
}
