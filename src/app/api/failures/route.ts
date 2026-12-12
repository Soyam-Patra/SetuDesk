import { NextRequest, NextResponse } from "next/server";
import { getFailureDrills, setFailureDrills } from "@/lib/db";
import { retryAllPendingVerifications } from "@/lib/ticket-service";

export async function GET() {
  return NextResponse.json({ drills: getFailureDrills() });
}

export async function POST(req: NextRequest) {
  try {
    const prev = getFailureDrills();
    const body = (await req.json()) as Partial<{
      simulateRegistryDown: boolean;
      simulateNoisyAudio: boolean;
      simulateOfflineDrop: boolean;
    }>;

    const drills = setFailureDrills(body);

    // Auto-recover pending verifications when Registry API comes back online
    let autoRetriedCount = 0;
    if (prev.simulateRegistryDown && !drills.simulateRegistryDown) {
      const retried = retryAllPendingVerifications();
      autoRetriedCount = retried.length;
    }

    return NextResponse.json({ drills, autoRetriedCount });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to update drills",
      },
      { status: 400 }
    );
  }
}
