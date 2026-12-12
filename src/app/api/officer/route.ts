import { NextRequest, NextResponse } from "next/server";
import { getFailureDrills, listAuditLogs, listSms, listTickets } from "@/lib/db";
import {
  applyOfficerAction,
  retryAllPendingVerifications,
  type OfficerDecision,
} from "@/lib/ticket-service";
import type { DepartmentCode } from "@/lib/types";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const department = searchParams.get("department") ?? "ALL";
  const status = searchParams.get("status") ?? "ALL";

  return NextResponse.json({
    tickets: listTickets({ department, status }),
    auditLogs: listAuditLogs(),
    smsOutbox: listSms(),
    drills: getFailureDrills(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: OfficerDecision | "RETRY_PENDING";
      ticketId?: string;
      department?: DepartmentCode;
      officerNotes?: string;
    };

    if (body.action === "RETRY_PENDING") {
      const retried = retryAllPendingVerifications();
      return NextResponse.json({
        retriedCount: retried.length,
        tickets: retried,
      });
    }

    if (!body.ticketId || !body.action) {
      return NextResponse.json(
        { error: "ticketId and action are required" },
        { status: 400 }
      );
    }

    const ticket = applyOfficerAction({
      ticketId: body.ticketId,
      decision: body.action,
      department: body.department,
      officerNotes: body.officerNotes,
    });

    return NextResponse.json({ ticket });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Officer action failed",
      },
      { status: 400 }
    );
  }
}
