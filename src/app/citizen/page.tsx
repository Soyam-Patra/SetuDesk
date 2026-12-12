"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Mic,
  MicOff,
  Phone,
  Search,
  ShieldAlert,
  Volume2,
} from "lucide-react";
import {
  DEPARTMENT_NAMES,
  LANGUAGE_LABELS,
  SAMPLE_VOICE_PRESETS,
  STATUS_COPY,
  getConsentPrompt,
} from "@/lib/i18n";
import { SYNTHETIC_CITIZENS } from "@/lib/synthetic-registries";
import {
  makeClientRequestId,
  speakLocalText,
  statusBadgeStyle,
} from "@/lib/client-utils";
import type {
  ConsentRecord,
  LanguageCode,
  SmsOutboxRecord,
  TicketRecord,
} from "@/lib/types";

type SpeechRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult:
    | ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export default function CitizenPage() {
  const [tab, setTab] = useState<"new" | "track">("new");
  const [phoneMode, setPhoneMode] = useState(false);
  const [language, setLanguage] = useState<LanguageCode>("or");
  const [citizenRef, setCitizenRef] = useState("CIT-101");
  const [queryText, setQueryText] = useState("");
  const [dtmfChoice, setDtmfChoice] = useState<"1" | "2" | "3" | undefined>();
  const [isListening, setIsListening] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  const [step, setStep] = useState<"write" | "consent" | "done">("write");
  const [activeTicket, setActiveTicket] = useState<TicketRecord | null>(null);
  const [consent, setConsent] = useState<ConsentRecord | null>(null);
  const [recommendedScopes, setRecommendedScopes] = useState<string[]>([
    "PDS_STATUS",
  ]);
  const [smsList, setSmsList] = useState<SmsOutboxRecord[]>([]);

  const [lookupId, setLookupId] = useState("");
  const [recentTickets, setRecentTickets] = useState<TicketRecord[]>([]);

  const recognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(
    null
  );

  async function loadRecent() {
    try {
      const res = await fetch("/api/status");
      if (!res.ok) return;
      const data = await res.json();
      setRecentTickets((data.tickets ?? []).slice(0, 5));
    } catch {
      // ignore transient errors
    }
  }

  async function loadTicket(ticketId: string) {
    try {
      const res = await fetch(
        `/api/status?ticketId=${encodeURIComponent(ticketId)}`
      );
      const data = await res.json();
      if (!res.ok || !data.ticket) {
        setErrorMsg(`No request found with ID "${ticketId}".`);
        return;
      }
      setErrorMsg(null);
      setActiveTicket(data.ticket);
      setConsent(data.consent ?? null);
      setSmsList(data.smsOutbox ?? []);
    } catch {
      setErrorMsg("Could not check status right now.");
    }
  }

  useEffect(() => {
    loadRecent();
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "track") {
        setTab("track");
      }
    }
  }, []);

  function startVoiceCapture() {
    setErrorMsg(null);
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) {
      setNoticeMsg(
        "Voice mic needs Chrome or Edge. Pick an example below or type your issue."
      );
      return;
    }
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }
    const rec = new Rec();
    rec.lang =
      language === "hi" ? "hi-IN" : language === "or" ? "or-IN" : "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? "";
      if (transcript) {
        setQueryText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => {
      setIsListening(false);
      setNoticeMsg("Could not hear microphone — try typing or an example.");
    };
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  }

  async function handleIntakeSubmit() {
    if (!queryText.trim()) {
      setErrorMsg("Please write or speak your issue first.");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientRequestId: makeClientRequestId(),
          citizenRef,
          language,
          channel: phoneMode ? "sms_ivr" : "voice",
          rawQuery: queryText,
          consentGranted: false,
          dtmfChoice,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Could not submit your request.");
        return;
      }
      setRecommendedScopes(data.recommendedScopes ?? [data.ticket.department]);
      await loadTicket(data.ticket.id);
      await loadRecent();
      setStep("consent");
    } catch {
      setErrorMsg("Network unreachable. Try CSC Kiosk for offline mode.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConsentGrant(dtmfOverride?: "1" | "2" | "3") {
    if (!activeTicket) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: activeTicket.id,
          action: "grant",
          method: phoneMode || dtmfOverride ? "dtmf_1" : "voice_confirm",
          scopes: recommendedScopes,
          dtmfDepartmentOverride: dtmfOverride,
        }),
      });
      if (!res.ok) {
        setErrorMsg("Could not verify right now.");
        return;
      }
      await loadTicket(activeTicket.id);
      await loadRecent();
      setStep("done");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleWithdrawConsent() {
    if (!activeTicket) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ smsCommand: `STOP ${activeTicket.id}` }),
      });
      if (res.ok) {
        await loadTicket(activeTicket.id);
        await loadRecent();
        setNoticeMsg("Permission withdrawn. Checked records have been removed.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function resetNewFlow() {
    setQueryText("");
    setDtmfChoice(undefined);
    setActiveTicket(null);
    setConsent(null);
    setErrorMsg(null);
    setNoticeMsg(null);
    setStep("write");
  }

  const currentLang = activeTicket?.language ?? language;

  return (
    <div className="mx-auto max-w-xl space-y-5">
      {/* Simple Top Toggle */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-[#1b365d]">
          Citizen Helpdesk
        </h1>
        <div
          role="tablist"
          className="inline-flex rounded-md border-[1.5px] border-[#1b365d] bg-[#ede5d4] p-1 text-xs font-bold"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "new"}
            onClick={() => {
              setTab("new");
              setErrorMsg(null);
              setNoticeMsg(null);
            }}
            className={`rounded px-3 py-1.5 transition ${
              tab === "new"
                ? "bg-[#1b365d] text-[#fffdf8]"
                : "text-[#1b365d] hover:bg-[#fffdf8]/70"
            }`}
          >
            New Grievance
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "track"}
            onClick={() => {
              setTab("track");
              setErrorMsg(null);
              setNoticeMsg(null);
              if (!activeTicket && recentTickets.length > 0) {
                loadTicket(recentTickets[0].id);
              }
            }}
            className={`rounded px-3 py-1.5 transition ${
              tab === "track"
                ? "bg-[#1b365d] text-[#fffdf8]"
                : "text-[#1b365d] hover:bg-[#fffdf8]/70"
            }`}
          >
            Check Status
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-md border-[1.5px] border-[#9f1239] bg-[#fbe9ee] px-4 py-3 text-sm font-semibold text-[#881337]"
        >
          {errorMsg}
        </div>
      )}
      {noticeMsg && (
        <div
          role="status"
          className="rounded-md border-[1.5px] border-[#1f6b4e] bg-[#e6f3ed] px-4 py-3 text-sm font-semibold text-[#17543d]"
        >
          {noticeMsg}
        </div>
      )}

      {/* TAB 1: Guided 3-Step New Grievance */}
      {tab === "new" && (
        <div className="passbook-sheet rounded-lg p-5 sm:p-7">
          {step === "write" && (
            <div className="space-y-5">
              {/* Language + Name */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <span className="text-xs font-bold text-[#3c5477]">
                    Language
                  </span>
                  <div className="mt-1.5 flex gap-1.5">
                    {(["or", "hi", "en"] as LanguageCode[]).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setLanguage(code)}
                        className={`rounded border px-2.5 py-1.5 text-xs font-bold transition ${
                          language === code
                            ? "border-[#1b365d] bg-[#1b365d] text-[#fffdf8]"
                            : "border-[#c9bea8] bg-[#faf5e8] text-[#1b365d] hover:border-[#1b365d]"
                        }`}
                      >
                        {LANGUAGE_LABELS[code].split(" ")[0]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="citizen-name-select"
                    className="block text-xs font-bold text-[#3c5477]"
                  >
                    Your Name
                  </label>
                  <select
                    id="citizen-name-select"
                    value={citizenRef}
                    onChange={(e) => setCitizenRef(e.target.value)}
                    className="mt-1.5 w-full rounded border-[1.5px] border-[#1b365d] bg-[#fffdf8] px-3 py-1.5 text-sm font-semibold text-[#1b365d]"
                  >
                    {SYNTHETIC_CITIZENS.map((c) => (
                      <option key={c.citizenRef} value={c.citizenRef}>
                        {c.name} ({c.district})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Main Issue Box */}
              {!phoneMode ? (
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="grievance-text"
                      className="text-xs font-bold text-[#3c5477]"
                    >
                      What problem are you facing?
                    </label>
                    <button
                      type="button"
                      onClick={startVoiceCapture}
                      className={`inline-flex items-center gap-1.5 rounded border px-3 py-1 text-xs font-bold transition ${
                        isListening
                          ? "border-[#9f1239] bg-[#b83a24] text-[#fffdf8] animate-pulse"
                          : "border-[#1b365d] bg-[#ede5d4] text-[#1b365d] hover:bg-[#e3d7be]"
                      }`}
                    >
                      {isListening ? (
                        <>
                          <MicOff className="h-3.5 w-3.5" /> Stop
                        </>
                      ) : (
                        <>
                          <Mic className="h-3.5 w-3.5" /> Speak
                        </>
                      )}
                    </button>
                  </div>

                  <textarea
                    id="grievance-text"
                    rows={4}
                    value={queryText}
                    onChange={(e) => setQueryText(e.target.value)}
                    placeholder="Example: Ration rice denied this month, or crop damaged by rain..."
                    className="mt-2 w-full rounded border-[1.5px] border-[#1b365d] bg-[#fffdf8] p-3 text-sm leading-relaxed text-[#1b365d] placeholder:text-[#657c9c]"
                  />

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-[#3c5477]">
                      Examples:
                    </span>
                    {SAMPLE_VOICE_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setLanguage(p.language);
                          setCitizenRef(p.citizenRef);
                          setQueryText(p.query);
                          setDtmfChoice(undefined);
                        }}
                        className="rounded border border-[#c9bea8] bg-[#faf5e8] px-2.5 py-1 text-xs font-semibold text-[#1b365d] hover:border-[#1b365d]"
                      >
                        {p.tag}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* Optional Simple 2G Keypad View */
                <div className="mx-auto max-w-xs space-y-3 rounded-xl border-2 border-[#1b365d] bg-[#162230] p-4 text-[#fffdf8]">
                  <div className="font-mono-code text-xs text-[#f7d154]">
                    2G SMS / KEYPAD MODE (MAX 160 CHARS)
                  </div>
                  <textarea
                    rows={3}
                    maxLength={160}
                    value={queryText}
                    onChange={(e) => setQueryText(e.target.value)}
                    placeholder="Type short SMS..."
                    className="w-full rounded border border-[#2e6b54] bg-[#0e241c] p-2.5 font-mono-code text-xs text-[#a8f0c8]"
                  />
                  <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
                    {[
                      { key: "1" as const, label: "1 · Ration" },
                      { key: "2" as const, label: "2 · Farmer" },
                      { key: "3" as const, label: "3 · Cert" },
                    ].map((b) => (
                      <button
                        key={b.key}
                        type="button"
                        onClick={() => setDtmfChoice(b.key)}
                        className={`rounded py-2 ${
                          dtmfChoice === b.key
                            ? "bg-[#f7d154] text-[#162230]"
                            : "bg-[#223347] text-[#fffdf8]"
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={handleIntakeSubmit}
                className="w-full rounded-md bg-[#b83a24] px-4 py-3 text-sm font-bold text-[#fffdf8] transition hover:bg-[#9c2f1c] disabled:opacity-50"
              >
                {submitting ? "Checking..." : "Continue"}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() =>
                    setPhoneMode((v) => {
                      if (v) setDtmfChoice(undefined);
                      return !v;
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3c5477] underline underline-offset-4 hover:text-[#1b365d]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {phoneMode
                    ? "Switch back to Voice / Text"
                    : "Use 2G Basic Phone (SMS / Keypad) Mode"}
                </button>
              </div>
            </div>
          )}

          {step === "consent" && activeTicket && (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => setStep("write")}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#3c5477] hover:text-[#1b365d]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Edit Request
              </button>

              <div>
                <div className="text-xs font-bold text-[#3c5477]">
                  Step 2 · Confirm Permission ({activeTicket.id})
                </div>
                <h2 className="font-display mt-1 text-xl font-bold text-[#1b365d]">
                  {DEPARTMENT_NAMES[activeTicket.department][currentLang]}
                </h2>
              </div>

              {activeTicket.status === "NEEDS_CLARIFICATION" ? (
                <div className="space-y-3 rounded border-[1.5px] border-[#6b2f6e] bg-[#f6ebf7] p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#58225b]">
                    <ShieldAlert className="h-4 w-4" />
                    We could not hear clearly — which department is this for?
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={() => handleConsentGrant("1")}
                      className="rounded bg-[#58225b] px-3 py-2.5 text-xs font-bold text-[#fffdf8]"
                    >
                      1 · Ration / PDS
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConsentGrant("2")}
                      className="rounded bg-[#58225b] px-3 py-2.5 text-xs font-bold text-[#fffdf8]"
                    >
                      2 · Farmer Relief
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConsentGrant("3")}
                      className="rounded bg-[#58225b] px-3 py-2.5 text-xs font-bold text-[#fffdf8]"
                    >
                      3 · Certificate
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 rounded border-2 border-dashed border-[#b83a24] bg-[#faf5e8] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm leading-relaxed text-[#1b365d]">
                      {getConsentPrompt(
                        currentLang,
                        recommendedScopes,
                        activeTicket.id
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        speakLocalText(
                          getConsentPrompt(
                            currentLang,
                            recommendedScopes,
                            activeTicket.id
                          ),
                          currentLang
                        )
                      }
                      className="inline-flex shrink-0 items-center gap-1 rounded border border-[#1b365d] bg-[#fffdf8] px-2.5 py-1 text-xs font-bold text-[#1b365d]"
                    >
                      <Volume2 className="h-3.5 w-3.5" /> Listen
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleConsentGrant()}
                    className="w-full rounded-md bg-[#1f6b4e] px-4 py-3 text-sm font-bold text-[#fffdf8] transition hover:bg-[#17543d] disabled:opacity-50"
                  >
                    {submitting
                      ? "Verifying..."
                      : "Yes, Check Records & Send to Officer"}
                  </button>
                </div>
              )}
            </div>
          )}

          {step === "done" && activeTicket && (
            <ReceiptCard
              ticket={activeTicket}
              consent={consent}
              sms={smsList[0]}
              submitting={submitting}
              onWithdraw={handleWithdrawConsent}
              onNew={resetNewFlow}
            />
          )}
        </div>
      )}

      {/* TAB 2: Simple Status Tracker */}
      {tab === "track" && (
        <div className="passbook-sheet space-y-5 rounded-lg p-5 sm:p-7">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (lookupId.trim()) loadTicket(lookupId.trim().toUpperCase());
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Enter Ticket ID (e.g. SD-2026-1001)"
              className="flex-1 rounded border-[1.5px] border-[#1b365d] bg-[#fffdf8] px-3 py-2 text-sm text-[#1b365d]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#1b365d] px-4 py-2 text-sm font-bold text-[#fffdf8] hover:bg-[#13263a]"
            >
              <Search className="h-4 w-4" /> Check
            </button>
          </form>

          {recentTickets.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[#3c5477]">
                Recent:
              </span>
              {recentTickets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setLookupId(t.id);
                    loadTicket(t.id);
                  }}
                  className={`rounded border px-2 py-1 text-xs font-semibold ${
                    activeTicket?.id === t.id
                      ? "border-[#1b365d] bg-[#1b365d] text-[#fffdf8]"
                      : "border-[#c9bea8] bg-[#faf5e8] text-[#1b365d]"
                  }`}
                >
                  {t.id}
                </button>
              ))}
            </div>
          )}

          {activeTicket && (
            <ReceiptCard
              ticket={activeTicket}
              consent={consent}
              sms={smsList[0]}
              submitting={submitting}
              onWithdraw={handleWithdrawConsent}
            />
          )}
        </div>
      )}
    </div>
  );
}

function ReceiptCard({
  ticket,
  consent,
  sms,
  submitting,
  onWithdraw,
  onNew,
}: {
  ticket: TicketRecord;
  consent: ConsentRecord | null;
  sms?: SmsOutboxRecord;
  submitting: boolean;
  onWithdraw: () => void;
  onNew?: () => void;
}) {
  const lang = ticket.language;

  return (
    <div className="space-y-4 border-t border-[#c9bea8] pt-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="font-mono-code text-xs font-bold text-[#3c5477]">
            {ticket.id} · {ticket.citizen_name}
          </div>
          <h2 className="font-display text-lg font-bold text-[#1b365d]">
            {DEPARTMENT_NAMES[ticket.department][lang]}
          </h2>
        </div>
        <span
          className={`passbook-stamp rounded px-2.5 py-1 text-xs font-bold ${statusBadgeStyle(
            ticket.status
          )}`}
        >
          {ticket.status.replace("_", " ")}
        </span>
      </div>

      <div className="flex items-start justify-between gap-3 rounded border border-[#c9bea8] bg-[#faf5e8] p-3.5">
        <p className="text-sm font-semibold text-[#1b365d]">
          {STATUS_COPY[ticket.status][lang]}
        </p>
        <button
          type="button"
          onClick={() => speakLocalText(STATUS_COPY[ticket.status][lang], lang)}
          className="inline-flex shrink-0 items-center gap-1 rounded border border-[#1b365d] bg-[#fffdf8] px-2.5 py-1 text-xs font-bold text-[#1b365d]"
        >
          <Volume2 className="h-3.5 w-3.5" /> Listen
        </button>
      </div>

      {ticket.verification_badges.length > 0 && (
        <div className="space-y-1.5">
          {ticket.verification_badges.map((b, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded border border-[#1f6b4e] bg-[#e6f3ed] p-2.5 text-xs text-[#17543d]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <strong>{b.label}:</strong> {b.maskedDetail}
              </div>
            </div>
          ))}
        </div>
      )}

      {ticket.officer_notes && (
        <div className="rounded border border-[#1b365d] bg-[#e9eff6] p-3 text-xs text-[#1b365d]">
          <strong>Officer Update:</strong> {ticket.officer_notes}
        </div>
      )}

      {sms && (
        <p className="font-mono-code text-xs text-[#3c5477]">
          SMS Sent: &ldquo;{sms.message}&rdquo;
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        {onNew ? (
          <button
            type="button"
            onClick={onNew}
            className="rounded-md bg-[#1b365d] px-4 py-2 text-xs font-bold text-[#fffdf8] hover:bg-[#13263a]"
          >
            Submit Another Request
          </button>
        ) : (
          <span />
        )}

        {consent && !consent.withdrawn_at && (
          <button
            type="button"
            disabled={submitting}
            onClick={onWithdraw}
            className="text-xs font-bold text-[#9f1239] underline underline-offset-4 hover:text-[#881337]"
          >
            Withdraw Permission (STOP {ticket.id})
          </button>
        )}
      </div>
    </div>
  );
}
