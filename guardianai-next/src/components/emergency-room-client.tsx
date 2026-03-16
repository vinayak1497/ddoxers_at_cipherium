"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getAuthHeaders } from "@/lib/client-auth";

type LiveLog = {
  timestamp: string;
  message: string;
};

export function EmergencyRoomClient() {
  const [protocolState, setProtocolState] = useState("NORMAL");
  const [logs, setLogs] = useState<LiveLog[]>([]);

  useEffect(() => {
    const source = new EventSource("/api/v1/emergency/stream");

    source.addEventListener("connected", (event) => {
      const payload = JSON.parse((event as MessageEvent<string>).data) as {
        protocolState: string;
      };
      setProtocolState(payload.protocolState);
    });

    source.addEventListener("emergency", (event) => {
      const payload = JSON.parse((event as MessageEvent<string>).data) as {
        message: string;
        protocolState: string;
      };
      setProtocolState(payload.protocolState);
      setLogs((prev) => [
        { timestamp: new Date().toISOString(), message: payload.message },
        ...prev,
      ].slice(0, 20));

      if (payload.protocolState === "PROTOCOL_GAMMA_4") {
        toast.error(payload.message);
      }
    });

    return () => source.close();
  }, []);

  async function isolateIp() {
    const response = await fetch("/api/v1/actions/isolate-ip", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ ip: "192.168.1.45" }),
    });

    if (!response.ok) {
      toast.error("Isolation failed");
      return;
    }

    toast.success("Isolation approved");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-black">Incident Response Emergency Room</h1>
        <p className="mt-2 text-sm text-slate-500">
          Real-time SSE stream is active. Current state: <span className="font-bold text-red-600">{protocolState}</span>
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <button
          onClick={isolateIp}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white"
        >
          Isolate IP 192.168.1.45
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold">Real-time Log</h2>
        <div className="mt-4 space-y-2">
          {logs.length === 0 ? (
            <p className="text-sm text-slate-500">Waiting for emergency events...</p>
          ) : (
            logs.map((log, index) => (
              <div key={`${log.timestamp}-${index}`} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                <span className="font-mono text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                <span className="font-semibold text-slate-700">{log.message}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
