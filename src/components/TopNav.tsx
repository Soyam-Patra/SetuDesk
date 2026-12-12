"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const CITIZEN_NAV = [
  { href: "/", label: "Home", shortLabel: "Home" },
  { href: "/citizen", label: "File Grievance", shortLabel: "Grievance" },
  { href: "/assisted", label: "CSC Kiosk", shortLabel: "Kiosk" },
];

export function TopNav() {
  const pathname = usePathname();
  const isOfficer = pathname.startsWith("/officer");

  return (
    <header
      className={`sticky top-0 z-30 border-b-2 transition-colors ${
        isOfficer
          ? "border-[#0f1f36] bg-[#1b365d] text-[#fffdf8]"
          : "border-[#1b365d] bg-[#b83a24] text-[#fffdf8]"
      }`}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href={isOfficer ? "/officer" : "/"}
          className="flex items-center gap-2.5 focus-visible:outline-[#fffdf8]"
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="2"
              y="3"
              width="32"
              height="30"
              rx="3"
              fill="#fffdf8"
              stroke="#1b365d"
              strokeWidth="2"
            />
            <line
              x1="18"
              y1="5"
              x2="18"
              y2="31"
              stroke="#1b365d"
              strokeWidth="1.5"
              strokeDasharray="2.5 2.5"
            />
            <line x1="6" y1="12" x2="15" y2="12" stroke="#1b365d" strokeWidth="1.75" />
            <line x1="6" y1="18" x2="14" y2="18" stroke="#1b365d" strokeWidth="1.5" />
            <circle cx="25" cy="18" r="4.5" stroke="#b83a24" strokeWidth="1.75" />
            <path
              d="M23.2 18L24.5 19.3L27 16.8"
              stroke="#1f6b4e"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-bold tracking-tight">
              SetuDesk
            </span>
            {isOfficer && (
              <span className="rounded bg-[#fffdf8]/15 px-2 py-0.5 text-xs font-semibold text-[#fff4dc]">
                Officer Admin
              </span>
            )}
          </div>
        </Link>

        {isOfficer ? (
          <nav aria-label="Admin navigation" className="flex items-center gap-2 text-xs font-semibold sm:text-sm">
            <Link
              href="/"
              className="rounded-md border border-[#fffdf8]/35 px-3 py-1.5 text-[#fff4dc] transition hover:bg-[#fffdf8]/10 hover:text-[#fffdf8]"
            >
              ← Citizen Site
            </Link>
          </nav>
        ) : (
          <nav aria-label="Citizen navigation" className="flex items-center gap-1.5 text-xs font-semibold sm:text-sm">
            {CITIZEN_NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1.5 transition sm:px-3 ${
                    active
                      ? "bg-[#fffdf8] text-[#1b365d]"
                      : "text-[#fff4dc] hover:bg-[#9c2f1c] hover:text-[#fffdf8]"
                  }`}
                >
                  <span className="sm:hidden">{item.shortLabel}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
