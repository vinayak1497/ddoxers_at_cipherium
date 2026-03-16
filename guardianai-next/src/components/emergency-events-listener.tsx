"use client";

import { useEffect } from "react";
import { toast } from "sonner";

export function EmergencyEventsListener() {
  useEffect(() => {
    const source = new EventSource("/api/v1/emergency/stream");

    source.addEventListener("emergency", (event) => {
      const payload = JSON.parse((event as MessageEvent<string>).data) as {
        type: string;
        message: string;
      };

      if (payload.type === "threat_detected") {
        toast.error(`High-priority alert: ${payload.message}`);
      } else {
        toast.info(payload.message);
      }
    });

    return () => source.close();
  }, []);

  return null;
}
