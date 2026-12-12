# `SetuDesk` — Lean Architecture & Execution Plan (Web2 · AI for Bharat)

**Sub-track:** `01 Governance & Public Services` *(Partners: TrueFoundry & CSM Technologies)*  
**Design Rule:** Zero feature bloat. **3 concrete public services**, **4 tightly engineered features**, **all 6 rubric pillars**, and **3 live failure drills** — built cleanly in one monorepo.

---

## 1. What We Are Building

**`SetuDesk`** is a voice-first, offline-resilient citizen grievance and benefit verification desk built for **"the last user in the line"** (a rural citizen or farmer on a basic 2G/feature phone speaking Odia, Hindi, or English, or visiting a village Common Service Centre / CSC).

Instead of making citizens fill complex web forms and upload PDF documents, `SetuDesk`:
1. Takes grievances via **local-language voice, basic SMS/IVR, or CSC Assisted Mode**.
2. Takes **explicit consent** before checking **simulated state registry APIs** (Ration, Land/Farmer, DigiLocker) for zero-paperwork eligibility flags.
3. **Never drops requests on weak 2G** via an offline-first queue with idempotent sync.
4. Keeps a **Block/Nodal Officer in the loop** for final approvals, exceptions, and cross-department routing.

---

## 2. Services Offered (Focused on 3 High-Impact Domains)

Keep scope strictly to **3 realistic, state-level workflows** (instead of 20 vague departments):

1. **Food & Civil Supplies (Ration / PDS):** Missing ration card member, dealer denial, card portability/e-KYC mismatch.
2. **Agriculture & Farmer Welfare (Crop Loss / Subsidy):** Uncredited input subsidy, flood/pest crop damage relief claim.
3. **Revenue & Certificates (Income / Caste / Land Record):** Delayed certificate or RoR land record correction.

---

## 3. Core Features (Exactly 4 — Built to Production Quality)

### Feature 1: 3-Mode Citizen Intake (`/citizen` & `/assisted`)
- **Voice Intake (Odia / Hindi / English):** Record or upload a short voice clip; AI transcribes, extracts `{intent, department, urgency, citizen_summary}`, and reads back confirmation.
- **Basic Phone SMS / IVR Simulator:** Interactive phone-frame UI demonstrating `<160-char` compressed SMS intake + `Press 1 / 2 / 3` DTMF keypad fallback (shows judges how a feature-phone user completes the flow with zero internet).
- **CSC Assisted Mode:** Clean, high-contrast, large-button interface for a village CSC operator assisting elderly, low-literacy, or disabled citizens.

### Feature 2: DPDP-Style Privacy & Consent Engine *(Compulsory Pillar)*
- **Pre-Lookup Consent Gate:** Before touching any registry API, user receives a plain local-language prompt explaining **which 2–3 fields** are checked and **why**, and must explicitly confirm (Voice / OTP / `Press 1`).
- **Field-Level Minimization:** Officer dashboard shows **verified eligibility flags** (e.g., `PDS Active: Yes`, `Small Farmer Verified: Yes`) — **never raw Aadhaar or bank account numbers**.
- **1-Action Revocation:** Citizen clicks **"Withdraw Consent"** or sends `STOP <TicketID>`, immediately revoking the lookup token and scrubbing sensitive cached fields while retaining an anonymized audit hash.

### Feature 3: Offline-First Queue & Idempotent Sync *(Low-Bandwidth & Offline Pillar)*
- **Local Queue (`IndexedDB`):** Live **"Simulate Offline / 2G Drop"** switch in the UI. When offline, grievances save locally with a `client_request_id` (UUID idempotency key).
- **Safe Auto-Sync:** Reconnecting automatically flushes pending requests to the backend—repeated retries never create duplicate tickets.

### Feature 4: Officer Oversight Console & Live Failure Drill (`/officer`)
- **Actionable Officer Queue:** Shows triaged tickets, AI confidence score, department suggestion, verified API badges, and **immutable audit trail**.
- **Human-in-the-Loop Gates:** AI **never auto-rejects a citizen or approves monetary relief**. Officers must explicitly click `Approve & Route`, `Reassign Dept`, or `Request Clarification`.
- **Citizen Live Status Tracker:** Citizen checks status in plain local language + audio readout (`Submitted -> Consent Verified -> Registry Checked -> Officer Approved`).
- **Built-in Demo Failure Switches:** Toggle **(1) Kill Registry API**, **(2) Inject Noisy Audio (Confidence < 0.65)**, and **(3) Force Offline Drop** to demonstrate the **20-point Exception & Failure Design tie-breaker** live.

