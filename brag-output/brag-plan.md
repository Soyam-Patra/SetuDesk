# SetuDesk — 45s Launch Video Plan (`/brag-slim`)

- **Angle:** Show the actual working SetuDesk product across its real citizen, offline CSC kiosk, and separate Officer Admin experiences—proving zero document uploads, revocable consent, and 2G offline resilience.
- **Tone:** `polished` — warm, trustworthy, restrained editorial pacing anchored on the Post Passbook visual identity.
- **Target Duration & Format:** `45.0s` (`1350` frames at `30 fps`), `1920×1080` landscape (`h264` + `aac`).
- **Tempo & Beat Grid:** `100 BPM` (`1 beat = 0.60s = 18 frames`, `1 bar = 2.40s = 72 frames`). All scene transitions fall cleanly on bar/beat boundaries, with a warm acoustic-style plucked/pad chord bed (`F major / C / Dm / Bb`) and soft wood/paper click accents tucked gently under the voiceover.
- **Visual Identity (from `DESIGN.md` & `src/app/globals.css`):**
  - Rag paper ground `#f6f1e6`, sheet `#fffdf8`, ledger `#ede5d4`, vermilion `#b83a24`, carbon blue `#1b365d`, forest green `#1f6b4e`.
  - Self-hosted fonts from `public/fonts/`: `Bitter`, `Public Sans`, `Spline Sans Mono`.
  - **Privacy / Synthetic Stand-ins:** All shown citizen names (`Asha Devi`, `Demo Citizen 01`) and ticket IDs (`SD-2026-DEMO`, `SD-2026-1042`) are fictional placeholder stand-ins rather than database exports.

## Scene-by-Scene Storyboard (Sum = 45.0s)

1. **Hook (`0.0s – 4.8s` · 2 bars · Frames `0–144`):**  
   Warm rag-paper passbook canvas. Bold `Bitter` headline appears phrase by phrase: *"A dropped 2G signal shouldn't cost a citizen three days' wages."* Vermilion passbook stamp settles below: `NO PDF SCANS · NO LOST FORMS`.
2. **Reveal — Home Entry (`4.8s – 12.0s` · 3 bars · Frames `144–360`):**  
   Dip through `#f6f1e6` into the real SetuDesk vermilion header (`Home · File Grievance · CSC Kiosk`) and central passbook entry card (*"Need help with ration, farmer relief, or a certificate?"*). Animated cursor glides to **`File a Grievance`** and clicks it.
3. **Highlight 1 — Citizen Helpdesk, 2G Keypad & DPDP Consent (`12.0s – 24.0s` · 5 bars · Frames `360–720`):**  
   Switches cleanly to the single-column `Citizen Helpdesk`: selects `ଓଡ଼ିଆ` / `हिन्दी`, enters a ration grievance, briefly previews the optional `2G SMS / Keypad` mode (`1 · Ration`), clicks **`Continue`**, then in Step 2 clicks **`Yes, Check Records & Send to Officer`**. The green **`PDS Ration Eligibility: Active PHH Card`** verification stamp snaps onto the receipt (`zero uploaded PDFs`).
4. **Highlight 2 — Offline CSC Kiosk & Deduplication (`24.0s – 33.6s` · 4 bars · Frames `720–1008`):**  
   Transitions to **`CSC Village Kiosk`**: **`Offline Mode`** toggles crimson, operator selects **`Farmer Relief`** and taps **`Save Offline on This Device`**. Entry queues in **`Saved Offline (1 waiting)`**, switches back to **`Online`**, and **`Send Saved Requests`** confirms **`Sent 1 new · 0 duplicates`**.
5. **Highlight 3 — Separate Officer Admin Portal (`33.6s – 40.8s` · 3 bars · Frames `1008–1224`):**  
   Switches to the distinct deep-navy **`Officer Admin`** header and `Officer Approval Inbox`. Officer selects `Asha Devi · SD-2026-DEMO`, inspects masked eligibility checkmarks, and clicks **`Approve & Forward`**—stamping **`APPROVED ROUTED`** while `Registry Outage (503)` / `Noisy Audio` controls sit neatly collapsed below.
6. **Punchline / Outro (`40.8s – 45.0s` · 1.75 bars · Frames `1224–1350`):**  
   SetuDesk passbook emblem + `Bitter` lockup: **"Consent first. Zero lost requests."** Subtitle: `Odia · Hindi · English · Stop anytime via STOP <ID>`.
