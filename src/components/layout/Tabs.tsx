"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type TabItem = {
  label: string;
  href: string;
};

export function Tabs({ items }: { items: TabItem[] }) {
  const pathname = usePathname();

  return (
    <div className="mb-6 flex gap-5 border-b border-brand-border">
      {items.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={[
              "border-b-2 pb-2 text-sm transition-colors",
              isActive
                ? "border-brand-primary font-medium text-brand-dark"
                : "border-transparent text-brand-muted hover:text-brand-dark",
            ].join(" ")}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}