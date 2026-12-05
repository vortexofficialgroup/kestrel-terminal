import { createFileRoute } from "@tanstack/react-router";
import { ArchitectureBridge } from "@/components/terminal/architecture-bridge";

export const Route = createFileRoute("/architecture")({
  head: () => ({
    meta: [
      {
        title: "US-to-UAE Fintech Architecture Bridge — Kestrel Terminal",
      },
      {
        name: "description",
        content:
          "Interactive architecture mapping engine for US/global engineering teams entering the UAE. Four domains: Open Banking, Cloud Residency, AI Governance, and Free Zone to Mainland Settlement.",
      },
      { property: "og:title", content: "US-to-UAE Fintech Architecture Bridge — Kestrel Terminal" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ArchitecturePage,
});

function ArchitecturePage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 lg:px-6 lg:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Architecture Mapping</div>
          <h1 className="mt-2 text-3xl font-semibold">US-to-UAE Fintech Architecture Bridge</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Map your standard global / US fintech stack to the Kestrel Automated UAE Translation
            Layer across four regulatory domains.
          </p>
        </div>
      </div>
      <ArchitectureBridge />
    </div>
  );
}
