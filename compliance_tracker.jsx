import React, { useState, useMemo } from "react";
import { ChevronDown, ChevronRight, Check, Clock, Circle, Paperclip } from "lucide-react";

// ---- Framework data -------------------------------------------------

const FRAMEWORKS = {
  soc2: {
    label: "SOC 2",
    sub: "Trust Services Criteria",
    categories: [
      {
        id: "CC1",
        name: "Control Environment",
        controls: [
          { id: "CC1.1", text: "Leadership demonstrates commitment to integrity and ethical values" },
          { id: "CC1.2", text: "Board (or equivalent) oversees the system of internal control" },
          { id: "CC1.3", text: "Org structure and reporting lines are defined and documented" },
        ],
      },
      {
        id: "CC6",
        name: "Logical & Physical Access",
        controls: [
          { id: "CC6.1", text: "Access to systems is restricted to authorized users" },
          { id: "CC6.2", text: "New user access is provisioned and approved before granted" },
          { id: "CC6.3", text: "Access is revoked promptly when no longer needed" },
          { id: "CC6.6", text: "Multi-factor authentication is enforced for privileged access" },
        ],
      },
      {
        id: "CC7",
        name: "System Operations",
        controls: [
          { id: "CC7.1", text: "Vulnerabilities are detected through monitoring tools" },
          { id: "CC7.2", text: "Security incidents are identified and responded to" },
        ],
      },
      {
        id: "CC8",
        name: "Change Management",
        controls: [
          { id: "CC8.1", text: "Changes to infrastructure and software are authorized and tested" },
        ],
      },
    ],
  },
  gdpr: {
    label: "GDPR",
    sub: "Data Protection Baseline",
    categories: [
      {
        id: "ART5",
        name: "Data Processing Principles",
        controls: [
          { id: "Art.5.1", text: "Personal data is processed lawfully, fairly, and transparently" },
          { id: "Art.5.2", text: "Data collection is limited to a stated purpose" },
        ],
      },
      {
        id: "ART32",
        name: "Security of Processing",
        controls: [
          { id: "Art.32.1", text: "Appropriate technical measures protect personal data" },
          { id: "Art.32.2", text: "Data is encrypted in transit and at rest where feasible" },
        ],
      },
      {
        id: "ART30",
        name: "Records & Accountability",
        controls: [
          { id: "Art.30.1", text: "A record of processing activities is maintained" },
          { id: "Art.30.2", text: "A designated contact handles data protection requests" },
        ],
      },
    ],
  },
};

const STATUS = {
  todo: { label: "Not started", icon: Circle, ring: "text-slate-300", chip: "bg-slate-100 text-slate-500" },
  progress: { label: "In progress", icon: Clock, ring: "text-amber-500", chip: "bg-amber-50 text-amber-700" },
  done: { label: "Ready", icon: Check, ring: "text-emerald-600", chip: "bg-emerald-50 text-emerald-700" },
};
const CYCLE = ["todo", "progress", "done"];

// ---- Component --------------------------------------------------------

