"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { getAuthHeaders } from "@/lib/client-auth";

type StatusResponse = {
  protocolState: "NORMAL" | "PROTOCOL_GAMMA_4";
  incidents: Array<{ id: string; label: string; details: string; occurredAt: string }>;
};

async function fetchStatus(): Promise<StatusResponse> {
  const response = await fetch("/api/v1/status");
  if (!response.ok) {
    throw new Error("status fetch failed");
  }
  return response.json();
}

export function BehavioralClient() {
  const [explanation, setExplanation] = useState("");
  const statusQuery = useQuery({
    queryKey: ["behavioral-status"],
    queryFn: fetchStatus,
    refetchInterval: 6000,
  });

  async function isolateIp() {
    const response = await fetch("/api/v1/actions/isolate-ip", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ ip: "192.168.1.45" }),
    });

    if (!response.ok) {
      toast.error("Isolation request failed");
      return;
    }

    toast.success("Protocol switched to PROTOCOL_GAMMA_4");
  }

  async function generateCoachText() {
    const response = await fetch("/api/v1/actions/coach-explanation", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        itemSummary:
          "Data spike at 09:24 AM from 192.168.1.45 exceeded baseline by >2.5 sigma with suspicious packet entropy",
      }),
    });
    const data = (await response.json()) as { explanation?: string };
    setExplanation(data.explanation ?? "No explanation returned.");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-black">Behavioral Intelligence</h1>
        <p className="mt-2 text-sm text-slate-500">
          Activity baseline controller flags throughput spikes above 2.5 sigma and generates AI risk summaries.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-bold">Incident Stream</h2>
          <div className="mt-4 space-y-3">
            {(statusQuery.data?.incidents ?? []).length === 0 ? (
              <p className="text-sm text-slate-500">No incidents yet. Send telemetry to /api/v1/telemetry.</p>
            ) : (
              statusQuery.data?.incidents.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-100 p-3">
                  <p className="text-sm font-bold">{item.label}</p>
                  <p className="text-xs text-slate-500">{item.details}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wide text-blue-700">Help Me Understand This</h3>
          <button
            onClick={generateCoachText}
            className="mt-4 w-full rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white"
          >
            Generate Explanation
          </button>
          <button
            onClick={isolateIp}
            className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold"
          >
            Isolate IP 192.168.1.45
          </button>
          <p className="mt-4 whitespace-pre-line text-xs text-slate-600">
            {explanation || "AI explanation appears here."}
          </p>
        </div>
      </div>
    </div>
  );
}
