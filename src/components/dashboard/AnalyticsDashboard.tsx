import type { Database } from "better-sqlite3";
import {
  getFunnel,
  getKpis,
  getChatTrend,
  getRecentSessions,
  getObjectionStats,
  getDropOffStats,
  getScoringWeights,
} from "@/lib/repo";
import { maxScoreFor } from "@/lib/scoring";
import { AnalyticsView } from "@/components/dashboard/AnalyticsView";
import { InsightsPanel } from "@/components/dashboard/InsightsPanel";

/** Server component. Pass the demo database to render sample data. */
export function AnalyticsDashboard({ database }: { database?: Database }) {
  const funnel = getFunnel(database);
  const kpis = getKpis(database);
  const trend = getChatTrend(database);
  const recent = getRecentSessions(12, database);
  const objections = getObjectionStats(database);
  const dropOff = getDropOffStats(database);

  return (
    <div className="space-y-6">
      <AnalyticsView
        funnel={funnel}
        kpis={{
          totalChats: kpis.totalChats,
          meetings: kpis.meetings,
          chatToMeeting: kpis.chatToMeeting,
          sqls: kpis.sqls,
          chatToSql: kpis.chatToSql,
          avgQualificationMinutes: kpis.avgQualificationMinutes,
        }}
        trend={trend}
        recent={recent}
        maxScore={maxScoreFor(getScoringWeights(database))}
      />
      <InsightsPanel objections={objections} dropOff={dropOff} />
    </div>
  );
}
