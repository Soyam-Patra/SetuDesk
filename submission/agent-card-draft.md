# AI for Bharat — Agent Card Copy (All 13 Fields)

Save your official 1-page PDF as `AgentCard_<TeamName>.pdf` and ensure every box matches your Pitch Deck.

- **01 Agent name and sub-track:**  
  `SetuDesk` · Sub-track `01 Governance & Public Services`

- **02 The job (one sentence):**  
  Routes multilingual voice/SMS/assisted citizen grievances across departments, checks masked eligibility via consent-gated state APIs without paper uploads, survives 2G drops offline, and pauses for Block Officer approval.

- **03 Who faces it today:**  
  Rural citizens, marginal farmers, and daily-wage workers across Odisha and India (100M+ citizens using basic phones, regional languages like Odia/Hindi, or village CSC kiosks).

- **04 Where the delay or loss happens today:**  
  Citizens lose 2–5 workdays and ₹300–₹1,200 paying cybercafes/middlemen to scan PDFs, guess departments, re-submit after 2G timeouts, and wait blindly without status updates.

- **05 User journey:**  
  1. Citizen speaks in Odia/Hindi/English, uses SMS/IVR (`1/2/3`), or visits a CSC operator (**Assisted Mode**).  
  2. Citizen hears/views a 1-sentence local-language **Consent Prompt** and confirms (`Voice/OTP/1`).  
  3. SetuDesk queries simulated Ration/Agri/Revenue APIs (zero file uploads); on 2G drop, IndexedDB queues with UUID idempotency.  
  4. **Block/Nodal Officer** reviews masked eligibility badges and clicks **Approve & Route** (AI never auto-rejects).  
  5. Citizen receives `<160-char` SMS + audio status readout and can withdraw consent anytime via `STOP <TicketID>`.

- **06 Design pillars used (4 or more):**  
  - **Privacy & Consent *(Compulsory)*:** Pre-lookup consent gate, masked Officer badges, `STOP <ID>` scrubbing. *Fails without it:* silent PII queries and operator data leaks.  
  - **Inclusive Access:** Odia/Hindi/English voice, `1/2/3` DTMF, audio readouts, high-contrast CSC Assisted Mode. *Fails without it:* low-literacy/non-English users drop off.  
  - **Low-Bandwidth & Offline:** IndexedDB queue + UUID idempotency + `<160-char` SMS. *Fails without it:* 2G drops erase or duplicate tickets.  
  - **Interoperability:** Simulated Ration/Agri/DigiLocker APIs via MCP. *Fails without it:* forces scanned PDFs & middlemen.  
  - **Auditability & Human Oversight:** Immutable audit log + Officer approval gate. *Fails without it:* unchecked AI misroutes/rejects claims.  
  - **Scale & Operations:** Deterministic keyword pre-filter before LLM + SQLite/Postgres queue; `<₹0.05/req` Khordha district pilot. *Fails without it:* LLM costs & latency collapse at peak load.

- **07 Data collected and consent flow:**  
  Collects only citizen ref/masked phone, language, grievance text, and chosen scope (`PDS_STATUS`, `FARMER_ELIGIBILITY`, or `REVENUE_CERT`). Spoken/displayed before any lookup; granted via `voice_confirm`/`dtmf_1`/`assisted_otp`; withdrawn anytime via `STOP <TicketID>` or button, scrubbing cached badges.

- **08 Other systems connected:**  
  Simulated **PDS Ration API**, **Agri-Stack Farmer Registry API**, **Revenue/DigiLocker API**, and **SMS/IVR Gateway** (also exposed as MCP tools via `mcp/server.mjs`), eliminating paper certificate uploads.

- **09 Languages and access modes:**  
  Odia, Hindi, and English; browser voice mic + audio TTS readout, basic-phone `<160-char` SMS & `1/2/3` IVR simulator, and high-contrast CSC Assisted Mode with offline queue.

- **10 What the user sees and what the officer sees:**  
  **Citizen sees:** Plain-language status bar, audio readout, consent prompt/withdraw control, and `<160-char` SMS confirmation.  
  **Officer sees:** Priority queue, AI summary/confidence, **masked eligibility flags only** (no raw Aadhaar/bank), approval buttons, audit log, and live failure switches.

- **11 Top 3 failure modes and the response:**  
  1. **State Registry API 503/Timeout:** Caps wait at 3s -> saves `PENDING_VERIFICATION` provisional ticket with active consent -> auto-retries when API recovers.  
  2. **Noisy Audio / Confidence `<0.65`:** Refuses to guess -> triggers `NEEDS_CLARIFICATION` with `1/2/3` DTMF buttons or CSC Assisted Mode.  
  3. **Cross-Department Ambiguity:** Flags `MULTI_DEPT_CONFLICT` -> escalates to District Nodal Officer exception queue.

- **12 Model(s) and tech stack:**  
  Next.js 15 + Tailwind CSS + IndexedDB (`idb`) + Node `node:sqlite` + MCP SDK (`@modelcontextprotocol/sdk`) + TrueForge `SKILL.md`. Triage: deterministic multilingual pre-filter + free-tier **Gemini 2.5 Flash / Groq Llama-3.3-70B** + **Groq Whisper / Web Speech API** (chosen for `<1s` speed, `<₹0.05/ticket` cost, and offline fallback).

- **13 Data used and interface:**  
  100% synthetic dataset (citizens `CIT-101..106`, synthetic PDS/Agri/Revenue states, zero real PII or API keys); Web app (`/citizen`, `/assisted`, `/officer`), simulated SMS/IVR feature-phone UI, and TrueForge MCP server.
