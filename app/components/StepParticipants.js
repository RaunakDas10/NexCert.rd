"use client";

import { useState } from "react";
import { dups } from "../lib/helpers";
import { readSpreadsheetFile } from "../lib/pdfEngine";

export default function StepParticipants({
  state,
  onRefresh,
  showToast,
  addLog,
}) {
  const [pasteText, setPasteText] = useState("");
  const [newColName, setNewColName] = useState("");

  const I = state.imp;
  const miss = state.rows.filter((r) => !String(r.name || "").trim()).length;
  const dn = dups(state, "name");
  const di = dups(state, "id");

  const handleAddNames = () => {
    const lines = pasteText
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean);
    if (!lines.length) {
      showToast("Paste at least one name.");
      return;
    }
    state.rows.push(...lines.map((n) => ({ name: n })));
    state.res = {};
    addLog(`Added ${lines.length} names`);
    setPasteText("");
    onRefresh();
  };

  const handleFileUpload = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const parsed = await readSpreadsheetFile(f, showToast);
    if (parsed) {
      state.imp = parsed;
      onRefresh();
    }
  };

  const handleImport = () => {
    const { d, hd, nm, id, ro } = state.imp;
    const ex = hd.filter((h) => ![nm, id, ro].includes(h));
    state.cols = ["name", "id", "role", ...ex];
    state.rows = d.map((r) => {
      const o = {
        name: String(r[nm] ?? "").trim(),
        id: id ? String(r[id]).trim() : "",
        role: ro ? String(r[ro]).trim() : "",
      };
      ex.forEach((h) => {
        o[h] = String(r[h] ?? "");
      });
      return o;
    });
    if (id) state.idMode = "existing";
    state.imp = null;
    state.res = {};
    addLog(`Imported ${state.rows.length} records`);
    onRefresh();
  };

  const handleAddRow = () => {
    state.rows.push({ name: "" });
    onRefresh();
  };

  const handleAddCol = () => {
    const c = newColName.trim();
    if (!c || state.cols.includes(c)) {
      showToast("Enter a new, unused column name.");
      return;
    }
    state.cols.push(c);
    setNewColName("");
    onRefresh();
  };

  const handleCellPaste = (e, rowIdx, colIdx) => {
    const tx = e.clipboardData?.getData("text") || "";
    if (!/[\t\n]/.test(tx.trim())) return;
    e.preventDefault();
    tx.trim()
      .split(/\r?\n/)
      .forEach((ln, j) => {
        while (!state.rows[rowIdx + j]) state.rows.push({ name: "" });
        ln.split("\t").forEach((cellVal, k) => {
          const col = state.cols[colIdx + k];
          if (col) state.rows[rowIdx + j][col] = cellVal.trim();
        });
      });
    state.res = {};
    onRefresh();
  };

  return (
    <>
      <div className="card">
        <h2>Who are the certificates for?</h2>
        <p>Use any one method. All of them feed the same table below.</p>
        <div className="tabs">
          {[
            ["paste", "Paste names"],
            ["upload", "Upload Excel or CSV"],
            ["table", "Type in table"],
          ].map(([k, l]) => (
            <button
              key={k}
              className={`btn${state.tab === k ? " on" : ""}`}
              onClick={() => {
                state.tab = k;
                onRefresh();
              }}
            >
              {l}
            </button>
          ))}
        </div>

        {state.tab === "paste" ? (
          <>
            <textarea
              id="paste"
              placeholder={"One name per line\nRahul Sharma\nPriya Das"}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
            />
            <div className="row" style={{ marginTop: 10 }}>
              <button className="btn p" onClick={handleAddNames}>
                Add names to table
              </button>
            </div>
          </>
        ) : null}

        {state.tab === "upload" ? (
          <>
            <input
              type="file"
              id="fileIn"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileUpload}
            />
            {I ? (
              <>
                <div className="grid g3" style={{ marginTop: 8 }}>
                  <div>
                    <label>Name column</label>
                    <select
                      value={I.nm}
                      onChange={(e) => {
                        I.nm = e.target.value;
                        onRefresh();
                      }}
                    >
                      {I.hd.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label>Certificate ID column</label>
                    <select
                      value={I.id}
                      onChange={(e) => {
                        I.id = e.target.value;
                        onRefresh();
                      }}
                    >
                      <option value="">None</option>
                      {I.hd.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label>Role column</label>
                    <select
                      value={I.ro}
                      onChange={(e) => {
                        I.ro = e.target.value;
                        onRefresh();
                      }}
                    >
                      <option value="">None</option>
                      {I.hd.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p style={{ marginTop: 10 }}>
                  {I.d.length} records found. Other columns are kept and can be
                  used as {"{{Column name}}"}.
                </p>
                <button className="btn p" onClick={handleImport}>
                  Import {I.d.length} records
                </button>
              </>
            ) : (
              <p style={{ marginTop: 8 }}>
                Headers are detected automatically. You can change the mapping
                before importing.
              </p>
            )}
          </>
        ) : null}

        {state.tab === "table" ? (
          <>
            <div className="row">
              <button className="btn" onClick={handleAddRow}>
                Add row
              </button>
              <input
                id="newCol"
                placeholder="New column name"
                aria-label="New column name"
                value={newColName}
                onChange={(e) => setNewColName(e.target.value)}
              />
              <button className="btn" onClick={handleAddCol}>
                Add column
              </button>
            </div>
            <p style={{ marginTop: 8 }}>
              You can paste copied cells from Excel straight into the table.
            </p>
          </>
        ) : null}
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2>{state.rows.length} participants</h2>
          <div className="row">
            {miss ? <span className="er">{miss} missing names</span> : null}
            {dn.size ? (
              <span className="wn">{dn.size} duplicate names</span>
            ) : null}
            {state.rows.length ? (
              <button
                className="btn d"
                onClick={() => {
                  state.rows = [];
                  state.res = {};
                  onRefresh();
                }}
              >
                Remove all
              </button>
            ) : null}
          </div>
        </div>

        {!state.rows.length ? (
          <div className="empty">
            No participants yet. Paste names, upload a file, or add a row.
          </div>
        ) : (
          <>
            <div className="tw">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    {state.cols.map((c) => (
                      <th key={c}>{c}</th>
                    ))}
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {state.rows.slice(0, 1000).map((r, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      {state.cols.map((c, j) => {
                        const v = String(r[c] || "").trim();
                        const k =
                          c === "name" && !v
                            ? "bad"
                            : c === "name" && dn.has(v.toLowerCase())
                            ? "dup"
                            : c === "id" && v && di.has(v.toLowerCase())
                            ? "bad"
                            : "";
                        return (
                          <td key={c}>
                            <input
                              className={k}
                              value={r[c] || ""}
                              aria-label={`${c} row ${i + 1}`}
                              onChange={(e) => {
                                state.rows[i][c] = e.target.value;
                                state.res = {};
                                onRefresh();
                              }}
                              onPaste={(e) => handleCellPaste(e, i, j)}
                            />
                          </td>
                        );
                      })}
                      <td>
                        <button
                          className="x"
                          aria-label={`Delete row ${i + 1}`}
                          onClick={() => {
                            state.rows.splice(i, 1);
                            state.res = {};
                            onRefresh();
                          }}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {state.rows.length > 1000 ? (
              <p>Showing the first 1000 rows. All rows are still used.</p>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
