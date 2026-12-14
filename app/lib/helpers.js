import { LEG } from "./constants";

export const fam = (f) => LEG[f?.fam] || f?.fam || "Montserrat";

export const san = (s) =>
  String(s || "")
    .replace(/[^\p{L}\p{N}_\- ]+/gu, "")
    .trim()
    .replace(/\s+/g, "_")
    .slice(0, 80) || "untitled";

export const cid = (state, i) => {
  const n = +state.idc.start + i;
  const r = state.rows[i] || {};
  const y = new Date().getFullYear();
  return String(state.idc.pat || "")
    .replace(/\{(N+)\}/g, (_, a) => String(n).padStart(a.length, "0"))
    .replace(/\{YYYY\}/g, String(y))
    .replace(/\{YY\}/g, String(y).slice(2))
    .replace(/\{EVENT\}/g, state.idc.code)
    .replace(
      /\{INIT\}/g,
      String(r.name || "")
        .split(/\s+/)
        .map((w) => w[0] || "")
        .join("")
        .toUpperCase()
    );
};

export const gid = (state, i) => {
  if (state.idMode === "none") return "";
  if (state.idMode === "custom") return cid(state, i);
  if (state.idMode === "existing") return String(state.rows[i]?.id || "").trim();
  const c = state.idc;
  return [
    c.prefix,
    c.code,
    String(+c.start + i).padStart(Math.max(1, +c.digits || 1), "0"),
  ]
    .filter(Boolean)
    .join(c.sep);
};

export const val = (state, k, r, i) => {
  if (k === "participant_name") return r.name ?? "";
  if (k === "certificate_id") return gid(state, i);
  if (k in state.ev) return state.ev[k];
  return r[k] ?? "";
};

export const fill = (state, t, r, i) =>
  String(t).replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, k) =>
    val(state, k.trim(), r, i)
  );

export const dups = (state, k) => {
  const m = {};
  const d = new Set();
  state.rows.forEach((r, i) => {
    const v = String(
      k === "id" && (state.idMode === "auto" || state.idMode === "custom")
        ? gid(state, i)
        : r[k] || ""
    )
      .trim()
      .toLowerCase();
    if (v) m[v] = (m[v] || 0) + 1;
  });
  for (const v in m) {
    if (m[v] > 1) d.add(v);
  }
  return d;
};

export const fname = (state, i) => {
  const r = state.rows[i];
  const id = gid(state, i);
  return id
    ? `${san(id)}_${san(r?.name)}.pdf`
    : `${san(r?.name)}_Certificate.pdf`;
};

export const b64ToBytes = (u) =>
  Uint8Array.from(atob(u.split(",")[1]), (c) => c.charCodeAt(0));

export const readAsDataURL = (f) =>
  new Promise((ok, no) => {
    const x = new FileReader();
    x.onload = () => ok(x.result);
    x.onerror = no;
    x.readAsDataURL(f);
  });

export const downloadBlob = (name, blob) => {
  const a = document.createElement("a");
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const statusOf = (state, i) => {
  const r = state.res[i];
  if (!r) return "Pending";
  if (r.s === "fail") return "Failed";
  if (r.s === "rev") return "Revoked";
  if (r.v > 1) return "Reissued";
  return "Generated";
};

export const doneCount = (state) =>
  Object.values(state.res).filter((r) => r.s === "ok").length;

export const fitStageText = (stageEl, tplWidth) => {
  if (!stageEl || !tplWidth) return;
  const maxW = stageEl.clientWidth * 0.9;
  if (!maxW) return;
  const els = Array.from(stageEl.querySelectorAll(".fe"));
  if (!els.length) return;

  for (const el of els) {
    const sz = parseFloat(el.dataset.sz || "20");
    el.style.fontSize = `${(sz / tplWidth) * 100}cqw`;
  }

  const adjustments = [];
  for (const el of els) {
    const ow = el.offsetWidth;
    if (ow > maxW) {
      const current = parseFloat(getComputedStyle(el).fontSize);
      if (current > 0) {
        adjustments.push([el, `${(current * maxW) / ow}px`]);
      }
    }
  }

  for (const [el, size] of adjustments) {
    el.style.fontSize = size;
  }
};
