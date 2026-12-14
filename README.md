<div align="center">
  <img src="public/nexcert-logo.png" alt="NexCert.rd Logo" width="420" />

  <h3>Smart Certificate Generation &amp; Management — 100% In-Browser</h3>
  <p>
    <strong>Design Once. Certify Everyone in Seconds.</strong><br />
    Turn any spreadsheet or name list into print-ready PDF certificates right inside your browser—zero login, zero servers, zero database, completely free forever.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-14.2.5-000000?style=flat-square&logo=nextdotjs" alt="Next.js 14" />
    <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 18" />
    <img src="https://img.shields.io/badge/Privacy-Zero_Database-ec2b30?style=flat-square" alt="Zero Database" />
    <img src="https://img.shields.io/badge/License-Apache_2.0-blue?style=flat-square" alt="Apache 2.0 License" />
  </p>
</div>

---

## Preview

### Dashboard — Dark & Light Mode with 3D Interactive Certificate Preview
> Try any participant name live on the landing page with pointer-reactive 3D tilt, specular lighting sheen, and instant dark/light theme switching.

| Dark Mode (Default) | Light Mode |
| :---: | :---: |
| ![NexCert.rd Dashboard Dark](docs/screenshots/dashboard-dark.png) | ![NexCert.rd Dashboard Light](docs/screenshots/dashboard-light.png) |

### 5-Step Certificate Workflow & Registry

| 1. Participants Import & Table | 3. Visual Drag-and-Drop Designer |
| :---: | :---: |
| ![Participants Step](docs/screenshots/step-participants.png) | ![Design Stage](docs/screenshots/step-design.png) |

| Certificate Registry & Whole-ZIP Export | Privacy & Zero-Storage Policy |
| :---: | :---: |
| ![Certificate Registry](docs/screenshots/registry.png) | ![Privacy Policy](docs/screenshots/privacy.png) |

### Mobile & Tablet Responsive Layout

<p align="center">
  <img src="docs/screenshots/mobile-dashboard.png" alt="NexCert.rd Mobile Responsive View" width="320" />
</p>

---

## Key Features

- **500–1,500+ Certificates per Batch**: Built for bulk event workflows using `pdf-lib` and fast `JSZip` packaging (`STORE` mode) right in your browser tab.
- **Flexible Participant Input**:
  - Paste a list of names (one per line).
  - Upload `.xlsx`, `.xls`, or `.csv` spreadsheets (up to 15 MB) with automatic column detection and custom mapping (`Name`, `Certificate ID`, `Role`, plus any extra columns as `{{Column name}}`).
  - Edit directly in the interactive table or paste multi-cell ranges straight from Excel.
  - Real-time validation highlights for missing names, duplicate names, and duplicate IDs.
- **Smart Certificate IDs**:
  - Choose **No IDs**, **Use IDs from file**, **Auto-generate IDs** (`prefix`, `code`, `start`, `digits`, `separator`), or **Custom token patterns** (`{NNN}`, `{YYYY}`, `{YY}`, `{INIT}`, `{EVENT}`).
- **Interactive Visual Certificate Designer**:
  - Upload **PDF** (first page rendered via `pdfjs-dist`), **PNG**, or **JPG** templates (up to 25 MB).
  - Drag & drop dynamic text tokens (`{{participant_name}}`, `{{certificate_id}}`, `{{event_name}}`, `{{event_date}}`, `{{issue_date}}`, `{{role}}`, `{{organization}}`, and custom spreadsheet columns).
  - Choose from 30+ Google Fonts across 9 curated categories, adjust font size, bold weight, alignment, and 18 color swatches + custom color picker.
  - Automatic text shrinking so long participant names never overflow the certificate width.
  - Upload PNG/JPG **signatures** with signatory name, designation, and adjustable width.
- **Live Preview & Preflight Checks**:
  - Step through participant records before generating and inspect automatic warnings (missing template, missing names, >40 char names, duplicate IDs).
- **Bulk Generation & Whole-ZIP Download**:
  - Progress bar, Stop/Resume, Retry failed certificates, and one-click **Download all as ZIP** plus **Excel / CSV Register** exports.
