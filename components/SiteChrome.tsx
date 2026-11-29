"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type SiteChromeProps = {
  top: ReactNode;
  bottom: ReactNode;
  children: ReactNode;
};

// The public header and footer wrap the shop. The admin dashboard has its own layout, so they step aside.
export function SiteChrome({ top, bottom, children }: SiteChromeProps) {
  const pathname = usePathname();
  const inAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  if (inAdmin) return <main className="flex-1">{children}</main>;

  return (
    <>
      {top}
      <main className="flex-1">{children}</main>
      {bottom}
    </>
  );
}
