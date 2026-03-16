"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { getAuthHeaders } from "@/lib/client-auth";
import type { Simulation } from "@/lib/types";

async function getSimulations(): Promise<{ simulations: Simulation[] }> {
  const response = await fetch("/api/v1/simulations", {
    headers: { Authorization: "Bearer local-dev-token" },
  });

  if (!response.ok) {
    throw new Error("Failed to load simulations");
  }

  return response.json();
}

export function SimulationLabClient() {
  const [name, setName] = useState("New HR Drill");
  const queryClient = useQueryClient();

  const simulationsQuery = useQuery({
    queryKey: ["simulations"],
    queryFn: getSimulations,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/v1/simulations", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name,
          difficulty: "Entry",
          scheduledDate: new Date(Date.now() + 4 * 86400000).toISOString(),
          targetGroup: "Operations",
        }),
      });

      if (!response.ok) {
        throw new Error("Create simulation failed");
      }

      return response.json();
    },
    onSuccess: () => {
      toast.success("Simulation created");
      queryClient.invalidateQueries({ queryKey: ["simulations"] });
    },
    onError: () => toast.error("Could not create simulation"),
  });

  const quickAssignMutation = useMutation({
    mutationFn: async (simulationName: string) => {
      const response = await fetch("/api/v1/simulations/quick-assign", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          to: "security-team@example.com",
          simulationName,
        }),
      });
      if (!response.ok) {
        throw new Error("Quick assign failed");
      }
      return response.json();
    },
    onSuccess: () => toast.success("Quick assign dispatched"),
    onError: () => toast.error("Quick assign failed"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/v1/simulations/${id}`, {
        method: "DELETE",
        headers: { Authorization: "Bearer local-dev-token" },
      });
      if (!response.ok) {
        throw new Error("Delete failed");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["simulations"] });
      toast.success("Simulation removed");
    },
    onError: () => toast.error("Delete failed"),
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    createMutation.mutate();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-black">Coaching &amp; Simulation Lab</h1>
        <p className="mt-2 text-sm text-slate-500">CRUD + Quick Assign backend is active.</p>
      </div>

      <form onSubmit={onSubmit} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="Simulation name"
          />
          <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white" type="submit">
            Create New Sim
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-bold">Scheduled Simulations</h2>
        <div className="mt-4 space-y-3">
          {(simulationsQuery.data?.simulations ?? []).map((item) => (
            <div key={item.id} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-3 md:flex-row md:items-center">
              <div>
                <p className="text-sm font-bold">{item.name}</p>
                <p className="text-xs text-slate-500">
                  {item.difficulty} | {new Date(item.scheduledDate).toLocaleString()} | {item.targetGroup}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => quickAssignMutation.mutate(item.name)}
                  className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-bold text-white"
                >
                  Quick Assign
                </button>
                <button
                  onClick={() => deleteMutation.mutate(item.id)}
                  className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-bold"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
