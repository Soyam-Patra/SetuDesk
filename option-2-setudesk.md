# Option 2: `SetuDesk` — Voice-First, Offline-Sync Citizen Grievance & Benefit Router

- **Track:** Web2 · AI for Bharat *(In association with TrueFoundry & CSM Technologies)*
- **Sub-Track:** `01 Governance & Public Services` *(can also fit `02 Healthcare, Education & Rural Livelihoods`)*
- **Prize / Perks:** ₹30,000 + PPIs with CSM Technologies / TrueFoundry + AI model credits
- **Verdict:** **Best GovTech / Sponsor-Fit choice** — aligns directly with Bhubaneswar-based **CSM Technologies** (builders of state e-governance portals like GO-SUGAM), as long as you build real offline/voice/interop instead of a "Hindi web form."

---

## 1. One-Line Pitch
A multilingual voice, SMS/IVR, and CSC-assisted citizen service desk that routes grievances across departments, verifies eligibility automatically via state registry APIs with explicit consent (zero document uploads), syncs cleanly over weak 2G networks, and keeps a human Block Officer in control of final decisions.

## 2. The Real Problem ("Last User in the Line")
Rural citizens, daily-wage earners, and farmers lose days of wages and travel money visiting Block Offices because digital portals require PDF uploads, stable 4G, English/complex forms, and guessing which department handles their complaint.

## 3. Step-by-Step User Journey (Citizen + Officer)
1. **First Contact (Inclusive Access):** Citizen sends a short voice note (Odia/Hindi/regional), calls an IVR/missed-call flow on a feature phone, or visits a village CSC operator (**Assisted Mode**).
2. **Explicit Consent *(Compulsory)*:** System plays/displays a 1-sentence local-language consent check (*"Allow checking your Ration/Land eligibility once for Ticket #104?"*). Citizen confirms via voice/DTMF `1` (or revokes anytime via `STOP <RefID>`).
3. **Zero-Paperwork Verification (Interoperability):** Agent queries simulated state APIs (DigiLocker / Ration / Land Record / Scholarship MCP) instead of asking for uploaded PDFs.
4. **Offline-First Sync:** If 2G drops at a CSC kiosk or village edge, requests queue locally (SQLite/IndexedDB or compressed `<160-char` SMS packet with idempotency key) and auto-sync without duplicates.
5. **Smart Routing + Officer Oversight:** Agent classifies department, attaches verified eligibility flags + audit trail, and pauses for the **Block/Nodal Officer** to approve cross-department escalations or benefit sanctions (AI **never auto-rejects**).
6. **Live Citizen Status:** Citizen gets a plain-language SMS + audio readout with ticket status and SLA countdown.

## 4. All 6 Pillars (Where Applied + Why Solution Fails Without It)
| Pillar | Where in Journey | Why Solution Fails Without It |
| :--- | :--- | :--- |
| **1. Privacy & Consent *(Compulsory)*** | Before registry lookup & inside Officer view | Citizens share sensitive IDs without understanding scope; officers see raw PII instead of scoped verification flags. |
| **2. Inclusive Access** | Step 1 intake & Step 6 status (Voice, DTMF, Assisted Mode) | Low-literacy, non-English, or disabled users drop off at text-only forms. |
| **3. Low-bandwidth & Offline** | Local CSC queue + SMS fallback during weak/zero 2G | Network drops wipe mid-form submissions or create duplicate tickets on retry. |
| **4. Interoperability** | Backend registry check (Ration/Land/Scholarship mock APIs) | Asking citizens to scan & upload paper certificates recreates the exact exclusion barrier of current portals. |
| **5. Auditability & Human Oversight** | Decision log + Citizen SMS tracker + Officer approval queue | Unchecked AI misroutes or auto-rejects valid welfare claims with zero accountability. |
| **6. Scale & Operations** | Edge queue + cached lookups + 1-district rollout model | Live LLM calls on every static rule exhaust budget and fail at peak block-level load. |

## 5. Top 3 Failure Modes (Tie-Breaker Criterion = 20 pts!)
1. **State Registry API Down:** Issues provisional queue token, saves consent state, auto-retries verification in background, and alerts CSC operator—zero lost citizen requests.
2. **Noisy Rural Audio / Low ASR Confidence (`< 0.65`):** Does not guess department; immediately falls back to 3-button DTMF IVR confirmation or routes to **CSC Assisted Mode**.
3. **Cross-Department Ambiguity** *(e.g., flooded farm = Agri vs Revenue)*: Routes to District Nodal Triage Queue for human officer assignment instead of misfiling.

## 6. Round 1 Prototype & 3-Min Demo Plan
- **Stack:** TrueForge (optional, great bonus with TrueFoundry!) or FastAPI + Next.js (Citizen Voice/SMS simulator + Officer Dashboard) + SQLite offline queue + Indic speech/text model (free-tier Gemini/Whisper/Sarvam/Indic-TTS) + simulated DigiLocker/Agri APIs.
- **3-Min Demo Video Must Show:** **One complete citizen-to-officer journey** (regional voice/assisted intake -> consent -> API check -> officer approval -> SMS status) **AND one failure path** (simulated offline/API drop recovering cleanly on sync).
- **Round 1 Files:** Pitch Deck PDF (≤10 slides) + 1-page `AgentCard_<TeamName>.pdf` (13 fields) + ≤3-min Demo Video + Public GitHub Repo with README.