---

## 4. Clean Architecture (Simple 2-Layer Monorepo)

```text
+-----------------------------------------------------------------------+
|  NEXT.JS FRONTEND (Single Web App · Tailwind CSS · IndexedDB Offline) |
|  1. /citizen   -> Voice + Basic-Phone SMS/IVR Simulator + Live Status |
|  2. /assisted  -> CSC Operator Mode + Offline Queue / Sync Engine     |
|  3. /officer   -> Officer Approval Queue + Audit Log + Failure Toggles|
+-----------------------------------+-----------------------------------+
                                    | REST / SSE API
                                    v
+-----------------------------------------------------------------------+
|  AGENT & API LAYER (TypeScript/Node + TrueForge Harness + SQLite)     |
|  - Intake & Triage Router (Gemini Flash / Groq Llama Free Tier + STT) |
|  - Consent Manager (Scope Token, Withdrawal, PII Masking)             |
|  - Idempotent Sync Handler (Deduplicates offline client_request_id)   |
|  - Failure Drill Guardrails (Timeouts, Confidence Gate, Nodal Queue)  |
+-------------------+-------------------------------+-------------------+
                    | MCP / Local Tool Calls        | Persistence
                    v                               v
+-----------------------------------+   +-------------------------------+
|  2 SIMULATED STATE INTEROP APIS   |   |  SQLITE DATABASE              |
|  1. Registry MCP (PDS/Land/DigiL.)|   |  - tickets (status, dept)     |
|  2. SMS/IVR Gateway Mock          |   |  - consents (scope, revoked)  |
|  (Synthetic data only, zero PII)  |   |  - audit_logs (immutable)     |
+-----------------------------------+   +-------------------------------+
```

### Lean Tech Stack (100% Free-Tier Compliant)
- **Frontend:** Next.js (App Router) + Tailwind CSS + `idb` (IndexedDB offline store)
- **Agent Harness:** **TrueForge** (`npx @truefoundry/trueforge@latest` / `@truefoundry/trueforge-sdk`) for agent orchestration, MCP tool calls, and officer approval checkpoints *(or direct Next.js/FastAPI tool-router fallback with identical interfaces if constrained on time)*
- **Models (Free Tier):**
  - **Reasoning & Triage:** `Gemini 2.5 Flash` (Google AI Studio free tier) or `Llama-3.3-70B` (Groq free tier) — chosen for sub-second speed and ultra-low cost (`<₹0.05/request`)
  - **Speech-to-Text / TTS:** `Groq Whisper-large-v3-turbo` / Web Speech API + browser `speechSynthesis` (with deterministic text fallback if audio fails)
- **Database & Data:** Local **SQLite** + **100% synthetic datasets** (20 citizens, 3 department registries, sample Odia/Hindi/English queries). Zero real Aadhaar/phone numbers, zero committed API keys.

---

## 5. Pillar & Failure Mapping (Zero "Name-Drops")

| Pillar | Exact Step Applied | Why Solution Fails Without It |
| :--- | :--- | :--- |
| **1. Privacy & Consent *(Compulsory)*** | Before registry lookup (`Consent Gate`) & `STOP` revocation; masked Officer view | Citizens' land/ration data is queried silently without permission and raw PII leaks at kiosks. |
| **2. Inclusive Access** | Voice intake, `<160-char` SMS/IVR, CSC Assisted Mode, audio status readout | Low-literacy, non-English, or disabled citizens abandon text-only web portals. |
| **3. Low-Bandwidth & Offline** | Browser IndexedDB queue with UUID idempotency + compressed SMS packets | 2G dropouts erase forms mid-submit or create duplicate tickets on manual retry. |
| **4. Interoperability** | Simulated PDS/Land/DigiLocker registry MCP instead of file uploads | Requiring scanned PDFs forces rural citizens to pay middlemen at cybercafes. |
| **5. Auditability & Human Oversight** | Immutable audit log + Citizen status bar + Officer Approval Gate | Unchecked AI misfiles claims or auto-rejects eligible citizens with zero accountability. |
| **6. Scale & Operations** | Deterministic keyword/IVR pre-filter before LLM + SQLite/Postgres queue + 1-district rollout | Running full LLMs on every lookup breaks district peak-day budgets (~10k req/day in Khordha pilot). |

