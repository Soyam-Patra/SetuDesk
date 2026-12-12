# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary Citizens ("Last User in the Line"):** Rural and semi-urban citizens, marginal farmers, and daily-wage workers across India using basic 2G/feature phones, speaking Odia, Hindi, or English, or seeking help through village Common Service Centres (CSCs).
- **CSC Village Operators:** Assisted-mode operators submitting grievances on behalf of citizens with low literacy, visual/motor impairments, or intermittent 2G connectivity.
- **Block & District Nodal Officers:** Government officers reviewing triaged grievances, checking masked eligibility flags, resolving cross-department conflicts, and executing final routing/resolution approvals.
- **Hackathon Evaluators (Entry Hub):** Technical and gov-tech judges evaluating the Unified Civic Hub, live failure-drill resilience, and zero-paperwork workflow.

## Product Purpose

SetuDesk eliminates wasted workdays, middlemen fees, and silent 2G form failures in public service delivery. It routes multilingual citizen grievances across three core domains (Food & PDS, Agriculture & Farmer Welfare, Revenue & Certificates), verifies eligibility automatically via consent-gated state APIs without paper uploads, preserves offline requests without duplicates, and enforces human officer oversight.

## Positioning

Unlike standard digital portals that merely move paper forms online, SetuDesk operates with zero PDF document uploads, explicit DPDP consent & `STOP <TicketID>` revocation, browser IndexedDB UUID-idempotent offline sync, and live failure-drill recovery (503 API provisional fallback, `<0.65` low-confidence DTMF confirmation, and multi-department nodal escalation).

## Operating Context

- **Routes:** `/` (Unified Civic Hub), `/citizen` (Voice, 2G SMS/IVR simulator, Consent Gate, Status), `/assisted` (CSC high-contrast offline kiosk), `/officer` (Human approval queue, audit trail, failure-drill toggles).
- **State-Neutral India Scope:** Keeps Odia, Hindi, and English support alongside the synthetic Khordha district pilot metrics (`<₹0.05/ticket`), adaptable across Indian states.
- **Companion Integrations:** Local SQLite store (`data/setudesk.db`), optional free-tier Gemini 2.5 Flash / Groq Llama & Whisper STT, and TrueForge MCP server (`mcp/server.mjs` + `skills/setudesk-triage/SKILL.md`).

## Capabilities and Constraints

- **Preserved Functionality:** All existing API contracts (`/api/intake`, `/api/sync`, `/api/consent`, `/api/status`, `/api/officer`, `/api/failures`, `/api/transcribe`), SQLite persistence, IndexedDB queue, Web Speech API + TTS readout, and 3 live failure toggles must remain intact and functional.
- **Ground Rules:** 100% synthetic data (`CIT-101`..`CIT-106`), zero raw Aadhaar/bank exposure in Officer views, zero committed API keys, free-tier compatible.

## Brand Commitments

- **Name:** `SetuDesk` (Code Relay 5.0 · Web2 Track · AI for Bharat).
- **Voice:** Clear, trustworthy civic utility — plain, direct local-language citizen copy and crisp, accountable institutional language for officers.

## Evidence on Hand

- Working Next.js 15 application in `d:\agenticx` with live SQLite persistence, synthetic registries, and verified API/MCP end-to-end flows.
- `submission/agent-card-draft.md` and `submission/pitch-deck-guide.md`.

## Product Principles

- **Consent Before Lookup:** Never query citizen registries without explicit, revocable permission.
- **Zero Lost Requests:** Intermittent 2G networks and slow state APIs degrade into safe queues, never silent errors.
- **Human Judgment Over Blind Automation:** AI triages and summarizes; human officers approve or resolve irreversible civic actions.
- **Accessibility Without Compromise:** Voice, basic-phone SMS/IVR, and high-contrast CSC assisted modes carry equal capability.

## Accessibility & Inclusion

- Supports `or` (Odia), `hi` (Hindi), and `en` (English) copy with browser TTS audio readouts.
- Dedicated high-contrast, large-tap-target CSC Assisted Mode for low-literacy and visually/motor-impaired users.
- Interactive `<160-char` SMS and `1/2/3` DTMF keypad fallback for feature-phone parity.
