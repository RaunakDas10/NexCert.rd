"use client";

import { COLORS, FONTS, TOKENS, makeDefaultFields } from "../lib/constants";
import { b64ToBytes, fam, readAsDataURL } from "../lib/helpers";
import { loadTemplateFile } from "../lib/pdfEngine";
import Stage from "./Stage";

export default function StepDesign({ state, onRefresh, showToast, addLog }) {
  if (!state.sel && state.fields.length) {
    state.sel = "f0";
  }

  const T = state.tpl;
  const sel = state.sel;
  const f = sel && sel[0] === "f" ? state.fields[+sel.slice(1)] : null;
  const sg = sel && sel[0] === "s" ? state.sigs[+sel.slice(1)] : null;
  const E = state.ev;

  const ensureDefaults = () => {
    if (!state.fields.length) {
      state.fields = makeDefaultFields();
    }
  };

  const handleTemplateUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const tpl = await loadTemplateFile(file, showToast);
    if (!tpl) return;
    state.tpl = tpl;
    ensureDefaults();
    state.res = {};
    addLog("Template loaded");
    onRefresh();
  };

  const handleSigUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5e6) {
      showToast("Signature is over 5 MB.");
      return;
    }
    if (!/image\/(png|jpe?g)/.test(file.type)) {
      showToast("Use a PNG or JPG signature.");
      return;
    }
    const u = await readAsDataURL(file);
    state.sigs.push({
      url: u,
      bytes: b64ToBytes(u),
      mime: file.type.includes("png") ? "png" : "jpg",
      name: "",
      title: "",
      x: 0.7,
      y: 0.78,
      w: 0.16,
    });
    state.sel = `s${state.sigs.length - 1}`;
    onRefresh();
  };

  const handleAddField = (token) => {
    ensureDefaults();
    state.fields.push({
      text: `{{${token}}}`,
      x: 0.5,
      y: 0.5,
      size: 18,
      color: "#1b2230",
      fam: "Montserrat",
      al: "c",
      b: 0,
    });
    state.sel = `f${state.fields.length - 1}`;
    onRefresh();
  };

  const chipTokens = TOKENS.concat(
    state.cols.filter((c) => !["name", "id", "role"].includes(c))
  );

  return (
    <div className="grid g2">
      <div>
        {f ? (
          <div className="card">
            <h3 style={{ margin: "0 0 4px" }}>Edit text field</h3>
            <label>Text</label>
            <input
              style={{ width: "100%" }}
              value={f.text}
              onChange={(e) => {
                f.text = e.target.value;
                onRefresh();
              }}
            />
            <div className="row">
              <div>
                <label>Font</label>
                <select
                  style={{ minWidth: 160, maxWidth: "100%" }}
                  value={fam(f)}
                  onChange={(e) => {
                    f.fam = e.target.value;
                    onRefresh();
                  }}
                >
                  {Object.entries(FONTS).map(([g, list]) => (
                    <optgroup key={g} label={g}>
                      {list.map((n) => (
                        <option
                          key={n}
                          value={n}
                          style={{ fontFamily: `'${n}'` }}
                        >
                          {n}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              <div>
                <label>Size</label>
                <div className="row">
                  <input
                    type="range"
                    min="8"
                    max="160"
                    value={f.size}
                    aria-label="Size slider"
                    onChange={(e) => {
                      f.size = Math.max(6, +e.target.value || 12);
                      onRefresh();
                    }}
                  />
                  <input
                    type="number"
                    min="6"
                    max="400"
                    style={{ width: 72 }}
                    aria-label="Size"
                    value={f.size}
                    onChange={(e) => {
                      f.size = Math.max(6, +e.target.value || 12);
                      onRefresh();
                    }}
                  />
                </div>
              </div>
              <div>
                <label>Align</label>
                <select
                  value={f.al}
                  onChange={(e) => {
                    f.al = e.target.value;
                    onRefresh();
                  }}
                >
                  {[
                    ["c", "Center"],
                    ["l", "Left"],
                    ["r", "Right"],
                  ].map(([k, l]) => (
                    <option key={k} value={k}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <label style={{ marginTop: 22 }}>
                <input
                  type="checkbox"
                  checked={!!f.b}
                  onChange={(e) => {
                    f.b = e.target.checked ? 1 : 0;
                    onRefresh();
                  }}
                />{" "}
                Bold
              </label>
            </div>
            <label>Color</label>
            <div className="row" style={{ gap: 6 }}>
              {COLORS.map((c) => (
                <button
                  key={c}
                  className="sw"
                  style={{ background: c }}
                  aria-label={`Color ${c}`}
                  onClick={() => {
                    f.color = c;
                    onRefresh();
                  }}
                />
              ))}
              <input
                type="color"
                value={f.color}
                aria-label="Custom color"
                onChange={(e) => {
                  f.color = e.target.value;
                  onRefresh();
                }}
              />
            </div>
            <button
              className="btn d"
              style={{ marginTop: 10 }}
              onClick={() => {
                state.fields.splice(+sel.slice(1), 1);
                state.sel = null;
                onRefresh();
              }}
            >
              Remove field
            </button>
          </div>
        ) : null}

        <div className="card" id="sw">
          <Stage
            state={state}
            editable={true}
            index={state.pv}
            onRefresh={onRefresh}
          />
        </div>
        <p>
          Drag text and signatures on the preview to position them. Names that
          are too long shrink to fit automatically.
        </p>
      </div>

      <div>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>1. Template</h3>
          <input
            type="file"
            id="tplIn"
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={handleTemplateUpload}
          />
          {T ? (
            <p style={{ marginTop: 8 }} className="ok">
              Loaded {T.type === "pdf" ? "PDF (first page used)" : "image"}.
            </p>
          ) : null}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>2. Event details</h3>
          {[
            ["event_name", "Event name"],
            ["event_date", "Event date (as printed)"],
            ["issue_date", "Issue date"],
            ["organization", "Organization"],
          ].map(([k, l]) => (
            <div key={k}>
              <label>{l}</label>
              <input
                style={{ width: "100%" }}
                type={k === "issue_date" ? "date" : "text"}
                value={E[k]}
                onChange={(e) => {
                  E[k] = e.target.value;
                  onRefresh();
                }}
              />
            </div>
          ))}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>3. Text fields</h3>
          <p>
            Pick a field here or on the preview. Its font, size and color
            controls appear above the preview.
          </p>
          <div className="chips">
            {chipTokens.map((t) => (
              <button
                key={t}
                className="btn"
                onClick={() => handleAddField(t)}
              >
                {`{{${t}}}`}
              </button>
            ))}
          </div>
          {state.fields.map((x, k) => (
            <button
              key={k}
              className="btn"
              style={{
                margin: "0 6px 6px 0",
                borderColor: sel === `f${k}` ? "var(--pr)" : undefined,
              }}
              onClick={() => {
                state.sel = `f${k}`;
                onRefresh();
              }}
            >
              {x.text.slice(0, 22)}
            </button>
          ))}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>4. Signatures</h3>
          <p>
            Signature images are visual only, not cryptographic signatures. Use
            only signatures you are authorized to use.
          </p>
          <input
            type="file"
            id="sigIn"
            accept=".png,.jpg,.jpeg"
            onChange={handleSigUpload}
          />
          <div>
            {state.sigs.map((x, k) => (
              <button
                key={k}
                className="btn"
                style={{
                  margin: "8px 6px 0 0",
                  borderColor: sel === `s${k}` ? "var(--pr)" : undefined,
                }}
                onClick={() => {
                  state.sel = `s${k}`;
                  onRefresh();
                }}
              >
                {x.name || `Signature ${k + 1}`}
              </button>
            ))}
          </div>
          {sg ? (
            <>
              <label>Signatory name</label>
              <input
                style={{ width: "100%" }}
                value={sg.name}
                onChange={(e) => {
                  sg.name = e.target.value;
                  onRefresh();
                }}
              />
              <label>Designation</label>
              <input
                style={{ width: "100%" }}
                value={sg.title}
                onChange={(e) => {
                  sg.title = e.target.value;
                  onRefresh();
                }}
              />
              <label>Width (% of page)</label>
              <input
                type="number"
                min="5"
                max="60"
                value={Math.round(sg.w * 100)}
                onChange={(e) => {
                  sg.w = Math.max(0.05, +e.target.value / 100 || 0.2);
                  onRefresh();
                }}
              />
              <div>
                <button
                  className="btn d"
                  style={{ marginTop: 8 }}
                  onClick={() => {
                    state.sigs.splice(+sel.slice(1), 1);
                    state.sel = null;
                    onRefresh();
                  }}
                >
                  Remove signature
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
