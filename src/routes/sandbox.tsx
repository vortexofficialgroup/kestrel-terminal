import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/components/workspace/Workspace";
import { WorkspaceProvider } from "@/components/workspace/WorkspaceContext";
import { cloneWorkspace, findScenario } from "@/lib/demoScenarios";

export const Route = createFileRoute("/sandbox")({
  head: () => ({
    meta: [
      { title: "Live sandbox — Kestrel Terminal" },
      {
        name: "description",
        content:
          "Run the Kestrel Terminal agents on sample receipt, bank statement and reconciliation scenarios.",
      },
      { property: "og:title", content: "Live sandbox — Kestrel Terminal" },
      {
        property: "og:description",
        content:
          "Pre-audit invoices, scan ledgers, reconcile the close and review policy exceptions on sample data.",
      },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { scenario?: string; partners?: boolean } => ({
    ...(typeof s["scenario"] === "string" ? { scenario: s["scenario"] } : {}),
    ...(s["partners"] === "1" || s["partners"] === "true" ? { partners: true } : {}),
  }),
  component: SandboxPage,
});

function SandboxPage() {
  const { scenario, partners } = Route.useSearch();
  const initial = cloneWorkspace(
    (scenario ? findScenario(scenario) : undefined)?.workspace ??
      findScenario("scenario-1")!.workspace,
  );
  return (
    <WorkspaceProvider initial={initial}>
      <Workspace initialPartners={partners ?? false} />
    </WorkspaceProvider>
  );
}
