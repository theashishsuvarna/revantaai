import { WorkspaceModulePage } from "@/components/WorkspaceModulePage";

export default function WorkspaceSetupPage() {
  return (
    <WorkspaceModulePage
      requiredPlan="setup"
      title="Setup+ Expansion Blueprint"
      subtitle="Full execution stack covering rollout, location strategy, operating model, and monthly correction loops."
      bullets={[
        "City-by-city launch matrix with milestone gates",
        "Mall / high-street / hybrid format selection",
        "P&L risk control with monthly intervention triggers"
      ]}
      outputs={[
        "12-month rollout operating calendar",
        "Location and property priority plan",
        "Leadership review pack with KPI dashboard"
      ]}
    />
  );
}
