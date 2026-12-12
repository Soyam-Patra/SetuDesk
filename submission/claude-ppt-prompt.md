# Claude PPT Generation Prompt & Full Slide Content (`SetuDesk` — Code Relay 5.0)

> **How to use this file:** Upload your official Unstop `.pptx` template (`IDEA SUBMISSION · ROUND 1`) along with this `.md` file to Claude and say: *"Generate the complete PowerPoint deck following the exact official template format, colors, and constraints in this file, keeping slide text concise and scannable."*

---

## Strict Format & Hackathon Rules (Do Not Violate)

1. **Preserve Official Template Styling:** Use the exact Code Relay 5.0 template branding (Deep Navy `#1B2A4A`, Crimson `#B83351`, Warm Cream `#F8F5EE`, clean geometric sans typography, WebnD / IIT Bhubaneswar header & numbered `01 / 02 / 03 / 04` badges).
2. **Hard Limits:** **Maximum 10 slides total** (this spec uses **9 slides**), exportable as **PDF ≤ 10 MB**. Remove the template's `"REACH OUT TO US!!"` instruction slide before final export.
3. **Dual Requirement Reconciliation:** The official Unstop template has 6 base slides (`Cover`, `01 Problem Statement`, `02 Product Idea`, `03 How Unique Is It?`, `04 Tech Stack`, `Team Members`), while the **AI for Bharat** track PDF requires 5 explicit sections (`Problem & Last User`, `User Journey`, `Pillar Map`, `Failure Drill`, `Architecture & Feasibility`). All 9 slides below satisfy **both** without exceeding 10 slides.
4. **Zero Name-Dropping Rule:** On the Pillar Map slide, every pillar MUST explicitly state **(a) where in the user journey it applies** and **(b) why the solution fails without it**.
5. **100% Honesty & Synthetic Data Only:** Clearly label all demo data as synthetic (`CIT-101..106`, simulated state registries, `<160-char` SMS simulator). Never claim live government database access or invent user counts.
6. **Keep Slides Scannable:** Max 3–5 short bullets or 1 clean diagram/table per slide. Leave `[TEAM_NAME]`, `[COLLEGE]`, and `[MEMBER_*]` as clean editable placeholders.

---

## Slide-by-Slide Content Specification (9 Slides)

### Slide 1 — Cover (`YOUR IDEA` · Official Template Slide 1)
- **Idea Title:** `SetuDesk`
- **Subtitle:** *Voice-First, 2G-Resilient Citizen Grievance & Zero-Paperwork Helpdesk*
- **TEAM NAME (REGISTERED):** `[INSERT TEAM NAME]`
- **DOMAIN:** `Web2`
- **TRACK:** `AI for Bharat · Sub-track 01: Governance & Public Services`

---

### Slide 2 — `01 PROBLEM STATEMENT` (Problem & Last User)
*Maps to Template `01 Problem Statement` + Track `01 Problem & last user`*
- **The Problem:** Public service portals force citizens to navigate English/complex web forms, upload scanned PDFs, and maintain stable 4G connections—causing silent dropouts and zero status visibility.
- **Who Faces It ("Last User in the Line"):** Rural citizens, marginal farmers, and daily-wage workers across India (100M+ citizens using basic 2G/feature phones, regional languages like **Odia & Hindi**, or village **Common Service Centres / CSCs**).
- **What They Lose Today:**
  - **2–5 workdays & ₹300–₹1,200** per request in travel and cybercafe/middlemen fees just to scan documents and guess the right department.
  - **Dropped submissions on 2G:** Page timeouts force repeat queues or duplicate entries, with no clear tracking or consent control.

---

### Slide 3 — `02 PRODUCT IDEA` (Solution, 3 Services & 4 Features)
*Maps to Template `02 Product Idea` + "Also Declare: Interface"*
- **One-Line Pitch:** `SetuDesk` routes multilingual citizen grievances across departments via voice, 2G SMS/keypad, or a village CSC kiosk—verifying masked eligibility after explicit consent without document uploads, surviving 2G drops offline, and enforcing human officer sign-off.
- **Three Focused Public Services:**
  1. **Food & Civil Supplies (Ration / PDS):** Dealer denial, quota & e-KYC issues.
  2. **Agriculture & Farmer Welfare:** Crop loss relief & input subsidy delays.
  3. **Revenue & Certificates:** Delayed Income/Caste certificates & land RoR updates.
- **Four Core Capabilities (Separate Citizen & Admin Experiences):**
  - **Simple Citizen Helpdesk (`/citizen`):** Odia/Hindi/English voice or text, plus optional **2G Basic Phone (SMS/Keypad)** mode and **Check Status** tab.
  - **Consent-First Verification:** Explicit permission prompt before querying simulated registries; instant revocation via **`STOP <TicketID>`**.
  - **CSC Offline Kiosk (`/assisted`):** High-contrast accessible mode + local browser **IndexedDB** queue with UUID deduplication.
  - **Separate Officer Admin Portal (`/officer`):** Deep-navy admin inbox showing **masked eligibility badges only** (zero raw PII), approval/forwarding buttons, audit trail, and live failure switches.

