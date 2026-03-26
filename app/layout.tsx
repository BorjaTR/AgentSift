import type { Metadata } from "next";
import Link from "next/link";
import {
  Shield,
  Search,
  Trophy,
  BookOpen,
  BadgeCheck,
  Code2,
  BarChart3,
  Menu,
} from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "AgentSift — The Trust Layer for AI Agent Tools",
    template: "%s | AgentSift",
  },
  description:
    "Quality scores for 17,000+ MCP servers powering AI agents. Scan, rate, and certify MCP servers for security, reliability, and compliance.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://agentsift.com"),
  openGraph: {
    title: "AgentSift — The Trust Layer for AI Agent Tools",
    description:
      "Quality scores for 17,000+ MCP servers powering AI agents.",
    type: "website",
    siteName: "AgentSift",
  },
  twitter: {
    card: "summary_large_image",
    title: "AgentSift — The Trust Layer for AI Agent Tools",
    description:
      "Quality scores for 17,000+ MCP servers powering AI agents.",
  },
};

const NAV_ITEMS = [
  { href: "/", label: "Search", icon: Search },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/methodology", label: "Methodology", icon: BookOpen },
  { href: "/badges", label: "Badges", icon: BadgeCheck },
  { href: "/api-docs", label: "API", icon: Code2 },
  { href: "/report", label: "Report", icon: BarChart3 },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex font-sans bg-background text-foreground">
        {/* Mobile header */}
        <header className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 border-b border-border bg-background px-4 h-14 lg:hidden">
          <label htmlFor="sidebar-toggle" className="cursor-pointer">
            <Menu className="h-5 w-5" />
          </label>
          <Link href="/" className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-sky-500" />
            <span className="font-semibold text-sm">AgentSift</span>
          </Link>
        </header>

        {/* Sidebar toggle for mobile */}
        <input type="checkbox" id="sidebar-toggle" className="hidden peer" />

        {/* Sidebar */}
        <aside className="fixed inset-y-0 left-0 z-40 w-60 bg-slate-900 text-white flex-col border-r border-slate-800 hidden lg:flex peer-checked:flex">
          <div className="p-5 border-b border-slate-800">
            <Link href="/" className="flex items-center gap-2.5">
              <Shield className="h-6 w-6 text-sky-400" />
              <div>
                <span className="font-semibold text-base tracking-tight">
                  AgentSift
                </span>
                <span className="block text-[10px] text-slate-400 -mt-0.5 tracking-wider uppercase">
                  MCP Trust Authority
                </span>
              </div>
            </Link>
          </div>
          <nav className="flex-1 p-3 space-y-0.5">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <Icon className="h-4 w-4 text-slate-400" />
                {label}
              </Link>
            ))}
          </nav>
          <div className="p-4 border-t border-slate-800">
            <p className="text-[10px] text-slate-500 leading-relaxed">
              AgentSift is an independent quality authority. Not affiliated with
              Anthropic, OpenAI, or any MCP server provider.
            </p>
          </div>
        </aside>

        {/* Overlay for mobile sidebar */}
        <label
          htmlFor="sidebar-toggle"
          className="fixed inset-0 z-30 bg-black/50 hidden peer-checked:block lg:!hidden cursor-pointer"
        />

        {/* Main content */}
        <main className="flex-1 lg:ml-60 mt-14 lg:mt-0 min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}
