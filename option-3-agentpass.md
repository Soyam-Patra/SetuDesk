# Option 3: `AgentPass` — Verifiable Identity & Spending-Capped Micro-Payments for AI Agents

- **Track:** Web3 · AI × Web3 *(In association with Soulverse)*
- **Sub-Track:** `01 Identity for AI Agents` *(paired with `02 Autonomous Agent Payments`)*
- **Prize / Perks:** ₹40,000 + AI Credits / Swag *(Note: Unstop lists PPIs specifically for Web2 tracks)*
- **Verdict:** **Pick only if your team builds Web3/Solidity fast** and can integrate the Soulverse SDK from their Google Drive guide tonight without burning time debugging testnet tooling before tomorrow's deadline.

---

## 1. One-Line Pitch
A decentralized trust layer that gives any user's AI agent a scoped, instantly revocable Verifiable Credential (DID/VC) with onchain spending caps and mandatory human signature confirmation before executing payments or interacting with verified merchant/service agents.

## 2. The Real Problem
As AI agents begin booking services, buying APIs/data, and negotiating tasks for users, two trust failures break everything:
1. Giving an AI agent your raw wallet or full OAuth token gives it **unbounded permission** (no per-task cap, no expiry, no safe delegation).
2. Merchant/service endpoints cannot verify **which real human authorized the agent** without forcing full KYC or sharing raw personal data.

## 3. Step-by-Step Flow
1. **User Onboarding (Simple Web3 UX):** User creates/connects a Soulverse-backed Decentralized Identity (DID) without raw seed-phrase friction.
2. **Scoped Agent Delegation:** User issues a **Verifiable Credential (VC)** to their AI Assistant Agent specifying exact bounds (e.g., *Role: Travel/API Procurement Agent · Max Spend: 10 Testnet USDC / 24h · Allowed Merchant DIDs only · Expiry: 48h*).
3. **Agent Discovery & Verification:** User's AI Agent discovers a service/merchant agent and presents its **Zero-Knowledge / Selective-Disclosure VC proof** (proving authorization and budget cap without leaking user PII).
4. **Merchant Mutual Check:** Merchant verifies the agent's VC against the onchain revocation registry and quotes an itemized action.
5. **Mandatory Human Confirmation:** Before any smart-contract escrow/transfer executes, the app pauses and pushes a clean human-readable approval card (`Pay 2.5 Testnet USDC to Verified Vendor X for Task Y?`).
6. **Onchain Settlement & Instant Kill-Switch:** On user confirmation, the smart contract enforces the cap and settles on testnet; user can **revoke the agent's VC onchain in 1 click** at any time.

## 4. Why AI + Blockchain + Identity Are All Essential (Not Bolted On)
- **Why Decentralized Identity (Soulverse / W3C DID & VC):** Third-party services can cryptographically verify *who delegated the agent* and *what limits apply* without calling a centralized permission database or exposing user identity.
- **Why Blockchain / Smart Contracts:** Enforces **non-custodial spending caps**, **escrow**, and **globally verifiable instant revocation**—if an agent goes rogue or is compromised, revoking its VC onchain blocks every merchant globally in one block.
- **Why AI:** Negotiates task requirements, compares quotes across verified service agents, and enforces semantic policy compliance before requesting human approval.

## 5. Judging Alignment (25 / 25 / 25 / 25 + Tie-Breaker)
- **Real problem (25):** Solves runaway agent spend and untrusted agent-to-merchant delegation.
- **Essential use of technology *(25 · Tie-breaker)*:** Cannot be replicated with a normal Web2 API key without centralized trust and PII leakage.
- **Usability & safety (25):** Zero seed-phrase UX for newcomers, strict daily/tx caps, **mandatory human approval on every fund transfer**, 1-click revocation.
- **Feasibility in 30 hours (25):** Single Solidity Delegation/Escrow contract on a fast EVM testnet (e.g., Base Sepolia / Polygon Amoy) + Soulverse SDK + Next.js dashboard + simple AI tool-calling agent.

## 6. Round 1 Prototype & Risk Check
- **Ground Rules:** Testnet tokens and synthetic data only; **never commit private keys, seed phrases, or API keys**; human must confirm any transaction moving funds.
- **Biggest Risk Before Dec 12:** Getting stuck on Soulverse's Google Drive SDK docs/testnet RPCs in <24 hours. **Rule of thumb:** Pull the Soulverse Drive guide first; if you can't issue + verify a test VC within 2 hours tonight, pivot immediately to **Option 1 (`ProcureGuard`)**.
- **Round 1 Files:** Pitch Deck PDF (using official template, declaring chain, smart contracts, first user, identity framework/credential standards) + Optional Working Prototype + GitHub Repo for bonus points.
