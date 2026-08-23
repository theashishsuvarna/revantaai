import { WorkspaceModulePage } from "@/components/WorkspaceModulePage";

export default function WorkspaceCorePage() {
  return (
    <WorkspaceModulePage
      requiredPlan="core"
      title="Core Pricing Strategy"
      subtitle="Protect margin while entering new cities using disciplined tier architecture and guardrails."
      bullets={[
        "Entry / hero / premium ladder calibration",
        "Discount cap and promotion cadence control",
        "City cluster pricing parity framework"
      ]}
      outputs={[
        "India pricing ladder by demand band",
        "Monthly discount governance checklist",
        "Price exception approval structure"
      ]}
    />
  );
}
