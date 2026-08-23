import { WorkspaceModulePage } from "@/components/WorkspaceModulePage";

export default function WorkspaceGrowthPage() {
  return (
    <WorkspaceModulePage
      requiredPlan="growth"
      title="Growth Product Mix"
      subtitle="Decide what to push, what to drop, and where to scale based on conversion and market demand signals."
      bullets={[
        "Hero SKU prioritization by city demand",
        "Support SKU cleanup for low conversion products",
        "Channel mix split for online + offline growth"
      ]}
      outputs={[
        "Product push matrix by cluster",
        "Portfolio rationalization report",
        "90-day growth execution sequence"
      ]}
    />
  );
}
