"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  FileCheck2,
  Sprout,
  Utensils,
  Volume2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { getConsentPrompt, LANGUAGE_LABELS } from "@/lib/i18n";
import { SYNTHETIC_CITIZENS } from "@/lib/synthetic-registries";
import { makeClientRequestId, speakLocalText } from "@/lib/client-utils";
import {
  enqueueOfflineRequest,
  listOfflineQueue,
  removeOfflineRequests,
  type OfflineQueuedItem,
} from "@/lib/offline-queue";
import type { LanguageCode } from "@/lib/types";

interface SyncSummary {
  syncedCount: number;
  deduplicatedCount: number;
}

export default function AssistedPage() {
  const [highContrast, setHighContrast] = useState(false);
  const [offlineSimulated, setOfflineSimulated] = useState(false);
  const [language, setLanguage] = useState<LanguageCode>("or");
  const [citizenRef, setCitizenRef] = useState("CIT-103");
  const [serviceChoice, setServiceChoice] = useState<"1" | "2" | "3">("1");
  const [queryText, setQueryText] = useState(
    "PDS e-KYC pending & ration card blocked at village dealer."
  );
  const [consentChecked, setConsentChecked] = useState(true);
  const [queue, setQueue] = useState<OfflineQueuedItem[]>([]);
  const [lastSync, setLastSync] = useState<SyncSummary | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function refreshQueue() {
    setQueue(await listOfflineQueue());
  }

  useEffect(() => {
    refreshQueue();
    fetch("/api/failures")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.drills) {
          setOfflineSimulated(Boolean(data.drills.simulateOfflineDrop));
        }
      })
      .catch(() => {});
  }, []);

  async function toggleOfflineMode(nextOffline: boolean) {
    setOfflineSimulated(nextOffline);
    setStatusBanner(
      nextOffline
        ? "Offline mode ON — requests save safely on this device until internet returns."
        : "Back online — click Send Saved Requests below."
    );
    try {
      await fetch("/api/failures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ simulateOfflineDrop: nextOffline }),
      });
    } catch {
      // ignore if offline
    }
  }

  async function handleSubmit() {
    if (!consentChecked) {
      setStatusBanner("Please confirm the citizen gave permission first.");
      return;
    }
    if (!queryText.trim()) {
      setStatusBanner("Please write a short summary of the issue.");
      return;
    }
    setBusy(true);
    setStatusBanner(null);

    const item: OfflineQueuedItem = {
      clientRequestId: makeClientRequestId(),
      citizenRef,
      language,
      channel: "assisted_csc",
      rawQuery: queryText.trim(),
      consentGranted: true,
      consentMethod: "assisted_otp",
      dtmfChoice: serviceChoice,
      createdAt: new Date().toISOString(),
    };

    const browserOffline =
      typeof navigator !== "undefined" && navigator.onLine === false;

    if (offlineSimulated || browserOffline) {
      await enqueueOfflineRequest(item);
      await refreshQueue();
      setBusy(false);
      setStatusBanner("Saved on this device. Send it once internet is back.");
      return;
    }

    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      if (!res.ok) throw new Error("Network error");
      const data = await res.json();
      setStatusBanner(
        `Request ${data.ticket.id} sent to Officer (${data.ticket.status.replace("_", " ")}).`
      );
    } catch {
      await enqueueOfflineRequest(item);
      await refreshQueue();
      setStatusBanner("Internet dropped — saved safely on this device.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSyncNow(keepForDedupeTest = false) {
    if (queue.length === 0) return;
    setBusy(true);
    setStatusBanner(null);
    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: queue }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusBanner(data.error ?? "Still offline — saved items kept safe.");
        return;
      }
      setLastSync(data as SyncSummary);
      if (!keepForDedupeTest) {
        await removeOfflineRequests(queue.map((q) => q.clientRequestId));
        await refreshQueue();
      }
      setStatusBanner(
        `Sent ${data.syncedCount} request(s) (${data.deduplicatedCount} duplicate retry ignored).`
      );
    } finally {
      setBusy(false);
    }
  }

  const services = [
    {
      choice: "1" as const,
      title: "Ration / PDS",
      sample: "PDS e-KYC pending & ration card blocked at village dealer.",
      icon: Utensils,
    },
    {
      choice: "2" as const,
      title: "Farmer Relief",
      sample: "Kharif paddy crop loss due to flood, farmer relief unpaid.",
      icon: Sprout,
    },
    {
      choice: "3" as const,
      title: "Certificate",
      sample: "Income certificate & land RoR mutation pending over 15 days.",
      icon: FileCheck2,
    },
  ];

  return (
    <div
      className={`mx-auto max-w-xl space-y-5 ${
        highContrast ? "text-base sm:text-lg" : ""
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-bold text-[#1b365d]">
          CSC Village Kiosk
        </h1>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setHighContrast((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-md border-[1.5px] px-3 py-1.5 text-xs font-bold ${
              highContrast
                ? "border-[#f7d154] bg-[#0d1826] text-[#f7d154]"
                : "border-[#1b365d] bg-[#fffdf8] text-[#1b365d]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            {highContrast ? "Normal View" : "High Contrast"}
          </button>

          <button
            type="button"
            onClick={() => toggleOfflineMode(!offlineSimulated)}
            className={`inline-flex items-center gap-1.5 rounded-md border-[1.5px] px-3 py-1.5 text-xs font-bold ${
              offlineSimulated
                ? "border-[#9f1239] bg-[#b83a24] text-[#fffdf8]"
                : "border-[#1f6b4e] bg-[#1f6b4e] text-[#fffdf8]"
            }`}
          >
            {offlineSimulated ? (
              <>
                <WifiOff className="h-3.5 w-3.5" /> Offline Mode
              </>
            ) : (
              <>
                <Wifi className="h-3.5 w-3.5" /> Online
              </>
            )}
          </button>
        </div>
      </div>

      {statusBanner && (
        <div
          role="status"
          className="rounded-md border-[1.5px] border-[#9a5b13] bg-[#faf2de] px-4 py-3 text-sm font-semibold text-[#7c470b]"
        >
          {statusBanner}
        </div>
      )}

      <div
        className={`space-y-5 rounded-lg border-[1.5px] p-5 sm:p-7 ${
          highContrast
            ? "border-[#f7d154] bg-[#0d1826] text-[#fffdf8]"
            : "border-[#1b365d] bg-[#fffdf8] text-[#1b365d]"
        }`}
      >
        <div className="grid grid-cols-3 gap-2.5">
          {services.map((s) => {
            const active = serviceChoice === s.choice;
            return (
              <button
                key={s.choice}
                type="button"
                onClick={() => {
                  setServiceChoice(s.choice);
                  setQueryText(s.sample);
                }}
                className={`flex flex-col items-center gap-1.5 rounded-md border-[1.5px] p-3 text-center text-xs font-bold transition ${
                  active
                    ? highContrast
                      ? "border-[#f7d154] bg-[#f7d154] text-[#0d1826]"
                      : "border-[#b83a24] bg-[#fcedea] text-[#1b365d]"
                    : highContrast
                    ? "border-[#3b526e] bg-[#152336] text-[#fffdf8]"
                    : "border-[#c9bea8] bg-[#faf5e8] text-[#1b365d]"
                }`}
              >
                <s.icon className="h-5 w-5" />
                <span>{s.title}</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold opacity-80">
              Citizen Name
            </label>
            <select
              value={citizenRef}
              onChange={(e) => setCitizenRef(e.target.value)}
              className="mt-1.5 w-full rounded border-[1.5px] border-[#1b365d] bg-[#fffdf8] px-3 py-2 text-sm font-semibold text-[#1b365d]"
            >
              {SYNTHETIC_CITIZENS.map((c) => (
                <option key={c.citizenRef} value={c.citizenRef}>
                  {c.name} ({c.district})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold opacity-80">
              Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="mt-1.5 w-full rounded border-[1.5px] border-[#1b365d] bg-[#fffdf8] px-3 py-2 text-sm font-semibold text-[#1b365d]"
            >
              {(["or", "hi", "en"] as LanguageCode[]).map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_LABELS[code]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold opacity-80">
            Short Description
          </label>
          <textarea
            rows={3}
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            className="mt-1.5 w-full rounded border-[1.5px] border-[#1b365d] bg-[#fffdf8] p-3 text-sm text-[#1b365d]"
          />
        </div>

        <div className="space-y-2 rounded border border-dashed border-[#b83a24] bg-[#faf5e8] p-3.5 text-[#1b365d]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#b83a24]">
              Citizen Permission
            </span>
            <button
              type="button"
              onClick={() =>
                speakLocalText(
                  getConsentPrompt(language, ["ELIGIBILITY_CHECK"], "NEW-CSC"),
                  language
                )
              }
              className="inline-flex items-center gap-1 rounded border border-[#1b365d] bg-[#fffdf8] px-2 py-0.5 text-xs font-bold"
            >
              <Volume2 className="h-3 w-3" /> Read Aloud
            </button>
          </div>
          <label className="flex cursor-pointer items-start gap-2.5 text-xs font-medium">
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#b83a24]"
            />
            <span>
              Citizen heard the permission prompt and approved checking their
              eligibility record.
            </span>
          </label>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleSubmit}
          className="w-full rounded-md bg-[#b83a24] px-4 py-3 text-sm font-bold text-[#fffdf8] transition hover:bg-[#9c2f1c] disabled:opacity-50"
        >
          {offlineSimulated ? "Save Offline on This Device" : "Submit Request"}
        </button>
      </div>

      {/* Show Offline Queue only when items exist or offline/synced */}
      {(queue.length > 0 || offlineSimulated || lastSync) && (
        <div className="passbook-ledger space-y-3 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#1b365d]">
              Saved Offline ({queue.length} waiting)
            </span>
            {queue.length > 0 && (
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleSyncNow(true)}
                  className="rounded border border-[#1b365d] bg-[#fffdf8] px-2.5 py-1 text-xs font-bold text-[#1b365d]"
                >
                  Test Duplicate Retry
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleSyncNow(false)}
                  className="rounded bg-[#1b365d] px-3 py-1 text-xs font-bold text-[#fffdf8]"
                >
                  Send Saved Requests
                </button>
              </div>
            )}
          </div>

          {queue.map((item) => (
            <div
              key={item.clientRequestId}
              className="rounded border border-[#c9bea8] bg-[#fffdf8] p-2.5 text-xs text-[#1b365d]"
            >
              <strong>{item.citizenRef}:</strong> {item.rawQuery}
            </div>
          ))}

          {lastSync && (
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1f6b4e]">
              <CheckCircle2 className="h-4 w-4" />
              Sent {lastSync.syncedCount} new · {lastSync.deduplicatedCount}{" "}
              duplicate ignored
            </div>
          )}
        </div>
      )}
    </div>
  );
}
