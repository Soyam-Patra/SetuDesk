import { NextRequest, NextResponse } from "next/server";
import { getConsentByTicket } from "@/lib/db";
import {
  revokeConsentForTicket,
  runConsentAndVerification,
} from "@/lib/ticket-service";
import type { ConsentRecord } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      ticketId?: string;
      smsCommand?: string;
      action?: "grant" | "withdraw";
      method?: ConsentRecord["method"];
      scopes?: string[];
      dtmfDepartmentOverride?: "1" | "2" | "3";
    };

    // Support raw SMS withdrawal command like "STOP SD-2026-1001"
    let ticketId = body.ticketId?.trim();
    let action = body.action;
    if (body.smsCommand) {
      const match = body.smsCommand
        .trim()
        .toUpperCase()
        .match(/^STOP\s+(SD-\d{4}-\d+)$/);
      if (match) {
        ticketId = match[1];
        action = "withdraw";
      }
    }

    if (!ticketId) {
      return NextResponse.json(
        { error: "ticketId (or valid 'STOP <TicketID>' command) is required" },
        { status: 400 }
      );
    }

    if (action === "withdraw") {
      const ticket = revokeConsentForTicket(ticketId);
      const consent = getConsentByTicket(ticketId);
      return NextResponse.json({ ticket, consent });
    }

    const ticket = runConsentAndVerification(
      ticketId,
      body.method ?? "voice_confirm",
      body.scopes,
      body.dtmfDepartmentOverride
    );
    const consent = getConsentByTicket(ticketId);
    return NextResponse.json({ ticket, consent });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Consent update failed",
      },
      { status: 400 }
    );
  }
}
