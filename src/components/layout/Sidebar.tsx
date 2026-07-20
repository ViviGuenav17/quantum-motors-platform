"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems, bottomItem } from "@/config/navigation";

export function Sidebar() {
  const pathname = usePathname();
  const BottomIcon = bottomItem.icon;

  return (
    <nav className="flex h-screen w-[72px] flex-col items-center gap-3.5 border-r border-brand-border bg-brand-panel py-4">
      <div className="mb-1.5 h-[26px] w-[26px] rounded-md bg-brand-primary" />

      {navItems.map((item) => {
        const isActive = item.matchPrefix
          ? pathname.startsWith(item.matchPrefix)
          : pathname === item.href;
        const Icon = item.icon;

        return (
          <div key={item.href} className="flex flex-col items-center">
            <Link
              href={item.href}
              className={[
                "flex flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 text-[8.5px]",
                isActive
                  ? "bg-brand-primary/10 text-brand-primary"
                  : "text-brand-muted hover:text-brand-dark",
              ].join(" ")}
            >
              <Icon size={17} strokeWidth={1.75} />
              {item.label}
            </Link>
            {item.dividerAfter && (
              <div className="mt-2 h-px w-7 bg-brand-border" />
            )}
          </div>
        );
      })}

      <Link
        href={bottomItem.href}
        className="mt-auto flex flex-col items-center gap-0.5 px-2 py-1.5 text-[8.5px] text-brand-muted hover:text-brand-dark"
      >
        <BottomIcon size={17} strokeWidth={1.75} />
        {bottomItem.label}
      </Link>
    </nav>
  );
}