import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { computeBaseline } from "@/lib/anomaly";
import { publishEmergencyEvent } from "@/lib/emergency-bus";
import { env } from "@/lib/env";
import { generateGeminiSummary } from "@/lib/gemini";
import { mockStore } from "@/lib/mock-store";
import { mapTelemetryToInboxRow } from "@/lib/n8n-mapper";
import { calculateSecurityScore } from "@/lib/security-score";
import { getServiceSupabaseClient } from "@/lib/supabase";
import type { TelemetryPayload } from "@/lib/types";

const payloadSchema = z.object({
  userId: z.string(),
  sender: z.string().email(),
  subject: z.string(),
  sourceIp: z.string(),
  throughputGbps: z.number(),
  virusTotal: z.object({
    verdict: z.string(),
    score: z.number().optional(),
  }),
  urlScan: z
    .object({
      reportUrl: z.string().url().optional(),
    })
    .optional(),
  weakPasswordsFound: z.number().int().nonnegative().optional(),
  darkWebLeaksFound: z.number().int().nonnegative().optional(),
  timestamp: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-n8n-secret");
  if (env.N8N_SHARED_SECRET && secret !== env.N8N_SHARED_SECRET) {
    return NextResponse.json({ error: "Unauthorized webhook origin" }, { status: 401 });
  }

  const json = await req.json();
  const parsed = payloadSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const payload = parsed.data as TelemetryPayload;
  const inboxRow = mapTelemetryToInboxRow(payload);

  const baseline = computeBaseline(mockStore.throughputHistory, payload.throughputGbps);
  mockStore.throughputHistory.push({
    value: payload.throughputGbps,
    timestamp: payload.timestamp ?? new Date().toISOString(),
  });
  if (mockStore.throughputHistory.length > 1000) {
    mockStore.throughputHistory.shift();
  }

  mockStore.inboxRows.unshift(inboxRow);
  mockStore.inboxRows = mockStore.inboxRows.slice(0, 100);

  const weakPasswords = payload.weakPasswordsFound ?? 0;
  const darkWebLeaks = payload.darkWebLeaksFound ?? 0;
  const computedScore = calculateSecurityScore({
    userId: payload.userId,
    weakPasswords,
    darkWebLeaks,
    leakedEmails: darkWebLeaks,
    updatedAt: new Date().toISOString(),
  });

  let aiSummary: string | null = null;
  if (baseline.isSpike) {
    aiSummary = await generateGeminiSummary(
      `Incoming throughput ${payload.throughputGbps} GB/s exceeded expected baseline ${baseline.rollingAverage.toFixed(2)} GB/s by more than 2.5 standard deviations. Source IP: ${payload.sourceIp}`,
    );

    mockStore.incidentLogs.unshift({
      id: crypto.randomUUID(),
      occurredAt: new Date().toISOString(),
      label: "Data Spike",
      details: aiSummary,
      severity: "critical",
    });
  }

  if (inboxRow.verdict === "THREAT") {
    mockStore.incidentLogs.unshift({
      id: crypto.randomUUID(),
      occurredAt: new Date().toISOString(),
      label: "Threat Detected",
      details: `${payload.sender} - ${payload.subject}`,
      severity: "critical",
    });

    publishEmergencyEvent({
      type: "protocol_change",
      message: "Threat detected by n8n bridge. Switching to PROTOCOL_GAMMA_4.",
      protocolState: "PROTOCOL_GAMMA_4",
      timestamp: new Date().toISOString(),
      metadata: {
        sender: payload.sender,
        subject: payload.subject,
        virusTotalVerdict: payload.virusTotal.verdict,
      },
    });

    publishEmergencyEvent({
      type: "threat_detected",
      message: `Threat from ${payload.sender}: ${payload.subject}`,
      protocolState: "PROTOCOL_GAMMA_4",
      timestamp: new Date().toISOString(),
      metadata: {
        urlScanReportUrl: payload.urlScan?.reportUrl,
      },
    });
  }

  const supabase = getServiceSupabaseClient();
  if (supabase) {
    await supabase.from("inbox_telemetry").insert({
      id: inboxRow.id,
      user_id: payload.userId,
      sender: inboxRow.sender,
      subject: inboxRow.subject,
      verdict: inboxRow.verdict,
      virustotal_verdict: inboxRow.virusTotalVerdict,
      urlscan_report_url: inboxRow.urlScanReportUrl,
      created_at: inboxRow.createdAt,
    });

    await supabase.from("risk_profiles").upsert({
      user_id: payload.userId,
      weak_passwords: weakPasswords,
      dark_web_leaks: darkWebLeaks,
      leaked_emails: darkWebLeaks,
      updated_at: new Date().toISOString(),
    });

    await supabase.from("security_scores").upsert({
      user_id: payload.userId,
      score: computedScore,
      updated_at: new Date().toISOString(),
    });

    if (baseline.isSpike) {
      await supabase.from("incident_logs").insert({
        id: crypto.randomUUID(),
        user_id: payload.userId,
        label: "Data Spike",
        details: aiSummary ?? "Spike detected by anomaly controller",
        severity: "critical",
        occurred_at: new Date().toISOString(),
      });
    }
  }

  return NextResponse.json({
    ok: true,
    mapped: {
      verdict: inboxRow.verdict,
      virusTotalVerdict: inboxRow.virusTotalVerdict,
      urlScanReportUrl: inboxRow.urlScanReportUrl,
    },
    protocolState: inboxRow.verdict === "THREAT" ? "PROTOCOL_GAMMA_4" : "NORMAL",
    baseline,
    aiSummary,
    personalSecurityScore: computedScore,
  });
}
