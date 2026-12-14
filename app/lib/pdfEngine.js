import { FONTS, ONE, SYS } from "./constants";
import {
  b64ToBytes,
  downloadBlob,
  fam,
  fill,
  fname,
  gid,
  readAsDataURL,
  statusOf,
} from "./helpers";

export function ensureFontsLink() {
  if (typeof document === "undefined") return;
  if (document.getElementById("nexcert-fonts")) return;
  const l = document.createElement("link");
  l.id = "nexcert-fonts";
  l.rel = "stylesheet";
  l.href =
    "https://fonts.googleapis.com/css2?" +
    Object.values(FONTS)
      .flat()
      .filter((n) => !SYS.includes(n))
      .sort()
      .map(
        (n) =>
          "family=" +
          n.replace(/ /g, "+") +
          (ONE.includes(n) ? "" : ":wght@400;700")
      )
      .join("&") +
    "&display=swap";
  document.head.appendChild(l);
}

export async function loadFonts(fields) {
  const unique = new Set(fields.map(fam));
  await Promise.all(
    [...unique].flatMap((n) =>
      [400, 700].map((w) =>
        document.fonts.load(`${w} 40px "${n}"`, "Aa").catch(() => 0)
      )
    )
  );
}

export async function loadTemplateFile(file, showToast) {
  if (file.size > 25e6) {
    showToast("Template is over 25 MB.");
    return null;
  }
  try {
    const b = new Uint8Array(await file.arrayBuffer());
    if (/pdf/i.test(file.type) || /\.pdf$/i.test(file.name)) {
      const { PDFDocument } = await import("pdf-lib");
      const pg = (await PDFDocument.load(b)).getPage(0);
      const { width: w, height: h } = pg.getSize();
      let bg = null;
      try {
        const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf");
        pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";
        const pdfDoc = await pdfjsLib.getDocument({ data: b.slice() }).promise;
        const p = await pdfDoc.getPage(1);
        const vp = p.getViewport({ scale: 1600 / w });
        const c = document.createElement("canvas");
        c.width = vp.width;
        c.height = vp.height;
        await p.render({ canvasContext: c.getContext("2d"), viewport: vp })
          .promise;
        bg = c.toDataURL("image/jpeg", 0.85);
      } catch {
        showToast("PDF preview unavailable. Positions still apply to your PDF.");
      }
      return { type: "pdf", bytes: b, w, h, bg };
    }

    if (/image\/(png|jpe?g)/.test(file.type)) {
      const url = await readAsDataURL(file);
      const im = await new Promise((ok, no) => {
        const img = new Image();
        img.onload = () => ok(img);
        img.onerror = no;
        img.src = url;
      });
      return {
        type: "img",
        mime: file.type.includes("png") ? "png" : "jpg",
        bytes: b,
        w: im.naturalWidth * 0.75,
        h: im.naturalHeight * 0.75,
        bg: url,
      };
    }

    showToast("Use a PDF, PNG or JPG template.");
    return null;
  } catch {
    showToast("Could not read this template file.");
    return null;
  }
}

export async function readSpreadsheetFile(file, showToast) {
  if (file.size > 15e6) {
    showToast("File is over 15 MB.");
    return null;
  }
  try {
    const XLSX = await import("xlsx");
    const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
    const d = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {
      defval: "",
      raw: false,
    });
    if (!d.length) throw new Error("empty");
    const hd = Object.keys(d[0]);
    const fd = (re) => hd.find((h) => re.test(h)) || "";
    return {
      d,
      hd,
      nm: fd(/name/i) || hd[0],
      id: fd(/cert|^\s*id\s*$/i),
      ro: fd(/role|designation|position/i),
    };
  } catch {
    showToast(
      "Could not read this file. Use .xlsx, .xls or .csv with a header row."
    );
    return null;
  }
}

