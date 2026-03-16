import { NextResponse } from "next/server";
import { getProtocolState } from "@/lib/emergency-bus";
import { mockStore } from "@/lib/mock-store";

export async function GET() {
  return NextResponse.json({
    protocolState: getProtocolState(),
    inbox: mockStore.inboxRows.slice(0, 10),
    incidents: mockStore.incidentLogs.slice(0, 10),
  });
}
