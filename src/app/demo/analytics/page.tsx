import { AnalyticsDashboard } from "@/components/dashboard/AnalyticsDashboard";
import { getDemoDb } from "@/lib/demo";

export const dynamic = "force-dynamic";

export default function DemoAnalyticsPage() {
  return <AnalyticsDashboard database={getDemoDb()} />;
}
