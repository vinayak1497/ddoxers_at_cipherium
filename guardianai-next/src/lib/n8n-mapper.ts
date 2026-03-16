import type { InboxTelemetryRow, TelemetryPayload, ThreatVerdict } from "@/lib/types";

function mapVerdict(rawVerdict: string): ThreatVerdict {
  const normalized = rawVerdict.toLowerCase();

  if (normalized.includes("malicious") || normalized.includes("phishing")) {
    return "THREAT";
  }

  if (normalized.includes("pending") || normalized.includes("unknown")) {
    return "ANALYZING";
  }

  return "SAFE";
}

export function mapTelemetryToInboxRow(payload: TelemetryPayload): InboxTelemetryRow {
  return {
    id: crypto.randomUUID(),
    sender: payload.sender,
    subject: payload.subject,
    verdict: mapVerdict(payload.virusTotal.verdict),
    virusTotalVerdict: payload.virusTotal.verdict,
    urlScanReportUrl: payload.urlScan?.reportUrl ?? null,
    createdAt: payload.timestamp ?? new Date().toISOString(),
  };
}
