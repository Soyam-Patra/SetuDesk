"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ServerCrash,
  VolumeX,
  WifiOff,
} from "lucide-react";
import { DEPARTMENT_NAMES } from "@/lib/i18n";
import { statusBadgeStyle } from "@/lib/client-utils";
import type {
  AuditLogRecord,
  DepartmentCode,
  FailureDrillState,
  SmsOutboxRecord,
  TicketRecord,
} from "@/lib/types";

export default function OfficerPage() {
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [smsOutbox, setSmsOutbox] = useState<SmsOutboxRecord[]>([]);
  const [drills, setDrills] = useState<FailureDrillState>({
    simulateRegistryDown: false,
    simulateNoisyAudio: false,
    simulateOfflineDrop: false,
  });

  const [deptFilter, setDeptFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [officerNotes, setOfficerNotes] = useState("");
  const [reassignDept, setReassignDept] =
    useState<DepartmentCode>("AGRI_WELFARE");
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function loadDashboard() {
    const res = await fetch(
      `/api/officer?department=${encodeURIComponent(
        deptFilter
      )}&status=${encodeURIComponent(statusFilter)}`
    );
    if (!res.ok) return;
    const data = await res.json();
    const list = (data.tickets ?? []) as TicketRecord[];
    setTickets(list);
    setAuditLogs(data.auditLogs ?? []);
    setSmsOutbox(data.smsOutbox ?? []);
    if (data.drills) setDrills(data.drills);

    if (list.length > 0) {
      const current = list.find((t) => t.id === selectedId) ?? list[0];
      setSelectedId(current.id);
      setReassignDept(
        current.department === "MULTI_DEPT_CONFLICT"
          ? "AGRI_WELFARE"
          : current.department
      );
    } else {
      setSelectedId(null);
    }
  }

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deptFilter, statusFilter]);

  async function toggleDrill(key: keyof FailureDrillState) {
    setBusy(true);
    setBanner(null);
    try {
      const res = await fetch("/api/failures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: !drills[key] }),
      });
      const data = await res.json();
      if (data.drills) setDrills(data.drills);
      if (data.autoRetriedCount > 0) {
        setBanner(
          `Registry restored — auto-verified ${data.autoRetriedCount} pending request(s).`
        );
      } else {
        setBanner(`Updated ${key} = ${String(!drills[key])}`);
      }
      await loadDashboard();
    } finally {
      setBusy(false);
    }
  }

  async function handleRetryPending() {
    setBusy(true);
    try {
      const res = await fetch("/api/officer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "RETRY_PENDING" }),
      });
      const data = await res.json();
      setBanner(`Retried ${data.retriedCount ?? 0} pending request(s).`);
      await loadDashboard();
    } finally {
      setBusy(false);
    }
  }

  async function handleDecision(
    action:
      | "APPROVE_ROUTE"
      | "REASSIGN_DEPT"
      | "REQUEST_CLARIFICATION"
      | "RESOLVE"
  ) {
    if (!selectedId) return;
    setBusy(true);
    setBanner(null);
    try {
      const res = await fetch("/api/officer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: selectedId,
          action,
          department: action === "REASSIGN_DEPT" ? reassignDept : undefined,
          officerNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner(data.error ?? "Action failed");
        return;
      }
      setOfficerNotes("");
      setBanner(`Updated ${data.ticket.id} -> ${data.ticket.status}`);
      await loadDashboard();
    } finally {
      setBusy(false);
    }
  }

  const selectedTicket = tickets.find((t) => t.id === selectedId) ?? null;
  const ticketAudit = selectedTicket
    ? auditLogs.filter((l) => l.ticket_id === selectedTicket.id)
    : [];
  const ticketSms = selectedTicket
    ? smsOutbox.filter((s) => s.ticket_id === selectedTicket.id)
    : [];
  const pendingVerifyCount = tickets.filter(
    (t) => t.status === "PENDING_VERIFICATION"
  ).length;
  const anyDrillOn =
    drills.simulateRegistryDown ||
    drills.simulateNoisyAudio ||
    drills.simulateOfflineDrop;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1b365d]">
            Officer Approval Inbox
          </h1>
          <p className="text-sm text-[#3c5477]">
            Review citizen grievances, inspect verified eligibility, and forward
            to the right department.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          className="inline-flex items-center gap-1.5 rounded-md border-[1.5px] border-[#1b365d] bg-[#fffdf8] px-3 py-1.5 text-xs font-bold text-[#1b365d] hover:bg-[#ede5d4]"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {banner && (
        <div
          role="status"
          className="rounded-md border-[1.5px] border-[#1b365d] bg-[#e9eff6] px-4 py-2.5 text-sm font-semibold text-[#1b365d]"
        >
          {banner}
        </div>
      )}

      {/* Clean Split Inbox */}
      <div className="passbook-sheet overflow-hidden rounded-lg">
        <div className="grid lg:grid-cols-12">
          {/* LEFT: Ticket List */}
          <div className="space-y-3 border-b-2 border-dashed border-[#1b365d] p-4 lg:col-span-5 lg:border-b-0 lg:border-r-2">
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Filter by department"
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="rounded border-[1.5px] border-[#1b365d] bg-[#fffdf8] px-2.5 py-1.5 text-xs font-bold text-[#1b365d]"
              >
                <option value="ALL">All Departments</option>
                <option value="FOOD_PDS">Food &amp; PDS</option>
                <option value="AGRI_WELFARE">Agri Welfare</option>
                <option value="REVENUE_CERT">Revenue &amp; Cert</option>
                <option value="MULTI_DEPT_CONFLICT">Multi-Dept</option>
              </select>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded border-[1.5px] border-[#1b365d] bg-[#fffdf8] px-2.5 py-1.5 text-xs font-bold text-[#1b365d]"
              >
                <option value="ALL">All Statuses</option>
                <option value="OFFICER_REVIEW">Needs Review</option>
                <option value="PENDING_VERIFICATION">Pending Sync</option>
                <option value="NEEDS_CLARIFICATION">Clarification</option>
                <option value="APPROVED_ROUTED">Forwarded</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CONSENT_WITHDRAWN">Withdrawn</option>
              </select>
            </div>

            <div className="max-h-[480px] divide-y divide-[#c9bea8] overflow-y-auto rounded border border-[#c9bea8] bg-[#faf5e8]">
              {tickets.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#3c5477]">
                  No requests match these filters.
                </div>
              ) : (
                tickets.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(t.id);
                      setReassignDept(
                        t.department === "MULTI_DEPT_CONFLICT"
                          ? "AGRI_WELFARE"
                          : t.department
                      );
                    }}
                    className={`w-full p-3 text-left transition ${
                      selectedId === t.id
                        ? "bg-[#ede5d4] ring-1 ring-inset ring-[#1b365d]"
                        : "hover:bg-[#fffdf8]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1b365d]">
                        {t.citizen_name}{" "}
                        <span className="font-mono-code font-normal text-[#3c5477]">
                          · {t.id}
                        </span>
                      </span>
                      <span
                        className={`passbook-stamp shrink-0 whitespace-nowrap rounded px-2 py-0.5 text-xs font-bold ${statusBadgeStyle(
                          t.status
                        )}`}
                      >
                        {t.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[#3c5477]">
                      {t.summary}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* RIGHT: Review & Forward */}
          <div className="bg-[#ede5d4]/60 p-5 lg:col-span-7">
            {!selectedTicket ? (
              <div className="flex h-full min-h-[340px] items-center justify-center text-sm text-[#3c5477]">
                Select a citizen request to review and forward.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#1b365d] pb-3">
                  <div>
                    <div className="font-mono-code text-xs text-[#3c5477]">
                      {selectedTicket.id} · {selectedTicket.citizen_name} (
                      {selectedTicket.district})
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#1b365d]">
                      {DEPARTMENT_NAMES[selectedTicket.department].en}
                    </h2>
                  </div>
                  <span
                    className={`passbook-stamp rounded px-2.5 py-0.5 text-xs font-bold ${statusBadgeStyle(
                      selectedTicket.status
                    )}`}
                  >
                    {selectedTicket.status.replace("_", " ")}
                  </span>
                </div>

                <div className="rounded border border-[#c9bea8] bg-[#fffdf8] p-3.5 text-sm leading-relaxed text-[#1b365d]">
                  {selectedTicket.raw_query}
                </div>

                {selectedTicket.verification_badges.length > 0 && (
                  <div className="space-y-1.5">
                    {selectedTicket.verification_badges.map((b, idx) => (
                      <div
                        key={idx}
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

                {selectedTicket.status === "CONSENT_WITHDRAWN" ? (
                  <div className="rounded border border-[#9f1239] bg-[#fbe9ee] p-3 text-xs font-bold text-[#881337]">
                    Citizen withdrew permission. Actions locked.
                  </div>
                ) : (
                  <div className="space-y-3 rounded border border-[#1b365d] bg-[#fffdf8] p-4">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <select
                        aria-label="Department to forward"
                        value={reassignDept}
                        onChange={(e) =>
                          setReassignDept(e.target.value as DepartmentCode)
                        }
                        className="rounded border-[1.5px] border-[#1b365d] bg-[#faf5e8] px-3 py-2 text-xs font-bold text-[#1b365d]"
                      >
                        <option value="FOOD_PDS">Food &amp; PDS</option>
                        <option value="AGRI_WELFARE">
                          Agriculture &amp; Farmer Welfare
                        </option>
                        <option value="REVENUE_CERT">
                          Revenue &amp; Certificates
                        </option>
                        <option value="MULTI_DEPT_CONFLICT">
                          District Nodal Triage
                        </option>
                      </select>

                      <input
                        type="text"
                        value={officerNotes}
                        onChange={(e) => setOfficerNotes(e.target.value)}
                        placeholder="Add short note for citizen..."
                        className="rounded border-[1.5px] border-[#1b365d] bg-[#fffdf8] px-3 py-2 text-xs text-[#1b365d]"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDecision("APPROVE_ROUTE")}
                        className="rounded bg-[#1b365d] px-3 py-2 text-xs font-bold text-[#fffdf8] hover:bg-[#13263a]"
                      >
                        Approve &amp; Forward
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDecision("REASSIGN_DEPT")}
                        className="rounded bg-[#b83a24] px-3 py-2 text-xs font-bold text-[#fffdf8] hover:bg-[#9c2f1c]"
                      >
                        Forward to Selected Dept
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDecision("REQUEST_CLARIFICATION")}
                        className="rounded border border-[#1b365d] bg-[#faf5e8] px-3 py-2 text-xs font-bold text-[#1b365d]"
                      >
                        Ask to Clarify
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDecision("RESOLVE")}
                        className="rounded bg-[#1f6b4e] px-3 py-2 text-xs font-bold text-[#fffdf8] hover:bg-[#17543d]"
                      >
                        Mark Resolved
                      </button>
                    </div>
                  </div>
                )}

                {/* Collapsible Audit & SMS Logs */}
                <details className="rounded border border-[#c9bea8] bg-[#fffdf8] p-3 text-xs">
                  <summary className="cursor-pointer font-bold text-[#1b365d]">
                    View Audit History ({ticketAudit.length}) &amp; SMS Sent (
                    {ticketSms.length})
                  </summary>
                  <div className="mt-3 space-y-2">
                    {ticketAudit.map((log) => (
                      <div
                        key={log.id}
                        className="border-b border-[#eee6d6] pb-1.5 text-xs"
                      >
                        <strong className="font-mono-code text-[#1b365d]">
                          [{log.actor}] {log.action}:
                        </strong>{" "}
                        <span className="text-[#3c5477]">{log.details}</span>
                      </div>
                    ))}
                    {ticketSms[0] && (
                      <div className="rounded bg-[#162230] p-2 font-mono-code text-xs text-[#a8f0c8]">
                        Latest SMS: {ticketSms[0].message}
                      </div>
                    )}
                  </div>
                </details>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Demo Failure Drills */}
      <details
        open={anyDrillOn || pendingVerifyCount > 0}
        className="rounded-lg border border-[#c9bea8] bg-[#fffdf8] p-4"
      >
        <summary className="flex cursor-pointer items-center justify-between text-xs font-bold text-[#3c5477]">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-[#b83a24]" />
            Demo Failure Controls (Optional Testing)
            {anyDrillOn && (
              <span className="rounded bg-[#b83a24] px-1.5 py-0.5 text-xs text-[#fffdf8]">
                ACTIVE
              </span>
            )}
          </span>
          {pendingVerifyCount > 0 && !drills.simulateRegistryDown && (
            <button
              type="button"
              disabled={busy}
              onClick={(e) => {
                e.preventDefault();
                handleRetryPending();
              }}
              className="rounded bg-[#1f6b4e] px-2.5 py-1 text-xs font-bold text-[#fffdf8]"
            >
              Retry {pendingVerifyCount} Pending
            </button>
          )}
        </summary>

        <div className="mt-3 grid gap-2 md:grid-cols-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => toggleDrill("simulateRegistryDown")}
            className={`flex items-center justify-between rounded border px-3 py-2 text-xs font-bold ${
              drills.simulateRegistryDown
                ? "border-[#8a2614] bg-[#b83a24] text-[#fffdf8]"
                : "border-[#c9bea8] bg-[#faf5e8] text-[#1b365d]"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <ServerCrash className="h-3.5 w-3.5" /> Registry Outage (503)
            </span>
            <span>{drills.simulateRegistryDown ? "ON" : "OFF"}</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => toggleDrill("simulateNoisyAudio")}
            className={`flex items-center justify-between rounded border px-3 py-2 text-xs font-bold ${
              drills.simulateNoisyAudio
                ? "border-[#58225b] bg-[#6b2f6e] text-[#fffdf8]"
                : "border-[#c9bea8] bg-[#faf5e8] text-[#1b365d]"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <VolumeX className="h-3.5 w-3.5" /> Noisy Audio (&lt;0.65)
            </span>
            <span>{drills.simulateNoisyAudio ? "ON" : "OFF"}</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => toggleDrill("simulateOfflineDrop")}
            className={`flex items-center justify-between rounded border px-3 py-2 text-xs font-bold ${
              drills.simulateOfflineDrop
                ? "border-[#7c470b] bg-[#9a5b13] text-[#fffdf8]"
                : "border-[#c9bea8] bg-[#faf5e8] text-[#1b365d]"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <WifiOff className="h-3.5 w-3.5" /> 2G Offline Drop
            </span>
            <span>{drills.simulateOfflineDrop ? "ON" : "OFF"}</span>
          </button>
        </div>
      </details>
    </div>
  );
}
