"use client";

import { useEffect, useRef } from "react";
import { TR } from "../lib/constants";
import { fam, fill, fitStageText } from "../lib/helpers";

export default function Stage({ state, editable, index, onRefresh }) {
  const stageRef = useRef(null);
  const dragRef = useRef(null);
  const t = state.tpl;

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !t) return;
    fitStageText(el, t.w);
  });

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !t || typeof ResizeObserver === "undefined") return;
    let rafId = 0;
    const ro = new ResizeObserver(() => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => fitStageText(el, t.w));
    });
    ro.observe(el);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [t]);

  useEffect(() => {
    if (!editable) return;

    const onMove = (e) => {
      const d = dragRef.current;
      const gEl = stageRef.current;
      if (!d || !gEl) return;
      const g = gEl.getBoundingClientRect();
      if (!g.width || !g.height) return;
      const x = Math.min(1, Math.max(0, (e.clientX - g.left) / g.width));
      let y = (e.clientY - g.top) / g.height;
      const o = d.kind === "f" ? state.fields[d.idx] : state.sigs[d.idx];
      if (!o) return;
      if (d.kind === "s") {
        y -= d.el.offsetHeight / 2 / g.height;
      }
      y = Math.min(1, Math.max(0, y));
      o.x = x;
      o.y = y;
      d.moved = true;
      d.el.style.left = `${x * 100}%`;
      d.el.style.top = `${y * 100}%`;
    };

    const onUp = () => {
      const d = dragRef.current;
      if (!d) return;
      dragRef.current = null;
      if (d.ch || d.moved) onRefresh();
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [editable, state, onRefresh]);

  if (!t) {
    return (
      <div className="empty">
        Upload a template in Create certificates to preview here.
      </div>
    );
  }

  const r = state.rows[index] || { name: "Sample Name", role: "Participant" };

  const handlePointerDown = (e, kind, idx) => {
    if (!editable) return;
    const key = `${kind}${idx}`;
    const el = e.currentTarget;
    dragRef.current = {
      el,
      kind,
      idx,
      key,
      ch: state.sel !== key,
      moved: false,
    };
    state.sel = key;
    if (el.setPointerCapture) {
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
    }
    e.preventDefault();
  };

  return (
    <div
      ref={stageRef}
      id={editable ? "stg" : undefined}
      className={`stage${editable ? " ed" : ""}`}
      style={{ aspectRatio: `${t.w}/${t.h}` }}
    >
      {t.bg ? <img src={t.bg} alt="" /> : null}
      {state.fields.map((f, k) => (
        <div
          key={`f${k}`}
          className={`fe${editable && state.sel === `f${k}` ? " on" : ""}`}
          data-d={`f${k}`}
          data-sz={f.size}
          onPointerDown={
            editable ? (e) => handlePointerDown(e, "f", k) : undefined
          }
          style={{
            left: `${f.x * 100}%`,
            top: `${f.y * 100}%`,
            color: f.color,
            fontFamily: `'${fam(f)}',sans-serif`,
            fontWeight: f.b ? 700 : 400,
            fontSize: `${(f.size / t.w) * 100}cqw`,
            transform: `translate(${TR[f.al || "c"]},-50%)`,
          }}
        >
          {fill(state, f.text, r, index)}
        </div>
      ))}
      {state.sigs.map((s, k) => (
        <div
          key={`s${k}`}
          className={`se${editable && state.sel === `s${k}` ? " on" : ""}`}
          data-d={`s${k}`}
          onPointerDown={
            editable ? (e) => handlePointerDown(e, "s", k) : undefined
          }
          style={{
            left: `${s.x * 100}%`,
            top: `${s.y * 100}%`,
            width: `${s.w * 100}%`,
            transform: "translate(-50%,0)",
          }}
        >
          <img src={s.url} alt="" />
          <b style={{ fontSize: `${(12 / t.w) * 100}cqw` }}>{s.name}</b>
          <i style={{ fontSize: `${(10 / t.w) * 100}cqw` }}>{s.title}</i>
        </div>
      ))}
    </div>
  );
}
