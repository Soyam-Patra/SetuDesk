import { NextRequest, NextResponse } from "next/server";
import {
  getConsentByTicket,
  getFailureDrills,
  getTicketById,
  listAuditLogs,
  listSms,
  listTickets,
} from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const ticketId = searchParams.get("ticketId")?.trim();
  const citizenRef = searchParams.get("citizenRef")?.trim();
  const department = searchParams.get("department")?.trim();
  const status = searchParams.get("status")?.trim();

  if (ticketId) {
    const ticket = getTicketById(ticketId);
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }
    return NextResponse.json({
      ticket,
      consent: getConsentByTicket(ticketId),
      auditLogs: listAuditLogs(ticketId),
      smsOutbox: listSms(ticketId),
      drills: getFailureDrills(),
    });
  }

  return NextResponse.json({
    tickets: listTickets({
      citizenRef: citizenRef ?? undefined,
      department: department ?? undefined,
      status: status ?? undefined,
    }),
    auditLogs: listAuditLogs(),
    smsOutbox: listSms(),
    drills: getFailureDrills(),
  });
}
