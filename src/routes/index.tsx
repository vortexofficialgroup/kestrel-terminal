import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/components/workspace/Workspace";
import { WorkspaceProvider } from "@/components/workspace/WorkspaceContext";
import { findScenario } from "@/lib/demoScenarios";
import { cloneWorkspace } from "@/lib/demoScenarios";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kestrel Terminal — AI-Native Financial Spreadsheet & Receipt Capture" },
      {
        name: "description",
        content:
          "Snap receipts, drop messy PDFs & Excel, clean & reconcile with plain-English live formulas, export formula-intact .xlsx bookkeeping workbooks.",
      },
      { property: "og:title", content: "Kestrel Terminal — AI-Native Financial Spreadsheet" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { scenario?: string; partners?: boolean } => ({
    ...(typeof s["scenario"] === "string" ? { scenario: s["scenario"] } : {}),
    ...(s["partners"] === "1" || s["partners"] === "true" ? { partners: true } : {}),
  }),
  component: FinancialWorkspace,
});

function FinancialWorkspace() {
  const { scenario, partners } = Route.useSearch();
  const initial = scenario
    ? cloneWorkspace(findScenario(scenario)?.workspace ?? findScenario("scenario-1")!.workspace)
    : cloneWorkspace(findScenario("scenario-1")!.workspace);
  return (
    <WorkspaceProvider initial={initial}>
      <Workspace initialPartners={partners ?? false} />
    </WorkspaceProvider>
  );
}
