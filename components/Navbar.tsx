"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles, X } from "lucide-react";
import { useState } from "react";

const links = [
  { href: "/capture", label: "Mirror Capture" },
  { href: "/self", label: "Self Mirror" },
  { href: "/card", label: "Mirror Card" },
  { href: "/match", label: "Mirror Match" },
  { href: "/privacy", label: "Privacy" }
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/10 bg-[#080b1d]/55 backdrop-blur-2xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-wide text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/15 shadow-glow">
            <Sparkles className="h-5 w-5 text-mirror-aqua" />
          </span>
          <span>Mirror ME</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-4 py-2 text-sm transition ${
                pathname === link.href
                  ? "bg-white text-mirror-ink"
                  : "text-white/72 hover:bg-white/10 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <button
          className="rounded-2xl border border-white/15 p-2 text-white md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="切换导航"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-[#080b1d]/95 p-4 md:hidden">
          <div className="mx-auto grid max-w-7xl gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`rounded-2xl px-4 py-3 text-sm ${
                  pathname === link.href ? "bg-white text-mirror-ink" : "bg-white/5 text-white/75"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
