"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { NAV, STEPS, makeInitialState } from "../lib/constants";
import { ensureFontsLink } from "../lib/pdfEngine";
import DashboardView from "./DashboardView";
import PreviewModal from "./PreviewModal";
import RegistryView from "./RegistryView";
import PrivacyView from "./PrivacyView";
import StepCertificateIds from "./StepCertificateIds";
import StepDesign from "./StepDesign";
import StepGenerate from "./StepGenerate";
import StepParticipants from "./StepParticipants";
import StepPreview from "./StepPreview";

export default function NexCertApp() {
  const stateRef = useRef(null);
  if (stateRef.current === null) {
    stateRef.current = makeInitialState();
  }
  const state = stateRef.current;

  const [, bump] = useState(0);
  const [toastMsg, setToastMsg] = useState("");
  const toastTimerRef = useRef(null);

  const onRefresh = useCallback(() => {
    bump((x) => x + 1);
  }, []);

  const showToast = useCallback((m) => {
    setToastMsg(m);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg("");
    }, 4200);
  }, []);

  const addLog = useCallback((m) => {
    stateRef.current.log.unshift(`${new Date().toLocaleTimeString()} – ${m}`);
    stateRef.current.log = stateRef.current.log.slice(0, 8);
  }, []);

  useEffect(() => {
    ensureFontsLink();
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const goView = (v) => {
    state.view = v;
    state.cf = false;
    onRefresh();
    window.scrollTo(0, 0);
  };

  const startCreate = (tab) => {
    state.view = "create";
    state.step = 1;
    state.tab = tab;
    onRefresh();
    window.scrollTo(0, 0);
  };

  const goStep = (n) => {
    state.step = n;
    onRefresh();
    window.scrollTo(0, 0);
  };

  const nextStep = () => {
    if (state.step === 1 && !state.rows.length) {
      showToast("Add at least one participant first.");
      return;
    }
    if (state.step === 3 && !state.tpl) {
      showToast("Upload a template first.");
      return;
    }
    state.step++;
    onRefresh();
    window.scrollTo(0, 0);
  };

  const toggleTheme = () => {
    const r = document.documentElement;
    r.dataset.theme = r.dataset.theme === "dark" ? "light" : "dark";
  };

  const handleResetAll = () => {
    Object.assign(state, {
      rows: [],
      cols: ["name", "id", "role"],
      imp: null,
      idMode: "none",
      tpl: null,
      fields: [],
      sigs: [],
      sel: null,
      pv: 0,
      res: {},
      log: [],
      chk: new Set(),
      cf: false,
      prog: [0, 0],
      modalOpen: false,
      ev: {
        event_name: "",
        event_date: "",
        issue_date: new Date().toISOString().slice(0, 10),
        organization: "",
      },
    });
    showToast("All data cleared.");
    onRefresh();
  };

  const renderStep = () => {
    switch (state.step) {
      case 1:
        return (
          <StepParticipants
            state={state}
            onRefresh={onRefresh}
            showToast={showToast}
            addLog={addLog}
          />
        );
      case 2:
        return <StepCertificateIds state={state} onRefresh={onRefresh} />;
      case 3:
        return (
          <StepDesign
            state={state}
            onRefresh={onRefresh}
            showToast={showToast}
            addLog={addLog}
          />
        );
      case 4:
        return <StepPreview state={state} onRefresh={onRefresh} />;
      case 5:
        return (
          <StepGenerate
            state={state}
            onRefresh={onRefresh}
            showToast={showToast}
            addLog={addLog}
            onGoView={goView}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <header>
        <button
          className="logo"
          aria-label="NexCert.rd home"
          onClick={() => goView("dash")}
        >
          <img
            src="/nexcert-logo.png"
            alt="NexCert.rd"
            width={955}
            height={293}
            decoding="async"
            fetchPriority="high"
            className="logo-img"
          />
        </button>

        <nav id="nav" aria-label="Main">
          {NAV.map(([k, l]) => (
            <button
              key={k}
              className={state.view === k ? "on" : undefined}
              onClick={() => goView(k)}
            >
              {l}
            </button>
          ))}
        </nav>

        <div className="hdr-actions">
          <button
            className="btn"
            aria-label="Switch light or dark theme"
            onClick={toggleTheme}
          >
            ◐
          </button>
          <button className="btn p" onClick={() => goView("create")}>
            Get started
          </button>
        </div>
      </header>

      <main id="app">
        {state.view === "dash" ? (
          <DashboardView
            demoName={state.demoName}
            onDemoNameChange={(v) => {
              state.demoName = v;
              onRefresh();
            }}
            onStartCreate={startCreate}
          />
        ) : null}

        {state.view === "create" ? (
          <>
            <div className="steps">
              {STEPS.map((name, i) => {
                const idx = i + 1;
                const cls =
                  state.step === idx ? "on" : state.step > idx ? "done" : "";
                return (
                  <button
                    key={name}
                    className={cls || undefined}
                    onClick={() => goStep(idx)}
                  >
                    {idx}. {name}
                  </button>
                );
              })}
            </div>

            {renderStep()}

            <div
              className="row"
              style={{ justifyContent: "space-between", marginTop: 8 }}
            >
              {state.step > 1 ? (
                <button
                  className="btn"
                  onClick={() => goStep(state.step - 1)}
                >
                  Back
                </button>
              ) : (
                <span />
              )}
              {state.step < 5 ? (
                <button className="btn p" onClick={nextStep}>
                  Continue
                </button>
              ) : null}
            </div>
          </>
        ) : null}

        {state.view === "reg" ? (
          <RegistryView
            state={state}
            onRefresh={onRefresh}
            showToast={showToast}
            addLog={addLog}
            onOpenPreviewModal={(i) => {
              state.pv = i;
              state.modalOpen = true;
              onRefresh();
            }}
          />
        ) : null}

        {state.view === "priv" ? (
          <PrivacyView
            state={state}
            onRefresh={onRefresh}
            showToast={showToast}
            onResetAll={handleResetAll}
          />
        ) : null}
      </main>

      <footer>
        <div className="footer-inner">
          <div className="footer-left">
            <div className="footer-credit">
              Made with ❤️ by <b>Raunak Das</b> | ECE &apos;28, MSIT Kolkata
            </div>
            <div className="footer-free">
              Completely free always — share it with your friends! ✨
            </div>
          </div>
          <div className="footer-support">
            <span className="footer-support-label">
              Support &amp; Connect 😊 ❤️
            </span>
            <div className="social-links">
              <a
                href="https://www.instagram.com/_just.raunak10_/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram (@_just.raunak10_)"
                className="social-pill"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
                <span>Instagram</span>
              </a>
              <a
                href="https://github.com/RaunakDas10"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub (RaunakDas10)"
                className="social-pill"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.07.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
                </svg>
                <span>GitHub</span>
              </a>
              <a
                href="https://www.linkedin.com/in/raunak-d-681428330"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn (Raunak Das)"
                className="social-pill"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
                <span>LinkedIn</span>
              </a>
            </div>
          </div>
        </div>
      </footer>

      <PreviewModal
        state={state}
        onRefresh={onRefresh}
        onClose={() => {
          state.modalOpen = false;
          onRefresh();
        }}
      />

      <div
        id="toast"
        role="status"
        style={{ display: toastMsg ? "block" : "none" }}
      >
        {toastMsg}
      </div>
    </div>
  );
}
