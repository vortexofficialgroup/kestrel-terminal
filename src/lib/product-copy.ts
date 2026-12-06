// Product positioning and illustrative ticker values.

export type TickerItem = {
  label: string;
  value: string;
  delta?: string;
  tone?: "up" | "down" | "gold";
};

export const PRODUCT_TICKER: TickerItem[] = [
  { label: "AUDIT FOCUS", value: "B2B SaaS · Finance · Telecom", tone: "gold" },
  { label: "ASSESSMENT", value: "Pre-deployment & controls" },
  { label: "FRAMEWORKS", value: "SOC 2 · ISO 27001 · PCI DSS" },
  { label: "WORKFLOW", value: "Research · Synthesis · Briefing" },
  { label: "SAVED DATA", value: "Browser-local" },
  { label: "SAMPLE PROFILES", value: "Fictional companies" },
];

export const PRODUCT_COPY = {
  headerSubtitle: "Commercial IS Pre-Audit Intelligence",
  tickerBadge: "B2B COMPANY PRE-AUDIT",
  footerFigures:
    "Sample company profiles are fictional · Validate generated findings independently",
};
