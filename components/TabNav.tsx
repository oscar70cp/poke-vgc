"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Type chart" },
  { href: "/analyzer", label: "Type analyzer" },
  { href: "/pokedex", label: "Pokédex" },
] as const;

export function TabNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 border-b border-neutral-200 dark:border-neutral-800 px-4 pt-3">
      {TABS.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`rounded-t-md px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-neutral-100 text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100"
                : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
            }`}
            aria-current={active ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
