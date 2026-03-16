import type { InboxTelemetryRow, IncidentLog, Simulation, ThroughputSample } from "@/lib/types";

export const mockStore: {
  inboxRows: InboxTelemetryRow[];
  incidentLogs: IncidentLog[];
  throughputHistory: ThroughputSample[];
  simulations: Simulation[];
} = {
  inboxRows: [],
  incidentLogs: [],
  throughputHistory: [],
  simulations: [
    {
      id: crypto.randomUUID(),
      name: "Urgent HR Policy Update",
      difficulty: "Entry",
      scheduledDate: new Date(Date.now() + 86400000).toISOString(),
      targetGroup: "Sales",
      createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      name: "Quarterly Expense Report",
      difficulty: "Advanced",
      scheduledDate: new Date(Date.now() + 2 * 86400000).toISOString(),
      targetGroup: "Finance",
      createdAt: new Date().toISOString(),
    },
  ],
};
