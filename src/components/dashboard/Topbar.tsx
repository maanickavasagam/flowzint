"use client";

import { NotificationBell } from "./NotificationBell";
import { MobileTopNav } from "./Sidebar";
import { UserMenu } from "./UserMenu";
import { useDashboardMode } from "./useDashboardMode";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const TITLES: Record<string, { title: string; subtitle: string }> = {
  "/crm": {
    title: "CRM",
    subtitle: "Every contact, lead and opportunity — synced from live chats.",
  },
  "/analytics": {
    title: "Analytics",
    subtitle: "How visitors move from first hello to closed opportunity.",
  },
  "/rubric": {
    title: "Scoring rubric",
    subtitle: "Tune how leads are scored — every lead re-scores instantly.",
  },
};

export function Topbar({ email }: { email?: string }) {
  const { page } = useDashboardMode();
  const meta = TITLES[page] || { title: "Dashboard", subtitle: "" };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/70 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4 px-5 py-4 md:px-8">
        <div className="min-w-0">
          <h1 className="font-display text-xl font-bold tracking-tight md:text-2xl">
            {meta.title}
          </h1>
          <p className="hidden truncate text-sm text-muted-foreground sm:block">
            {meta.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <MobileTopNav />
          <ThemeToggle />
          <NotificationBell />
          {email && <UserMenu email={email} />}
        </div>
      </div>
    </header>
  );
}