---

### Slide 4 — User Journey (Citizen & Officer Flow)
*Maps to Track `02 User journey` (Step-by-step diagram from first contact to outcome, including Assisted Mode)*
Render as a clean **5-step horizontal flow diagram** with a split branch for Assisted/2G Offline:
1. **Step 1 · Intake (Inclusive):** Citizen speaks/types in Odia, Hindi, or English (`/citizen`), uses **`1/2/3` SMS keypad**, or visits a village **CSC Assisted Kiosk** (`/assisted` high-contrast mode).
2. **Step 2 · Explicit DPDP Consent:** Citizen hears/reads a plain local-language prompt (*"Verify PDS/Agri/Revenue records once?"*) and confirms (`Voice` / `DTMF 1` / `CSC OTP`).
3. **Step 3 · Zero-Upload Check or Offline Save:**
   - *Online:* Queries simulated **PDS / Agri-Stack / DigiLocker** APIs; returns masked flags only.
   - *2G Drop:* Saves locally in **IndexedDB** with a unique `clientRequestId` (UUID); auto-syncs cleanly without duplicates when signal returns.
4. **Step 4 · Human Officer Approval (`/officer`):** Block/Nodal Officer reviews masked flags and clicks **`Approve & Forward`**, **`Reassign Dept`**, or **`Mark Resolved`** *(AI never auto-rejects)*.
5. **Step 5 · Plain Status & Revocation:** Citizen gets `<160-char` SMS receipt + audio readout, and can revoke data anytime via **`STOP <TicketID>`**.

---

### Slide 5 — Pillar Map (All 6/6 AI for Bharat Pillars)
*Maps to Track `03 Pillar map` — Format strictly as a clean 3-column table so zero pillars look like "name-drops"*

| Pillar | Where Applied in Journey | Why Solution Fails Without It |
| :--- | :--- | :--- |
| **1. Privacy & Consent *(Compulsory)*** | Step 2 pre-lookup gate, masked Officer view, & `STOP <ID>` revocation | Silently queries citizen records without permission and leaks raw Aadhaar/bank data at kiosks. |
| **2. Inclusive Access** | Step 1 voice/text/`1-2-3` keypad, audio readouts, & CSC High-Contrast mode | Low-literacy, non-English, or visually impaired citizens drop off at standard web forms. |
| **3. Low-Bandwidth & Offline** | CSC IndexedDB offline queue (UUID idempotency) + `<160-char` SMS packets | 2G dropouts erase mid-form submissions or create duplicate tickets on manual retry. |
| **4. Interoperability** | Step 3 backend checks against simulated PDS, Agri-Stack & DigiLocker APIs | Forces rural citizens back to cybercafes to scan and upload physical paper certificates. |
| **5. Auditability & Human Oversight** | Step 4 separate Officer Admin inbox + immutable `audit_logs` + status tracker | Unchecked AI misroutes cross-department claims or auto-rejects eligible citizens with no recourse. |
| **6. Scale & Operations** | Deterministic keyword pre-filter before LLM + SQLite/Postgres queue (`<₹0.05/req`) | Calling heavy LLMs on every clear query breaks latency and district pilot budgets. |

---

### Slide 6 — Failure Drill (Top 3 Failure Modes — 20-Pt Tie-Breaker!)
*Maps to Track `04 Failure drill` — Show as 3 clean horizontal cards/rows: Trigger -> Agent Response -> Human Visibility*
1. **State Registry API Outage / Timeout (`503`):**
   - *Response:* Stops waiting instead of failing; saves a **`PENDING_VERIFICATION`** provisional entry with active consent and automatically re-verifies all pending entries once the API recovers.
   - *Visibility:* Citizen sees *"Saved safely — auto-verifying in background"*; Officer sees pending-sync queue & `FAILURE_GUARD` audit entry.
2. **Noisy Rural Voice / Low Confidence (`< 0.65`):**
   - *Response:* Refuses to guess the department; locks auto-routing into **`NEEDS_CLARIFICATION`** and prompts **`1 (Ration) / 2 (Farmer) / 3 (Certificate)`** confirmation or CSC Assisted handoff.
   - *Visibility:* Citizen taps/presses 1–3; audit log records `LOW_AUDIO_CONFIDENCE_FALLBACK`.
3. **Cross-Department Jurisdiction Ambiguity** *(e.g., canal breach flooding both paddy crop & revenue land boundary)*:
   - *Response:* Detects multi-department overlap and routes to **`MULTI_DEPT_CONFLICT`** instead of misfiling to one department.
   - *Visibility:* Highlighted in District Nodal Officer's inbox for human assignment.

