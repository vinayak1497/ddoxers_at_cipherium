import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireJwtAuth } from "@/lib/auth";
import { publishEmergencyEvent } from "@/lib/emergency-bus";

const schema = z.object({
  ip: z.string().min(7),
});

export async function POST(req: NextRequest) {
  const user = await requireJwtAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  publishEmergencyEvent({
    type: "protocol_change",
    message: `IP ${parsed.data.ip} has been isolated.`,
    protocolState: "PROTOCOL_GAMMA_4",
    timestamp: new Date().toISOString(),
    metadata: { ip: parsed.data.ip },
  });

  return NextResponse.json({
    ok: true,
    protocolState: "PROTOCOL_GAMMA_4",
    message: `Isolation initiated for ${parsed.data.ip}`,
  });
}
