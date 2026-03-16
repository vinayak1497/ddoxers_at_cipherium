import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireJwtAuth } from "@/lib/auth";
import { mockStore } from "@/lib/mock-store";
import { publishEmergencyEvent } from "@/lib/emergency-bus";

const schema = z.object({
  actionName: z.string().min(3),
  target: z.string().min(2),
});

export async function POST(req: NextRequest) {
  const user = await requireJwtAuth(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  mockStore.incidentLogs.unshift({
    id: crypto.randomUUID(),
    occurredAt: new Date().toISOString(),
    label: "Remediation Executed",
    details: `${parsed.data.actionName} on ${parsed.data.target}`,
    severity: "info",
  });

  publishEmergencyEvent({
    type: "log",
    message: `Remediation executed: ${parsed.data.actionName}`,
    protocolState: "PROTOCOL_GAMMA_4",
    timestamp: new Date().toISOString(),
    metadata: parsed.data,
  });

  return NextResponse.json({ ok: true, details: parsed.data });
}
