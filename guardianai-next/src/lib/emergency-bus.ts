import type { EmergencyEvent } from "@/lib/types";

type Listener = (event: EmergencyEvent) => void;

const listeners = new Set<Listener>();
let protocolState: EmergencyEvent["protocolState"] = "NORMAL";

export function publishEmergencyEvent(event: EmergencyEvent): void {
  if (event.type === "protocol_change") {
    protocolState = event.protocolState;
  }

  for (const listener of listeners) {
    listener(event);
  }
}

export function subscribeEmergencyEvents(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getProtocolState(): EmergencyEvent["protocolState"] {
  return protocolState;
}