### Top 3 Failure Modes (20-Point Tie-Breaker)
1. **Registry API Timeout / 503:** Agent caps wait at 3s, issues a **Provisional Ticket (`PENDING_VERIFICATION`)**, saves consent, queues background retry, and notifies operator—zero lost requests.
2. **Noisy Audio / Low Confidence (`< 0.65`):** Agent refuses to guess; switches to **3-option DTMF/button confirmation** in local language or flags for **CSC Assisted Mode**.
3. **Cross-Department Ambiguity** *(e.g., canal flood damage = Agriculture vs Revenue)*: Flags `MULTI_DEPT_CONFLICT` and routes to the **District Nodal Officer Exception Queue**.

---

## 6. Clear Execution Plan

### Phase 0 — Decide Mode Based on Submission Clock
- **If submitting Round 1 tonight (Dec 12, 11:59 PM IST):** Execute **Steps 1–3 as a tight vertical slice first** (one end-to-end happy path + one live failure path) so you ship **Deck + 13-field Agent Card + 3-min Video + GitHub Repo** for the **+10 Prototype Bonus** on time.
- **For Full Round 1 Polish / Round 2 30-Hr Build (Jan 15–17, 2027):** Complete every milestone below cleanly.

### Step-by-Step Build Sequence

| Step | Milestone | Deliverables | Target Time |
| :--- | :--- | :--- | :--- |
| **1** | **Project Scaffold & DB** | Initialize Next.js + Tailwind + SQLite schema (`tickets`, `consents`, `audit_logs`), seed 20 synthetic citizen/PDS/Land records, add `.env.example` (never commit keys). | **1.5 hrs** |
| **2** | **Backend Agent + Interop + Consent** | Implement Registry & SMS Mock MCP/APIs, Consent Gate + `STOP` revocation, AI triage router (Gemini/Groq + deterministic fallback), and the 3 failure-mode guards. | **2.5 hrs** |
| **3** | **3-Mode Citizen & Offline UI** | Build `/citizen` (Voice + Basic-Phone SMS/IVR simulator + live status) and `/assisted` (CSC Assisted Mode + IndexedDB offline queue + `Simulate Offline` toggle). | **3 hrs** |
| **4** | **Officer Console & Failure Panel** | Build `/officer` (Approval queue, masked verification badges, immutable audit trail, and live `Simulate Failure` toggles). | **2 hrs** |
| **5** | **TrueForge Integration & Hardening** | Connect TrueForge harness/SDK (`npx @truefoundry/trueforge@latest`) for agent tool execution & approval tracking, test full offline-sync + failure drills end-to-end. | **2 hrs** |
| **6** | **Round 1 Submission Package** | Fill all 13 fields of `AgentCard_<TeamName>.pdf`, build ≤10-slide official PPT (`Problem & Last User`, `User Journey`, `Pillar Map`, `Failure Drill`, `Architecture & Feasibility`), record ≤3-min video (1 full journey + 1 failure path), push clean README to GitHub. | **2.5 hrs** |

---

## 7. Quick Checklist for Round 1 Submission (AI for Bharat)
- [ ] **Pitch Deck PDF:** ≤10 slides, ≤10 MB, official template, zero mismatch with Agent Card.
- [ ] **Agent Card PDF:** Exact 1 page (`AgentCard_<TeamName>.pdf`), **all 13 fields filled**.
- [ ] **Demo Video (≤3 min):** Must show **(a) 1 complete user journey** (Intake -> Consent -> Interop API -> Officer Approval -> Citizen Status) AND **(b) 1 failure path** (e.g., Registry API down or Offline queue sync).
- [ ] **Public GitHub Repo:** Clean `README.md`, setup instructions, synthetic seed data, **zero committed API keys**.
