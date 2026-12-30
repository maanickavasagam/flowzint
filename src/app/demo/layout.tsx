import type { Metadata } from "next";
import Link from "next/link";
import { Eye } from "lucide-react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";

export const metadata: Metadata = { title: "Live demo · Foyer" };

/** Public, read-only dashboard on sample data. No sign-in required. */
export default function DemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border bg-primary/10 px-5 py-2.5 text-sm md:px-8">
          <Eye className="hidden h-4 w-4 sm:block shrink-0 text-primary" aria-hidden />
          <p>Read-only demo with sample data. Nothing you change is saved.</p>
          <Link
            href="/"
            className="font-medium underline underline-offset-4 hover:text-primary"
          >
            Exit demo
          </Link>
        </div>
        <main className="flex-1 px-5 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
