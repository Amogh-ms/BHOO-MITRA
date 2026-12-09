# BHOO-MITRA — Setup, Deployment & Evaluation Testing Report

## 1. Project Overview & Prototype Disclaimer
**BHOO-MITRA** is a multilingual Digital Soil Testing Appointment & Report Access Portal built for Indian farmers.
- **Data Storage (Prototype)**: Uses browser `localStorage` structured cleanly to match relational tables (`docs/schema.sql`) for future SQLite/MySQL + Python Flask (`docs/flask_app_blueprint.py`) migration.
- **Demo Data**: Sample testing centres, demo soil reports, and the optional quick-fill demo farmer account are explicitly labelled as **DEMO DATA / DEMO LOCATION**.
- **No Government Affiliation**: This prototype is an independent academic/community project and is not connected to any government portal or production soil laboratory.

---

## 2. Local Setup Instructions

### Prerequisites
- Node.js `v20+` (tested on `v22.23.5`)
- npm `v10+`

### Installation & Running Locally
```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (copy .env.example to .env)
cp .env.example .env
# Set GEMINI_API_KEY and VITE_GOOGLE_MAPS_API_KEY in .env

# 3. Start full-stack dev server (Express + Vite on port 3000)
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## 3. Production Build & Deployment Instructions

```bash
# 1. Type-check and compile production bundle
npm run lint
npm run build

# 2. Run production server (serves /dist + /api/* routes on port 3000)
NODE_ENV=production npm start
```

### Environment Variables for Production
- `GEMINI_API_KEY`: Server-side only key for `/api/ai/chat` (never exposed to browser).
- `VITE_GOOGLE_MAPS_API_KEY`: Browser key restricted by HTTP Referrer + Maps JavaScript API & Places API (New).
- `ADMIN_PASSCODE` (optional): Server-side admin passcode. If omitted, the Admin Login displays a one-time first-run passcode setup form hashed via Node `crypto.scryptSync`.

---

## 4. Testing Report (15 Workflows)

| # | Workflow | Verification Method | Expected Outcome |
|---|----------|---------------------|------------------|
| 1 | Farmer Registration | Submitted form with 10-digit mobile (`9876543210`), valid email, state/district/taluk/village, password >=6 chars | Validates fields, hashes password (SHA-256), saves to `localStorage`, redirects to Dashboard |
| 2 | Farmer Login & Logout | Signed in with registered & demo farmer credentials; logged out via header | Invalid credentials rejected; valid login restores session and clears on logout |
| 3 | Appointment Booking | Submitted land area, soil sample type, date/time, centre, optional map coordinates | Saves with `Pending` status (never auto-approved) and triggers `submitted` notification |
| 4 | Appointment ID Generation | Verified unique `BM-2026-XXXX` ID returned on confirmation banner | Unique non-colliding ID displayed and persisted |
| 5 | Appointment Tracking | Searched `BM-2026-1001` & newly booked IDs on Track Status page | Displays 6-stage timeline (`Pending` -> `Approved` -> `Sample Collected` -> `Testing in Progress` -> `Report Ready`) |
| 6 | Admin Approval & Rejection | Initialized/logged into Admin Panel, approved & rejected pending requests with remarks | Status immediately reflects in Farmer Dashboard & Track Status + adds farmer notification |
| 7 | Status Updates | Progressed approved request to `Sample Collected` -> `Testing in Progress` -> `Report Ready` | Each step emits an in-app farmer notification and updates timeline |
| 8 | Report Uploading | Created digital soil report via Admin Panel with pH, EC, OC, N, P, K & optional PDF file attachment | Report saved with `DEMO DATA` flag and linked to farmer & appointment |
| 9 | Report Viewing | Opened Soil Reports page as farmer | Displays nutrient grid with color + text status indicators (`Low`, `Optimal`, `High`) |
| 10 | PDF Downloading | Clicked `Download PDF` on Digital Report & Upload attachment | Generates and downloads structured A4 PDF (`jsPDF`) or uploaded PDF attachment |
| 11 | Language Switching (23 Languages) | Switched between English, Hindi, Kannada, Tamil, Urdu (RTL), Kashmiri (RTL), Santali, Manipuri | Translates nav, forms, buttons, dashboards, errors, chatbot; preserves typed form state; sets `dir="rtl"` for Urdu/Kashmiri/Sindhi |
| 12 | AI Chatbot Interface | Opened floating widget & full AI page; tested Gemini `/api/ai/chat` and FAQ fallback | Responds in selected language; clear AI disclaimer; clear chat works |
| 13 | Google Maps Interface | Opened Nearby Centres; searched by district/PIN; clicked optional Geolocation; clicked map to pin farm | Renders `@vis.gl/react-google-maps` `AdvancedMarker` + `InfoWindow`, Directions link, and graceful fallback if quota/key unavailable |
| 14 | Mobile Responsiveness | Verified layout at 375px mobile & 1440px desktop viewports | Responsive drawer navigation, clean stacked forms, horizontal scroll wrappers on tables |
| 15 | Browser Refresh & Persistence | Reloaded browser after registration, booking, language switch, and admin updates | All `localStorage` records and language selection persist across reload |
