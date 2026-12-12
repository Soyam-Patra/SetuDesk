# Official Pitch Deck Blueprint (9 Slides · Max 10 Slides · Max 10 MB)

Use your official Unstop PPT template (`IDEA SUBMISSION · ROUND 1`) and include every required **AI for Bharat** section cleanly within 9 slides:

1. **Slide 1 — Cover (`YOUR IDEA`):**  
   `SetuDesk` · Domain: `Web2` · Track: `AI for Bharat (01 Governance & Public Services)` · Team Name.

2. **Slide 2 — Problem & Last User (`01 Problem Statement`):**  
   - **Last User:** Rural citizen / marginal farmer on a 2G/basic phone speaking Odia/Hindi or visiting a village CSC.  
   - **What They Lose:** 2–5 workdays & ₹300–₹1,200 on middlemen/cybercafes because portals demand scanned PDFs, drop mid-submit on 2G, and offer zero clear status.

3. **Slide 3 — Product Idea & Services (`02 Product Idea`):**  
   - 1-line pitch + **3 Focused Services** (PDS/Ration, Farmer Crop Relief, Revenue/Certificates) + **4 Core Features** (Voice/SMS Intake, DPDP Consent Gate, Offline IndexedDB Queue, Officer Oversight Console).

4. **Slide 4 — User Journey (Citizen + Officer Steps):**  
   - Step-by-step diagram: `Voice/SMS/CSC Assisted -> Local Consent Prompt -> Interop API Check (Zero PDFs) / Offline Queue -> Officer Approval Gate -> SMS + Audio Status & STOP Withdrawal`.

5. **Slide 5 — Pillar Map (All 6 Pillars: Where Applied + Why Solution Fails Without It):**  
   - Copy the exact 6-row table from `setudesk-plan.md` / `Agent Card Field 06` (highlight **Privacy & Consent** as Compulsory, zero name-dropping).

6. **Slide 6 — Failure Drill (3 Live Failure Modes — 20-Pt Tie-Breaker!):**  
   - Show exact triggers & recovery: (1) Registry API 503 -> `PENDING_VERIFICATION` auto-retry; (2) Noisy Audio `<0.65` -> `1/2/3` DTMF / CSC fallback; (3) Multi-Dept Conflict -> Nodal Officer exception queue.

7. **Slide 7 — How Unique Is It? (`03 How Unique Is It?`):**  
   - Contrast existing portals (web forms + PDF uploads + silent drops) vs `SetuDesk` (zero-upload MCP interop + UUID idempotent offline sync + DPDP `STOP` scrubbing + live failure guards).

8. **Slide 8 — Architecture, Tech Stack & Feasibility (`04 Tech Stack`):**  
   - 2-layer architecture diagram (`Next.js + IndexedDB` -> `Triage Router + Consent + TrueForge MCP/Skill` -> `SQLite + Simulated PDS/Agri/Revenue APIs`), free-tier models (`Gemini Flash / Groq + deterministic pre-filter`), `<₹0.05/req` cost, **Khordha District Rollout Plan** (`~10k req/day`, 4 CSC blocks first -> state scale).

9. **Slide 9 — Team Members & Prototype Links:**  
   - Team details + GitHub Repo link + ≤3-min Demo Video link (showing 1 complete journey + 1 failure path).
