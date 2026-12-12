import { NextRequest, NextResponse } from "next/server";
import { getFailureDrills } from "@/lib/db";
import {
  processIntakeSubmission,
  type IntakeInput,
} from "@/lib/ticket-service";

export async function POST(req: NextRequest) {
  try {
    const drills = getFailureDrills();
    if (drills.simulateOfflineDrop) {
      return NextResponse.json(
        {
          error:
            "Network simulated offline (2G drop active). Keep requests in local IndexedDB queue.",
        },
        { status: 503 }
      );
    }

    const body = (await req.json()) as { items?: IntakeInput[] };
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json({
        syncedCount: 0,
        deduplicatedCount: 0,
        results: [],
      });
    }

    let syncedCount = 0;
    let deduplicatedCount = 0;
    const results = [];

    for (const item of items) {
      if (!item.rawQuery?.trim()) continue;
      const res = await processIntakeSubmission({
        ...item,
        channel: item.channel ?? "assisted_csc",
      });
      if (res.deduplicated) deduplicatedCount += 1;
      else syncedCount += 1;
      results.push({
        clientRequestId: res.ticket.client_request_id,
        ticketId: res.ticket.id,
        status: res.ticket.status,
        deduplicated: res.deduplicated,
      });
    }

    return NextResponse.json({
      syncedCount,
      deduplicatedCount,
      results,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Batch sync failed",
      },
      { status: 500 }
    );
  }
}