---

### Slide 7 — `03 HOW UNIQUE IS IT?`
*Maps to Template `03 How Unique Is It?`*
- **What Already Exists & Where It Falls Short:**
  - *Conventional Gov Portals (CPGRAMS / State Portals):* Require English/complex forms, manual PDF scans, stable 4G, and mix citizen & admin concepts poorly.
  - *Generic AI Chatbots / "Chat with PDF" Wrappers:* Hallucinate department rules, fail on 2G drops, lack consent revocation, and expose raw user text.
- **What `SetuDesk` Does Differently:**
  - **Zero Document Uploads:** Uses consent-gated API interoperability (simulated PDS/Agri/DigiLocker + MCP server) returning masked flags only.
  - **True 2G Offline Deduplication:** Browser IndexedDB queue paired with SQLite `UNIQUE(client_request_id)` guarantees retries never duplicate tickets.
  - **Clean Citizen / Admin Separation:** Calm 3-step citizen UI separated from the deep-navy Officer Admin portal, backed by live testable failure switches.

---

### Slide 8 — `04 TECH STACK`, Architecture & Feasibility
*Maps to Template `04 Tech Stack` + Track `05 Architecture & feasibility` + "Also Declare"*
- **Architecture Flow (Simple Diagram):**  
  `Citizen / CSC UI (Next.js 15 + Tailwind + IndexedDB)` → `Triage & Consent Engine (Deterministic Pre-filter + Free-Tier Gemini 2.5 Flash / Groq Llama-3.3-70B + Web Speech / Whisper)` → `Simulated State APIs & TrueForge MCP (mcp/server.mjs + SKILL.md)` → `SQLite (tickets, consents, audit_logs, sms_outbox)` ↔ `Separate Officer Admin Portal (/officer)`.
- **Models & Why (100% Free-Tier Compliant):**
  - Deterministic Odia/Hindi/English pre-filter handles clear high-confidence cases at **zero token cost & `<50ms`**.
  - Free-tier **Gemini 2.5 Flash / Groq Llama-3.3-70B** handles nuanced queries (`<1s` latency); **Web Speech API / Groq Whisper** handles voice; **browser TTS** reads status aloud.
- **Data Source & Deployment:**
  - **100% Synthetic Data** (`CIT-101..106`, zero real Aadhaar/phones, zero committed API keys). Deployable as a lightweight Next.js + Node 22 (`node:sqlite` -> Postgres in prod) container.
- **Feasibility, Cost & First-District Rollout:**
  - **Already Built (Round 1 Prototype):** Working Next.js app, SQLite schema, IndexedDB offline sync, Officer portal, MCP server, and live failure switches verified end-to-end.
  - **First-District Pilot (e.g., Khordha Block CSCs):** Est. **`<₹0.05` per verified ticket** at `~10,000` peak-day requests via rule pre-filtering + compact `<160-char` SMS digests.
  - **Key Risks & Mitigation:** Low regional ASR accuracy → mitigated by `1/2/3` DTMF fallback & CSC Assisted Mode; state API downtime → mitigated by provisional offline sync.

---

### Slide 9 — `TEAM MEMBERS` & Prototype Links
*Maps to Template `Team Members` + Prototype Tier Bonus Deliverables*
- **Team Name:** `[INSERT TEAM NAME]` · **College:** `[INSERT COLLEGE]`
- **TEAM LEAD:** Name: `[...]` · Email: `[...]` · Phone: `[...]` · Year: `[...]`
- **MEMBER 1:** Name: `[...]` · Email: `[...]` · Phone: `[...]` · Year: `[...]`
- **MEMBER 2 (Optional):** Name: `[...]` · Email: `[...]` · Phone: `[...]` · Year: `[...]`
- **MEMBER 3 (Optional):** Name: `[...]` · Email: `[...]` · Phone: `[...]` · Year: `[...]`
- **Prototype Submission Links (for +10 Bonus Points):**
  - **Public GitHub Repo:** `[INSERT GITHUB URL]`
  - **Demo Video (≤ 3 min):** `[INSERT DEMO VIDEO URL — showing 1 full citizen-to-officer journey + 1 live failure path]`
  - **Agent Card:** Attached separately as `AgentCard_<TeamName>.pdf` (1 page, 13 fields, 100% aligned with this deck).

---

## Reminder for Claude Before Outputting `.pptx`
- Verify slide count is **9 slides** (`<= 10` limit).
- Do **not** include the template's final `"REACH OUT TO US!!"` contact slide.
- Make sure every claim matches the 13-field Agent Card (`SetuDesk`, `01 Governance & Public Services`, `Gemini 2.5 Flash / Groq + deterministic pre-filter`, `Next.js 15 + SQLite + IndexedDB + MCP`, `3 failure modes`, `6 pillars with failure-without-it`).
