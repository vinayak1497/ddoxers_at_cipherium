"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { getAuthHeaders } from "@/lib/client-auth";
import type { InboxTelemetryRow } from "@/lib/types";

type StatusResponse = {
  protocolState: "NORMAL" | "PROTOCOL_GAMMA_4";
  inbox: InboxTelemetryRow[];
};

async function fetchStatus(): Promise<StatusResponse> {
  const response = await fetch("/api/v1/status");
  if (!response.ok) {
    throw new Error("Failed to fetch status");
  }
  return response.json();
}

export function CommandCenterClient() {
  const [coachText, setCoachText] = useState<string>("");
  const statusQuery = useQuery({
    queryKey: ["status"],
    queryFn: fetchStatus,
    refetchInterval: 5000,
  });

  const rows = statusQuery.data?.inbox ?? [];

  async function runAnalyze(row: InboxTelemetryRow) {
    const response = await fetch("/api/v1/actions/analyze", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        sender: row.sender,
        subject: row.subject,
        technicalContext: `${row.virusTotalVerdict} ${row.urlScanReportUrl ?? ""}`,
      }),
    });
    const data = (await response.json()) as { summary?: string; error?: string };
    if (!response.ok) {
      toast.error(data.error ?? "Analyze failed");
      return;
    }
    setCoachText(data.summary ?? "No summary available.");
    toast.success("Analyze complete");
  }

  async function runRemediate(row: InboxTelemetryRow) {
    const response = await fetch("/api/v1/actions/remediate", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        actionName: "Quarantine sender and block URL",
        target: row.sender,
      }),
    });

    if (!response.ok) {
      toast.error("Remediation failed");
      return;
    }

    toast.success("Remediation triggered");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-black text-slate-900">Digital Health Command Center</h1>
        <p className="mt-2 text-sm text-slate-500">
          Live inbox telemetry from n8n bridge. Protocol state: {" "}
          <span className="font-bold text-blue-600">{statusQuery.data?.protocolState ?? "NORMAL"}</span>
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Sender / Subject</th>
              <th className="px-4 py-3">Verdict</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td className="px-4 py-4 text-sm text-slate-500" colSpan={3}>
                  Waiting for telemetry events from n8n webhook.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-t border-slate-100 text-sm">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{row.sender}</p>
                    <p className="text-slate-500">{row.subject}</p>
                  </td>
                  <td className="px-4 py-3 font-bold">{row.verdict}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => runAnalyze(row)}
                        className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-bold"
                      >
                        Analyze
                      </button>
                      <button
                        onClick={() => runRemediate(row)}
                        className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-bold text-white"
                      >
                        Remediate
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
        <h2 className="text-sm font-bold uppercase tracking-wide text-blue-700">Coach&apos;s Explanation</h2>
        <p className="mt-2 whitespace-pre-line text-sm text-slate-700">
          {coachText || "Select Analyze to generate an AI explanation with human-in-the-loop disclaimer."}
        </p>
      </div>
    </div>
  );
}
