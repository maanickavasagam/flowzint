import { CrmDashboard } from "@/components/dashboard/CrmDashboard";
import { getDemoDb } from "@/lib/demo";

export const dynamic = "force-dynamic";

export default function DemoCrmPage() {
  return <CrmDashboard database={getDemoDb()} />;
}
