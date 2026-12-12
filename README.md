# SetuDesk — Voice-First, Offline-Resilient Citizen Grievance & Benefit Desk

**Code Relay 5.0 (IIT Bhubaneswar) · Web2 Track: AI for Bharat (`01 Governance & Public Services`)**  
*Built in association with TrueFoundry & CSM Technologies*

`SetuDesk` serves **"the last user in the line"**: a rural citizen or farmer on a basic 2G/feature phone speaking Odia, Hindi, or English, or visiting a village Common Service Centre (CSC). Citizens never upload scanned PDFs—explicit consent triggers masked state registry checks, offline queues survive 2G drops without duplicate tickets, and Block Officers retain human approval over final decisions.

---

## Core Services & Features

1. **Citizen Voice & Basic-Phone SMS/IVR Desk (`/citizen`)**
   - Odia, Hindi, and English voice/text intake + interactive 2G feature-phone SMS/IVR simulator (`<160-char` packets + `1/2/3` DTMF keypad).
   - **Pre-Lookup DPDP Consent Gate** in local language + audio readout + **1-click / `STOP <TicketID>` consent withdrawal** that scrubs verification badges.
2. **CSC Assisted Mode & Offline Queue (`/assisted`)**
   - High-contrast, large-tap-target interface for village operators assisting low-literacy or disabled citizens.
   - Live **"Simulate 2G Drop"** mode storing requests in browser **IndexedDB** with UUID idempotency keys (`clientRequestId`)—repeated sync retries never duplicate tickets.
3. **Block Officer Console & Live Failure Drills (`/officer`)**
   - Masked eligibility badges (`PDS_RATION_API`, `AGRI_FARMER_API`, `REVENUE_DIGILOCKER_API`)—zero raw Aadhaar or bank leaks.
   - Mandatory **Human-in-the-Loop Approval Gate** (`Approve & Route`, `Reassign Dept`, `Request Clarification`, `Mark Resolved`) + immutable audit log.
   - Built-in **Failure Drill Simulator**: (1) Kill Registry API (503 -> provisional sync), (2) Inject Noisy Audio (`<0.65` conf -> `1/2/3` fallback), (3) Force 2G Offline Drop.
4. **MCP Server & TrueForge Skill (`mcp/server.mjs` + `skills/setudesk-triage/SKILL.md`)**
   - Connects SetuDesk's consent-gated tools directly to **TrueForge** (`npx @truefoundry/trueforge@latest`) or any MCP-compatible agent runner.

---

## Quickstart (100% Free-Tier & Zero-Key Ready)

Requires **Node.js >= 22.14** (uses Node's built-in `node:sqlite`, zero native compilation needed).

```bash
npm install
cp .env.example .env.local   # Optional: add free GEMINI_API_KEY or GROQ_API_KEY
npm run dev
```

Open **`http://localhost:3000`**:
- `/citizen` — Voice / Basic-Phone SMS-IVR + Consent Gate + Status Tracker
- `/assisted` — CSC Assisted Kiosk + IndexedDB Offline Sync
- `/officer` — Officer Approval Queue + Live Failure Switches

*(SetuDesk runs out-of-the-box using a deterministic multilingual Odia/Hindi/English triage engine even with empty keys, and automatically upgrades to Gemini 2.5 Flash / Groq Llama-3.3-70B + Whisper STT when free-tier keys are placed in `.env.local`.)*

### Optional: Run MCP Server for TrueForge
```bash
npm run mcp
```

---

## Ground-Rule Compliance
- **100% synthetic data** (`src/lib/synthetic-registries.ts` + auto-seeded `data/setudesk.db`).
- **Zero committed API keys** (`.env.local` and `data/*.db` are gitignored).

---

## 3-Minute Demo Walkthrough
1. **Happy Path (`/citizen`):** Pick **Odia · Ration Denial**, submit -> grant explicit **DPDP Consent** -> verify via simulated PDS API (zero uploads) -> inspect masked badge & SMS.
2. **Officer Oversight (`/officer`):** Open the ticket -> review masked eligibility -> click **Approve & Route** -> verify updated status & audit trail.
3. **Failure Drills (`/officer` + `/assisted`):** Toggle **Kill Registry API (503)** -> new citizen consent saves safely as `PENDING_VERIFICATION` -> restore API -> auto-recovers! Then open `/assisted`, toggle **Offline Mode ON**, queue a grievance, come back online, and click **Test Duplicate Retry** to prove UUID deduplication.
