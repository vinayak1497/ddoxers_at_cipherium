import Link from "next/link";

const links = [
  { href: "/command-center", label: "Command Center" },
  { href: "/behavioral-intelligence", label: "Behavioral" },
  { href: "/coaching-simulation-lab", label: "Simulation Lab" },
  { href: "/incident-response-emergency-room", label: "Emergency Room" },
];

export function AppNav() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <Link href="/" className="text-lg font-extrabold text-blue-600">
          GuardianAI
        </Link>
        <nav className="hidden gap-5 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-slate-600 transition-colors hover:text-blue-600"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
