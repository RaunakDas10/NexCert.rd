"use client";

import { useRef } from "react";
import { LAYOUTS_STORAGE_KEY } from "../lib/constants";
import { downloadBlob } from "../lib/helpers";

export default function PrivacyView({
  state,
  onRefresh,
  showToast,
  onResetAll,
}) {
  const importInputRef = useRef(null);

  const handleExportLayout = () => {
    const payload = {
      fields: state.fields,
      ev: state.ev,
      sigs: state.sigs.map(({ bytes, ...s }) => s),
    };
    downloadBlob(
      "nexcert-layout.json",
      new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      })
    );
  };

  const handleImportLayout = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed.fields)) {
        throw new Error("invalid");
      }
      state.fields = parsed.fields;
      if (parsed.ev) state.ev = parsed.ev;
      if (Array.isArray(parsed.sigs)) state.sigs = parsed.sigs;
      state.res = {};
      state.view = "create";
      state.step = 3;
      showToast("Layout loaded. Upload your template artwork next.");
      onRefresh();
    } catch {
      showToast("Could not read this layout JSON file.");
    } finally {
      e.target.value = "";
    }
  };

  const handleClear = () => {
    if (!state.cf) {
      state.cf = true;
      onRefresh();
      return;
    }
    try {
      localStorage.removeItem(LAYOUTS_STORAGE_KEY);
    } catch {}
    onResetAll();
  };

  return (
    <>
      <div className="card">
        <span className="pill" style={{ marginBottom: 10 }}>
          ● Zero Database · No Login · Open to Anyone
        </span>
        <h2>Privacy &amp; Zero-Storage Policy</h2>
        <p>
          NexCert.rd is completely open to everyone. There is no sign-up, no
          login, no backend server, and no database anywhere.
        </p>
        <div className="grid g3" style={{ marginTop: 14 }}>
          <div className="card" style={{ marginBottom: 0 }}>
            <h3 style={{ marginTop: 0 }}>No Database</h3>
            <p style={{ marginBottom: 0 }}>
              Nothing is ever saved to any database, cloud bucket, or external
              server.
            </p>
          </div>
          <div className="card" style={{ marginBottom: 0 }}>
            <h3 style={{ marginTop: 0 }}>No Login Required</h3>
            <p style={{ marginBottom: 0 }}>
              Open to anyone with zero accounts, tracking cookies, or personal
              data collection.
            </p>
          </div>
          <div className="card" style={{ marginBottom: 0 }}>
            <h3 style={{ marginTop: 0 }}>Tab Memory Only</h3>
            <p style={{ marginBottom: 0 }}>
              Lists, templates, signatures, and PDFs stay in this tab&apos;s RAM
              and vanish when you close or refresh.
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Portable Layout File</h2>
        <p>
          Since nothing is saved in a database or browser storage, you can
          optionally export your field positions as a JSON file on your own
          device and load it later. Template artwork and participant data are
          never included.
        </p>
        <div className="row">
          <button className="btn p" onClick={handleExportLayout}>
            Export layout (.json)
          </button>
          <button
            className="btn"
            onClick={() => importInputRef.current?.click()}
          >
            Load layout (.json)
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            style={{ display: "none" }}
            onChange={handleImportLayout}
          />
        </div>
      </div>

      <div className="card">
        <h2>Clear Session Data</h2>
        <p>
          All participant lists, templates, signatures, and generated PDFs exist
          only in this tab&apos;s memory. Resetting clears everything
          immediately.
        </p>
        <button className="btn d" onClick={handleClear}>
          {state.cf
            ? "Click again to confirm: clear all data"
            : "Clear all data"}
        </button>
      </div>
    </>
  );
}
