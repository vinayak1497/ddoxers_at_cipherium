import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
          GuardianAI Orchestration Layer
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-900">
          Dynamic Security Intelligence Platform
        </h1>
        <p className="mt-3 max-w-3xl text-sm text-slate-600">
          Next.js 14 App Router + TypeScript + Supabase + Gemini 1.5 Pro +
          n8n bridge + real-time emergency event stream.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ModuleLink
          href="/command-center"
          title="Digital Health Command Center"
          description="Live inbox sentry, telemetry mapping, and response controls."
        />
        <ModuleLink
          href="/behavioral-intelligence"
          title="Behavioral Intelligence"
          description="Rolling baseline controller and anomaly explanation workflow."
        />
        <ModuleLink
          href="/coaching-simulation-lab"
          title="Coaching & Simulation Lab"
          description="Scheduled simulation CRUD plus Quick Assign email trigger."
        />
        <ModuleLink
          href="/incident-response-emergency-room"
          title="Incident Response Emergency Room"
          description="SSE-powered live log stream and Protocol Gamma controls."
        />
      </div>
    </div>
  );
}

function ModuleLink({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-blue-300 hover:shadow"
    >
      <p className="text-lg font-bold text-slate-900">{title}</p>
      <p className="mt-2 text-sm text-slate-500">{description}</p>
    </Link>
  );
}
