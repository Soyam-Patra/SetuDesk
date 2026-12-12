import { NextRequest, NextResponse } from "next/server";
import { processIntakeSubmission } from "@/lib/ticket-service";
import type { IntakeChannel, LanguageCode } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      clientRequestId?: string;
      citizenRef?: string;
      language?: LanguageCode;
      channel?: IntakeChannel;
      rawQuery?: string;
      consentGranted?: boolean;
      consentMethod?: "voice_confirm" | "dtmf_1" | "assisted_otp";
      dtmfChoice?: "1" | "2" | "3";
    };

    if (!body.rawQuery || !body.rawQuery.trim()) {
      return NextResponse.json(
        { error: "rawQuery is required" },
        { status: 400 }
      );
    }

    const result = await processIntakeSubmission({
      clientRequestId: body.clientRequestId,
      citizenRef: body.citizenRef,
      language: body.language,
      channel: body.channel,
      rawQuery: body.rawQuery,
      consentGranted: body.consentGranted,
      consentMethod: body.consentMethod,
      dtmfChoice: body.dtmfChoice,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to process intake",
      },
      { status: 500 }
    );
  }
}
