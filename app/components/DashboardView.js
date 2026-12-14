"use client";

import { useEffect, useRef } from "react";

export default function DashboardView({
  demoName,
  onDemoNameChange,
  onStartCreate,
}) {
  const stageRef = useRef(null);
  const rafRef = useRef(0);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const cx = e.clientX;
    const cy = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = (cx - r.left) / r.width;
      const py = (cy - r.top) / r.height;
      el.classList.add("is-active");
      el.style.setProperty("--rx", `${((0.5 - py) * 18).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((px - 0.5) * 22).toFixed(2)}deg`);
      el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const el = stageRef.current;
    if (!el) return;
    el.classList.remove("is-active");
    el.style.removeProperty("--rx");
    el.style.removeProperty("--ry");
    el.style.removeProperty("--gx");
    el.style.removeProperty("--gy");
  };

  return (
    <div className="hero-grid">
      <div className="hero-copy">
        <span className="pill" style={{ marginBottom: 14 }}>
          ● Free · Zero Database · 100% In-Browser
        </span>
        <h1>
          Design Once.
          <br />
          Certify <span style={{ color: "var(--pr)" }}>Everyone</span> in
          Seconds.
        </h1>
        <p className="hero-lead">
          Turn any spreadsheet into print-ready PDF certificates right inside
          your browser—no logins, no servers, and your lists never leave your
          device.
        </p>
        <div className="row hero-cta">
          <button className="btn p" onClick={() => onStartCreate("paste")}>
            Create certificates
          </button>
          <button className="btn" onClick={() => onStartCreate("upload")}>
            Upload Excel or CSV
          </button>
        </div>
        <div className="hero-meta" aria-label="Key capabilities">
          <span>✓ 500–1,500+ Certificates per Batch</span>
          <span>✓ Excel, CSV &amp; Paste</span>
          <span>✓ PDF / PNG Templates</span>
          <span>✓ Bulk ZIP Export</span>
        </div>
      </div>

      <div className="hero-visual">
        <div
          ref={stageRef}
          className="demo-3d-stage"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <div className="demo-3d-orb orb-a" aria-hidden="true" />
          <div className="demo-3d-orb orb-b" aria-hidden="true" />
          <div className="demo-3d-card">
            <div className="demo-3d-frame" aria-hidden="true" />
            <div className="demo-3d-sheen" aria-hidden="true" />
            <div className="demo demo-3d-face">
              <span className="demo-3d-kicker">Certificate of participation</span>
              <b id="dn" className="demo-3d-name">
                {demoName || "Your Name"}
              </b>
              <span className="demo-3d-sub">presented at your event</span>
              <div className="demo-3d-seal" aria-hidden="true">
                <svg viewBox="0 0 48 48" width="44" height="44">
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    fill="url(#sealGrad)"
                    stroke="#fff4"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M17 24.5l4.5 4.5 9.5-10"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <defs>
                    <linearGradient id="sealGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#ff4d52" />
                      <stop offset="100%" stopColor="#b91218" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div className="demo-3d-chip" aria-hidden="true">
                VERIFIED · PDF
              </div>
            </div>
          </div>
        </div>
        <label htmlFor="dm">Try a name</label>
        <input
          id="dm"
          placeholder="Type a name"
          aria-label="Try a name"
          style={{ width: "100%" }}
          value={demoName}
          onChange={(e) => onDemoNameChange(e.target.value)}
        />
      </div>
    </div>
  );
}
