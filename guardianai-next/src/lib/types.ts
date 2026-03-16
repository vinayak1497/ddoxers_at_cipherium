export type ThreatVerdict = "SAFE" | "ANALYZING" | "THREAT";

export type InboxTelemetryRow = {
  id: string;
  sender: string;
  subject: string;
  verdict: ThreatVerdict;
  virusTotalVerdict: string;
  urlScanReportUrl: string | null;
  createdAt: string;
};

export type IncidentLog = {
  id: string;
  occurredAt: string;
  label: string;
  details: string;
  severity: "info" | "warning" | "critical";
};

export type RiskProfile = {
  userId: string;
  weakPasswords: number;
  darkWebLeaks: number;
  leakedEmails: number;
  updatedAt: string;
};

export type SecurityScore = {
  userId: string;
  score: number;
  updatedAt: string;
};

export type TelemetryPayload = {
  userId: string;
  sender: string;
  subject: string;
  sourceIp: string;
  throughputGbps: number;
  virusTotal: {
    verdict: string;
    score?: number;
  };
  urlScan?: {
    reportUrl?: string;
  };
  weakPasswordsFound?: number;
  darkWebLeaksFound?: number;
  timestamp?: string;
};

export type ThroughputSample = {
  value: number;
  timestamp: string;
};

export type BaselineResult = {
  rollingAverage: number;
  standardDeviation: number;
  isSpike: boolean;
};

export type EmergencyEvent = {
  type: "threat_detected" | "log" | "protocol_change";
  message: string;
  protocolState: "NORMAL" | "PROTOCOL_GAMMA_4";
  timestamp: string;
  metadata?: Record<string, unknown>;
};

export type Simulation = {
  id: string;
  name: string;
  difficulty: "Entry" | "Advanced" | "Critical";
  scheduledDate: string;
  targetGroup: string;
  createdAt: string;
};
