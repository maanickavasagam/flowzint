"use client";

import { usePathname } from "next/navigation";

/** The same dashboard UI serves the admin area and the public demo at /demo. */
export function useDashboardMode() {
  const pathname = usePathname();
  const demo = pathname === "/demo" || pathname.startsWith("/demo/");
  return {
    demo,
    /** Prefix for dashboard links. */
    base: demo ? "/demo" : "",
    /** Current page without the demo prefix, e.g. "/crm". */
    page: demo ? pathname.slice("/demo".length) : pathname,
    api: demo
      ? {
          lead: "/api/demo/lead",
          rubric: "/api/demo/rubric",
          notifications: "/api/demo/notifications",
        }
      : {
          lead: "/api/crm/lead",
          rubric: "/api/crm/rubric",
          notifications: "/api/notifications",
        },
  };
}