export default function ComplianceTracker() {
  const [fw, setFw] = useState("soc2");
  const [state, setState] = useState({}); // { controlId: { status, note } }
  const [openCat, setOpenCat] = useState(null);
  const [openControl, setOpenControl] = useState(null);

  const framework = FRAMEWORKS[fw];

  const getStatus = (id) => state[id]?.status || "todo";
  const getNote = (id) => state[id]?.note || "";

  const cycleStatus = (id) => {
    setState((s) => {
      const cur = s[id]?.status || "todo";
      const next = CYCLE[(CYCLE.indexOf(cur) + 1) % CYCLE.length];
      return { ...s, [id]: { ...s[id], status: next } };
    });
  };

  const setNote = (id, note) => {
    setState((s) => ({ ...s, [id]: { ...s[id], note } }));
  };

  const allControls = useMemo(
    () => framework.categories.flatMap((c) => c.controls),
    [framework]
  );

  const readiness = useMemo(() => {
    const total = allControls.length;
    const done = allControls.filter((c) => getStatus(c.id) === "done").length;
    const progress = allControls.filter((c) => getStatus(c.id) === "progress").length;
    const pct = total ? Math.round(((done + progress * 0.5) / total) * 100) : 0;
    return { total, done, progress, pct };
  }, [allControls, state]);

  const catStats = (cat) => {
    const total = cat.controls.length;
    const done = cat.controls.filter((c) => getStatus(c.id) === "done").length;
    const progress = cat.controls.filter((c) => getStatus(c.id) === "progress").length;
    return { total, done, progress };
  };

  return (
    <div
      className="w-full min-h-full"
      style={{
        background: "#EEF0EC",
        fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
        color: "#1C2333",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
        .font-display { font-family: 'Fraunces', serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }
      `}</style>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex items-start justify-between gap-8 mb-8">
          <div>
            <div className="font-mono text-xs tracking-widest text-slate-500 mb-2">
              READINESS LEDGER
            </div>
            <h1 className="font-display text-3xl" style={{ fontWeight: 600 }}>
              Audit prep, in one place
            </h1>
            <p className="text-slate-600 mt-1 max-w-md text-sm">
              Work through each control, attach evidence, and watch your
              readiness score move. Nothing here leaves your browser.
            </p>
          </div>

          {/* Signature stamp */}
          <div className="shrink-0 relative" style={{ transform: "rotate(-4deg)" }}>
            <div
              className="w-28 h-28 rounded-full flex flex-col items-center justify-center border-[3px]"
              style={{
                borderColor: readiness.pct >= 80 ? "#3A8C6E" : readiness.pct >= 40 ? "#C98A2E" : "#A8432B",
                color: readiness.pct >= 80 ? "#3A8C6E" : readiness.pct >= 40 ? "#C98A2E" : "#A8432B",
                borderStyle: "double",
              }}
            >
              <span className="font-display text-2xl leading-none" style={{ fontWeight: 600 }}>
                {readiness.pct}%
              </span>
              <span className="font-mono text-[9px] tracking-wider mt-1">READY</span>
            </div>
          </div>
        </div>

        {/* Framework tabs */}
        <div className="flex gap-2 mb-6">
          {Object.entries(FRAMEWORKS).map(([key, f]) => (
            <button
              key={key}
              onClick={() => setFw(key)}
              className="px-4 py-2 rounded-full text-sm font-medium transition-colors"
              style={{
                background: fw === key ? "#1C2333" : "#FFFFFF",
                color: fw === key ? "#EEF0EC" : "#1C2333",
                border: "1px solid #1C2333",
              }}
            >
              {f.label}
            </button>
          ))}
          <div className="ml-2 flex items-center text-sm text-slate-500">
            {framework.sub} · {readiness.done}/{readiness.total} controls ready
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_260px] gap-6">
          {/* Checklist */}
          <div className="space-y-3">
            {framework.categories.map((cat) => {
              const stats = catStats(cat);
              const isOpen = openCat === cat.id;
              return (
                <div
                  key={cat.id}
                  className="bg-white rounded-lg border border-slate-200 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenCat(isOpen ? null : cat.id)}
                    className="w-full flex items-center justify-between px-4 py-3 text-left"
                  >
                    <div className="flex items-center gap-3">
                      {isOpen ? (
                        <ChevronDown size={16} className="text-slate-400" />
                      ) : (
                        <ChevronRight size={16} className="text-slate-400" />
                      )}
                      <span className="font-mono text-xs text-slate-400">{cat.id}</span>
                      <span className="font-medium text-sm">{cat.name}</span>
                    </div>
                    <span className="text-xs text-slate-500">
                      {stats.done}/{stats.total} ready
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-100 divide-y divide-slate-100">
                      {cat.controls.map((ctrl) => {
                        const st = getStatus(ctrl.id);
                        const Icon = STATUS[st].icon;
                        const controlOpen = openControl === ctrl.id;
                        return (
                          <div key={ctrl.id} className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => cycleStatus(ctrl.id)}
                                title={STATUS[st].label}
                                className="shrink-0"
                              >
                                <Icon size={18} className={STATUS[st].ring} />
                              </button>
                              <span className="font-mono text-xs text-slate-400 w-16 shrink-0">
                                {ctrl.id}
                              </span>
                              <button
                                onClick={() =>
                                  setOpenControl(controlOpen ? null : ctrl.id)
                                }
                                className="text-sm text-left flex-1 hover:underline decoration-slate-300 underline-offset-2"
                              >
                                {ctrl.text}
                              </button>
                              <span
                                className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${STATUS[st].chip}`}
                              >
                                {STATUS[st].label}
                              </span>
                            </div>
                            {controlOpen && (
                              <div className="mt-2 ml-9 flex items-start gap-2">
                                <Paperclip size={14} className="text-slate-400 mt-2 shrink-0" />
                                <textarea
                                  value={getNote(ctrl.id)}
                                  onChange={(e) => setNote(ctrl.id, e.target.value)}
                                  placeholder="Link or describe evidence (e.g. policy doc, screenshot, config export)…"
                                  className="w-full text-sm rounded-md border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2"
                                  style={{ boxShadow: "none" }}
                                  rows={2}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Gap dashboard rail */}
          <div className="space-y-4">
            <div className="bg-white rounded-lg border border-slate-200 p-4">
              <div className="font-mono text-[11px] tracking-widest text-slate-400 mb-3">
                BY CATEGORY
              </div>
              <div className="space-y-3">
                {framework.categories.map((cat) => {
                  const stats = catStats(cat);
                  const pct = stats.total
                    ? Math.round(((stats.done + stats.progress * 0.5) / stats.total) * 100)
                    : 0;
                  return (
                    <div key={cat.id}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-600">{cat.name}</span>
                        <span className="font-mono text-slate-400">{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            background: pct >= 80 ? "#3A8C6E" : pct >= 40 ? "#C98A2E" : "#A8432B",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-4">
              <div className="font-mono text-[11px] tracking-widest text-slate-400 mb-3">
                LEGEND
              </div>
              <div className="space-y-2 text-sm">
                {Object.entries(STATUS).map(([key, s]) => {
                  const Icon = s.icon;
                  return (
                    <div key={key} className="flex items-center gap-2 text-slate-600">
                      <Icon size={15} className={s.ring} />
                      {s.label}
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-slate-400 mt-3">
                Click the status icon on any control to cycle its state.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
