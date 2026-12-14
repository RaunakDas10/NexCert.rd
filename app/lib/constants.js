export const FM = {
  H: "Helvetica,Arial,sans-serif",
  T: '"Times New Roman",Times,serif',
  C: '"Courier New",monospace',
};

export const PA = {
  H: ["Helvetica", "HelveticaBold"],
  T: ["TimesRoman", "TimesRomanBold"],
  C: ["Courier", "CourierBold"],
};

export const TR = { c: "-50%", l: "0", r: "-100%" };

export const FONTS = {
  Modern: ["Montserrat", "Poppins", "Inter", "Roboto"],
  Minimal: ["Lato", "Open Sans", "DM Sans", "Work Sans"],
  Elegant: ["Playfair Display", "Cormorant Garamond", "Lora"],
  Bold: ["Anton", "Bebas Neue", "Oswald", "Archivo Black"],
  Artistic: ["Cinzel", "Abril Fatface"],
  Handwritten: ["Caveat", "Allura", "Great Vibes", "Pacifico", "Courgette"],
  Tech: ["Orbitron", "Rajdhani", "Exo 2"],
  Editorial: ["Bodoni Moda", "Libre Baskerville", "Raleway", "Merriweather"],
  System: ["Arial", "Times New Roman", "Courier New"],
};

export const ONE = [
  "Anton",
  "Bebas Neue",
  "Abril Fatface",
  "Allura",
  "Great Vibes",
  "Pacifico",
  "Courgette",
  "Archivo Black",
];

export const SYS = ["Arial", "Times New Roman", "Courier New"];

export const LEG = {
  H: "Arial",
  T: "Times New Roman",
  C: "Courier New",
};

export const COLORS = [
  "#000000",
  "#1b2230",
  "#4b5563",
  "#ffffff",
  "#d92027",
  "#ec2b30",
  "#f97316",
  "#f59e0b",
  "#facc15",
  "#16a34a",
  "#0f766e",
  "#0ea5e9",
  "#1d4ed8",
  "#6d28d9",
  "#c026d3",
  "#be185d",
  "#7c2d12",
  "#b8860b",
];

export const TOKENS = [
  "participant_name",
  "certificate_id",
  "event_name",
  "event_date",
  "issue_date",
  "role",
  "organization",
];

export const NAV = [
  ["dash", "Home"],
  ["create", "Create certificates"],
  ["reg", "Certificate registry"],
  ["priv", "Privacy"],
];

export const STEPS = [
  "Participants",
  "Certificate IDs",
  "Design",
  "Preview",
  "Generate",
];

export const LAYOUTS_STORAGE_KEY = "nexcert.layouts";

export function makeDefaultFields() {
  const b = { color: "#1b2230", fam: "Montserrat", al: "c", b: 0 };
  return [
    { ...b, text: "{{participant_name}}", x: 0.5, y: 0.5, size: 40, b: 1 },
    { ...b, text: "{{event_name}}", x: 0.5, y: 0.62, size: 20 },
    { ...b, text: "{{event_date}}", x: 0.5, y: 0.7, size: 14 },
    { ...b, text: "{{certificate_id}}", x: 0.15, y: 0.93, size: 11, al: "l" },
  ];
}

export function makeInitialState() {
  return {
    view: "dash",
    step: 1,
    tab: "paste",
    rows: [],
    cols: ["name", "id", "role"],
    imp: null,
    idMode: "none",
    idc: {
      prefix: "NEX",
      code: "EVT26",
      start: 1,
      digits: 3,
      sep: "-",
      pat: "CERT-{YYYY}-{NNN}",
    },
    ev: {
      event_name: "",
      event_date: "",
      issue_date: new Date().toISOString().slice(0, 10),
      organization: "",
    },
    tpl: null,
    fields: [],
    sigs: [],
    sel: null,
    pv: 0,
    res: {},
    log: [],
    busy: false,
    stop: false,
    q: "",
    fs: "",
    chk: new Set(),
    cf: false,
    prog: [0, 0],
    demoName: "",
    modalOpen: false,
  };
}
