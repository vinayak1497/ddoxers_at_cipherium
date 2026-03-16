import { getProtocolState, subscribeEmergencyEvents } from "@/lib/emergency-bus";

export const dynamic = "force-dynamic";

export async function GET() {
  let unsubscribe: (() => void) | null = null;
  let keepAlive: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();

      const send = (eventName: string, payload: unknown) => {
        controller.enqueue(
          encoder.encode(`event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`),
        );
      };

      send("connected", {
        protocolState: getProtocolState(),
        timestamp: new Date().toISOString(),
      });

      unsubscribe = subscribeEmergencyEvents((event) => {
        send("emergency", event);
      });

      keepAlive = setInterval(() => {
        send("ping", { now: Date.now() });
      }, 15000);
    },
    cancel() {
      if (keepAlive) clearInterval(keepAlive);
      if (unsubscribe) unsubscribe();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
