"use client";

import { dups, gid } from "../lib/helpers";

export default function StepCertificateIds({ state, onRefresh }) {
  const m = state.idMode;
  const c = state.idc;
  const dupIds = dups(state, "id").size;

  return (
    <div className="card">
      <h2>Certificate IDs</h2>
      <p>IDs are optional. Pick how they should work.</p>
      <div className="tabs">
        {[
          ["none", "No IDs"],
          ["existing", "Use IDs from my file"],
          ["auto", "Generate IDs"],
          ["custom", "Make my own"],
        ].map(([k, l]) => (
          <button
            key={k}
            className={`btn${m === k ? " on" : ""}`}
            onClick={() => {
              state.idMode = k;
              onRefresh();
            }}
          >
            {l}
          </button>
        ))}
      </div>

      {m === "none" ? (
        <p>
          Certificates are made without IDs, and files are named
          ParticipantName_Certificate.pdf.
        </p>
      ) : null}

      {m === "existing" ? (
        <>
          <p>
            {state.rows.filter((r) => String(r.id || "").trim()).length} of{" "}
            {state.rows.length} rows have an ID. Your values are used exactly
            as supplied. Edit them in step 1.
          </p>
          {dupIds ? (
            <p className="er">
              {dupIds} duplicate IDs found. Fix them in step 1.
            </p>
          ) : null}
        </>
      ) : null}

      {m === "auto" ? (
        <div className="row">
          {[
            ["prefix", "Prefix"],
            ["code", "Event code"],
            ["start", "Start number"],
            ["digits", "Digits"],
            ["sep", "Separator"],
          ].map(([k, l]) => (
            <div key={k}>
              <label>{l}</label>
              <input
                style={{ width: 130 }}
                value={c[k]}
                onChange={(e) => {
                  c[k] = e.target.value;
                  onRefresh();
                }}
              />
            </div>
          ))}
        </div>
      ) : null}

      {m === "custom" ? (
        <>
          <label>Your ID pattern</label>
          <input
            style={{ width: "min(420px,100%)" }}
            value={c.pat}
            onChange={(e) => {
              c.pat = e.target.value;
              onRefresh();
            }}
          />
          <div className="row">
            <div>
              <label>Start number</label>
              <input
                style={{ width: 110 }}
                value={c.start}
                onChange={(e) => {
                  c.start = e.target.value;
                  onRefresh();
                }}
              />
            </div>
            <div>
              <label>Event code</label>
              <input
                style={{ width: 130 }}
                value={c.code}
                onChange={(e) => {
                  c.code = e.target.value;
                  onRefresh();
                }}
              />
            </div>
          </div>
          <p style={{ marginTop: 8 }}>
            Tokens: {"{NNN}"} number (more N means more digits), {"{YYYY}"}{" "}
            year, {"{YY}"} short year, {"{INIT}"} initials, {"{EVENT}"} event
            code. Example: GDG-{"{YY}"}-{"{NNN}"} gives GDG-26-001. To type
            every ID by hand, choose &quot;Use IDs from my file&quot; and edit
            the ID column in step 1.
          </p>
        </>
      ) : null}

      {m !== "none" ? (
        <>
          <h3>Preview</h3>
          <div id="idprev">
            {state.rows.length
              ? state.rows.slice(0, 3).map((r, i) => (
                  <div key={i}>
                    <code>{gid(state, i) || "(empty)"}</code> → {r.name}
                  </div>
                ))
              : "Add participants to preview IDs."}
          </div>
          <p>
            IDs are unique within this batch only. NexCert.rd has no shared
            registry.
          </p>
        </>
      ) : null}
    </div>
  );
}
