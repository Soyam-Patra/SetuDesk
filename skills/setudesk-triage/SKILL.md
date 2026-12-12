---
name: setudesk-triage
description: Consent-first multilingual citizen grievance triage and zero-paperwork registry verification rules for SetuDesk (AI for Bharat).
---

# SetuDesk Triage & Verification Skill

Follow these mandatory governance guardrails on every citizen request:

1. **Privacy & Consent First (Compulsory):**
   - Never call `verify_citizen_eligibility` before explicit consent (`voice_confirm`, `dtmf_1`, or `assisted_otp`) is recorded.
   - Expose **masked eligibility badges only** — never surface full phone numbers, Aadhaar IDs, or bank details.
   - Honor `STOP <TicketID>` immediately by scrubbing verification badges and halting officer routing.

2. **Zero Paperwork via Interoperability:**
   - Check only the department-scoped simulated state API (`PDS_RATION_API`, `AGRI_FARMER_API`, `REVENUE_DIGILOCKER_API`) rather than asking citizens to upload PDFs.

3. **Failure Handling Rules:**
   - **API Timeout / 503:** Never drop the request. Save a `PENDING_VERIFICATION` provisional ticket with active consent and auto-retry when connectivity recovers.
   - **Low ASR / Text Confidence (< 0.65):** Never guess a department. Trigger `NEEDS_CLARIFICATION` with `1 (PDS)`, `2 (Agri)`, `3 (Revenue)` confirmation or CSC Assisted Mode.
   - **Cross-Department Conflict:** Route to `MULTI_DEPT_CONFLICT` for District Nodal Officer assignment.

4. **Human Oversight:**
   - AI **never auto-rejects** a citizen or authorizes payouts. Always pause for human approval via `officer_approve_route`.