export async function generateOneCertificate(state, i) {
  const r = state.rows[i];
  const t = state.tpl;
  if (!String(r?.name || "").trim()) {
    throw new Error("Missing participant name");
  }
  const { PDFDocument } = await import("pdf-lib");
  let doc;
  let pg;
  if (t.type === "pdf") {
    doc = await PDFDocument.load(t.bytes);
    pg = doc.getPage(0);
  } else {
    doc = await PDFDocument.create();
    pg = doc.addPage([t.w, t.h]);
    const im = await (t.mime === "png"
      ? doc.embedPng(t.bytes)
      : doc.embedJpg(t.bytes));
    pg.drawImage(im, { x: 0, y: 0, width: t.w, height: t.h });
  }

  const W = t.w;
  const H = t.h;
  const k = Math.min(2, Math.max(1, 3600 / W));
  const c = document.createElement("canvas");
  c.width = Math.round(W * k);
  c.height = Math.round(H * k);
  const x = c.getContext("2d");
  x.textBaseline = "middle";
  let any = 0;

  const put = (txt, fm, sz, col, al, px, py) => {
    x.font = fm(sz * k);
    const w = x.measureText(txt).width;
    if (w > c.width * 0.9) {
      sz = (sz * c.width * 0.9) / w;
      x.font = fm(sz * k);
    }
    x.fillStyle = col;
    x.textAlign = al === "l" ? "left" : al === "r" ? "right" : "center";
    x.fillText(txt, px * c.width, py * c.height);
    any = 1;
  };

  for (const f of state.fields) {
    const txt = fill(state, f.text, r, i).trim();
    if (txt) {
      put(
        txt,
        (z) => `${f.b ? 700 : 400} ${z}px '${fam(f)}',sans-serif`,
        f.size,
        f.color,
        f.al,
        f.x,
        f.y
      );
    }
  }

  for (const s of state.sigs) {
    const by = s.bytes || b64ToBytes(s.url);
    const im = await (s.mime === "png" ? doc.embedPng(by) : doc.embedJpg(by));
    const sw = s.w * W;
    const sh = (sw * im.height) / im.width;
    pg.drawImage(im, {
      x: s.x * W - sw / 2,
      y: H - s.y * H - sh,
      width: sw,
      height: sh,
    });
    if (s.name) {
      put(
        s.name,
        (z) => `700 ${z}px Arial,sans-serif`,
        12,
        "#1a1a1a",
        "c",
        s.x,
        (s.y * H + sh + 9) / H
      );
    }
    if (s.title) {
      put(
        s.title,
        (z) => `400 ${z}px Arial,sans-serif`,
        10,
        "#333333",
        "c",
        s.x,
        (s.y * H + sh + 23) / H
      );
    }
  }

  if (any) {
    const pngBytes = await new Promise((ok) =>
      c.toBlob(
        async (b) => ok(new Uint8Array(await b.arrayBuffer())),
        "image/png"
      )
    );
    const png = await doc.embedPng(pngBytes);
    pg.drawImage(png, { x: 0, y: 0, width: W, height: H });
  }

  return await doc.save();
}

export async function exportCertificatesZip(state, indices, showToast) {
  const ok = indices.filter((i) => state.res[i] && state.res[i].s === "ok");
  if (!ok.length) {
    showToast("No generated certificates to download.");
    return;
  }
  try {
    const JSZip = (await import("jszip")).default;
    const z = new JSZip();
    const used = {};
    ok.forEach((i) => {
      let f = fname(state, i);
      if (used[f]) f = f.replace(/\.pdf$/, `_${i + 1}.pdf`);
      used[f] = 1;
      z.file(f, state.res[i].bytes);
    });
    downloadBlob(
      "NexCert-rd-certificates.zip",
      await z.generateAsync({ type: "blob", compression: "STORE" })
    );
  } catch (e) {
    showToast(`ZIP failed: ${e.message}`);
  }
}

export async function exportRegisterFile(state, kind, showToast) {
  if (!state.rows.length) {
    showToast("Nothing to export yet.");
    return;
  }
  const XLSX = await import("xlsx");
  const data = state.rows.map((r, i) => ({
    "Certificate ID": gid(state, i),
    "Participant Name": r.name,
    Event: state.ev.event_name,
    Role: r.role || "",
    Status: statusOf(state, i),
    Version: state.res[i]?.v || "",
    "Issue Date": state.ev.issue_date,
    Error: state.res[i]?.err || "",
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  if (kind === "csv") {
    downloadBlob(
      "NexCert-rd-register.csv",
      new Blob([XLSX.utils.sheet_to_csv(ws)], { type: "text/csv" })
    );
    return;
  }
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Register");
  downloadBlob(
    "NexCert-rd-register.xlsx",
    new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })])
  );
}