- **Session Certificate Registry**:
  - Search by name or ID, filter by status (`Pending`, `Generated`, `Reissued`, `Failed`, `Revoked`), preview in a modal, edit names inline, regenerate/reissue, revoke/restore, download individual PDFs, download selected, or **Download all as ZIP**.
- **Zero-Storage Privacy**:
  - **No login, no backend, no database, no `localStorage` persistence.** Everything stays strictly in your browser tab's memory and clears on refresh/close. Optionally export/import your field layout as a local `.json` file.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 14](https://nextjs.org/) (App Router) & [React 18](https://react.dev/) |
| PDF Generation | [pdf-lib](https://pdf-lib.js.org/) (`1.17.1`) |
| PDF Preview Rendering | [pdfjs-dist](https://mozilla.github.io/pdf.js/) (`3.11.174`) |
| Spreadsheets (`.xlsx` / `.xls` / `.csv`) | [SheetJS (`xlsx`)](https://sheetjs.com/) (`0.18.5`) |
| Bulk ZIP Packaging | [JSZip](https://stuk.github.io/jszip/) (`3.10.1`) |

---

## Getting Started Locally

### Prerequisites
- Node.js `18+` (tested on Node `v24.12.0`)
- `npm`

### Installation & Run

```bash
# 1. Clone the repository
git clone https://github.com/RaunakDas10/NexCert.rd.git
cd NexCert.rd

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open **`http://localhost:3000`** in your browser.

### Production Build

```bash
npm run build
npm run start
```

---

## Project Structure

```text
├── app/
│   ├── components/
│   │   ├── DashboardView.js       # Hero section & 3D interactive preview card
│   │   ├── NexCertApp.js          # App shell, header, routing & footer
│   │   ├── PreviewModal.js        # Certificate preview dialog
│   │   ├── PrivacyView.js         # Zero-storage policy & portable JSON layout
│   │   ├── RegistryView.js        # Search, filter, reissue, revoke & ZIP export
│   │   ├── Stage.js               # Draggable & auto-fitting certificate canvas
│   │   ├── StepCertificateIds.js  # Step 2: ID format & pattern builder
│   │   ├── StepDesign.js          # Step 3: Template, fields, fonts & signatures
│   │   ├── StepGenerate.js        # Step 5: Batch PDF generation & ZIP export
│   │   ├── StepParticipants.js    # Step 1: Paste, Excel/CSV import & table
│   │   └── StepPreview.js         # Step 4: Record preview & preflight checks
│   ├── lib/
│   │   ├── constants.js           # Fonts, tokens, colors & initial state
│   │   ├── helpers.js             # ID formatting, duplicate checks & stage fit
│   │   └── pdfEngine.js           # pdf-lib, pdfjs-dist, xlsx & JSZip engine
│   ├── globals.css                # Dark/light theme, responsive & hover styles
│   ├── icon.png                   # Transparent browser tab favicon
│   ├── layout.js                  # Root layout & metadata
│   └── page.js                    # Home route
├── docs/
│   └── screenshots/               # README screenshots
├── public/
│   ├── nexcert-logo.png           # Transparent header logo
│   └── pdf.worker.min.js          # Local PDF.js worker (v3.11.174)
├── next.config.mjs
└── package.json
```

---

## Bulk Capacity Notes

- **Typical lightweight templates (100–300 KB PDF/JPG)**: Comfortably generates **500 to 1,500+ certificates** in a single browser ZIP.
- **Heavy templates (2–5 MB)**: Recommended **100 to 300 certificates** per batch depending on device RAM.
- **Upload Limits**: Spreadsheets up to `15 MB`, templates up to `25 MB`, signature images up to `5 MB`.

---

## License

Licensed under the [Apache License 2.0](LICENSE).

---

## Support & Connect

Made with ❤️ by **Raunak Das** | ECE '28, MSIT Kolkata  
*Completely free always — share it with your friends!*

- **Instagram**: [@_just.raunak10_](https://www.instagram.com/_just.raunak10_/)
- **GitHub**: [RaunakDas10](https://github.com/RaunakDas10)
- **LinkedIn**: [Raunak Das](https://www.linkedin.com/in/raunak-d-681428330)
